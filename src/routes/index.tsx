import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { generatePrivateKey, type PrivateKeyAccount } from "viem/accounts";
import { getAddress, type Address, type Hex } from "viem";
import {
  Activity,
  ExternalLink,
  KeyRound,
  Radio,
  RefreshCw,
  Send,
  Shield,
  Square,
  TriangleAlert,
  Wallet,
} from "lucide-react";
import { broadcastTx, prepareTx, requoteRoute, scanMarkets, txReceipt } from "@/lib/arb/api";
import { EXPLORER, USDC, WETH } from "@/lib/arb/constants";
import type { Opportunity, ScanResult } from "@/lib/arb/types";
import {
  accountFromKey,
  deployCalldata,
  fireCalldata,
  rescueCalldata,
  signTx,
} from "@/lib/arb/wallet";

export const Route = createFileRoute("/")({ component: Home });

const EXECUTOR = "0xF8FCCbd2b4db41b54C5eC16113BF63F7C7BCf1B5";
const STALE_EXECUTOR = "0x3f3368d2303badad66ca22ee5b612568d03a79f9";

const STORE = {
  executor: "flashline.executor",
  min: "flashline.min",
  max: "flashline.max",
  interval: "flashline.interval",
};

type LogRow = { id: number; t: number; text: string; hash?: string };

function money(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return "—";
  const abs = Math.abs(value).toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  return `${value < 0 ? "−" : ""}$${abs}`;
}

function ethOf(wei: string | undefined): string {
  if (!wei) return "—";
  const value = Number(wei) / 1e18;
  if (value === 0) return "0";
  if (value < 0.0001) return value.toExponential(2);
  return value.toLocaleString("en-US", { maximumFractionDigits: 5 });
}

function usdcOf(raw: string | undefined): string {
  if (!raw) return "—";
  return (Number(raw) / 1e6).toLocaleString("en-US", { maximumFractionDigits: 2 });
}

function short(value: string): string {
  if (value.length < 12) return value;
  return `${value.slice(0, 6)}…${value.slice(-4)}`;
}

function midOf(raw: string, decimals: number): string {
  const value = Number(raw) / 10 ** decimals;
  if (!Number.isFinite(value)) return "—";
  return value.toLocaleString("en-US", { maximumFractionDigits: decimals > 8 ? 4 : 6 });
}

function floorFor(opp: Opportunity, minProfit: number): bigint {
  const gasFloor = opp.gasUsd * 2;
  const floorUsd = minProfit < 0 ? minProfit : Math.max(minProfit, gasFloor);
  return BigInt(Math.ceil(floorUsd * 1_000_000));
}

function clears(opp: Opportunity, minProfit: number): boolean {
  if (!(opp.netUsd > minProfit)) return false;
  try {
    return BigInt(opp.netToken) > floorFor(opp, Math.max(minProfit, 0));
  } catch {
    return false;
  }
}

function clock(t: number): string {
  return new Date(t).toLocaleTimeString("en-US", { hour12: false });
}

function Stat({
  label,
  value,
  tone = "flat",
}: {
  label: string;
  value: string;
  tone?: "up" | "down" | "flat";
}) {
  const color = tone === "up" ? "text-primary" : tone === "down" ? "text-danger" : "text-fg";
  return (
    <div className="rounded-lg border border-border bg-surface px-3 py-3">
      <p className="text-xs text-muted">{label}</p>
      <p className={`mt-1 font-mono text-sm font-semibold ${color}`}>{value}</p>
    </div>
  );
}

function Home() {
  const [scan, setScan] = useState<ScanResult | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [account, setAccount] = useState<PrivateKeyAccount | null>(null);
  const [keyDraft, setKeyDraft] = useState("");
  const [revealed, setRevealed] = useState<string | null>(null);
  const [executor, setExecutor] = useState(EXECUTOR);
  const [minProfit, setMinProfit] = useState("0.01");
  const [maxSize, setMaxSize] = useState("5000");
  const [intervalSec, setIntervalSec] = useState(2);
  const [armed, setArmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [logs, setLogs] = useState<LogRow[]>([]);
  const [now, setNow] = useState(() => Date.now());

  const accountRef = useRef(account);
  const executorRef = useRef(executor);
  const minRef = useRef(0.01);
  const maxRef = useRef(5000);
  const armedRef = useRef(false);
  const busyRef = useRef(false);
  const scanLock = useRef(false);
  const intervalRef = useRef(2000);
  const logId = useRef(1);
  const cool = useRef<Map<string, number>>(new Map());

  accountRef.current = account;
  executorRef.current = executor.trim().toLowerCase() === STALE_EXECUTOR ? EXECUTOR : executor;
  armedRef.current = armed;
  busyRef.current = busy;
  intervalRef.current = intervalSec * 1000;
  const parsedMin = Number(minProfit);
  minRef.current = Number.isFinite(parsedMin) ? parsedMin : 0;
  maxRef.current = Math.min(100000, Math.max(25, Math.floor(Number(maxSize) || 5000)));

  function push(text: string, hash?: string) {
    const id = logId.current++;
    setLogs((rows) => [{ id, t: Date.now(), text, hash }, ...rows].slice(0, 40));
  }

  useEffect(() => {
    try {
      const savedExecutor = localStorage.getItem(STORE.executor)?.trim() ?? "";
      const savedMax = localStorage.getItem(STORE.max);
      const savedInterval = localStorage.getItem(STORE.interval);
      if (savedExecutor && savedExecutor.toLowerCase() !== STALE_EXECUTOR) {
        executorRef.current = savedExecutor;
        setExecutor(savedExecutor);
      } else {
        executorRef.current = EXECUTOR;
        setExecutor(EXECUTOR);
        localStorage.setItem(STORE.executor, EXECUTOR);
      }
      const savedMin = localStorage.getItem(STORE.min);
      if (savedMin != null && Number.isFinite(Number(savedMin))) {
        minRef.current = Number(savedMin);
        setMinProfit(savedMin);
      }
      if (savedMax) {
        maxRef.current = Math.min(100000, Math.max(25, Math.floor(Number(savedMax) || 5000)));
        setMaxSize(savedMax);
      }
      if (savedInterval) {
        const next = Number(savedInterval);
        const seconds = !Number.isFinite(next) || next === 8 ? 2 : next;
        setIntervalSec(seconds);
        if (seconds !== next) localStorage.setItem(STORE.interval, String(seconds));
      }
    } catch {
      /* private mode */
    }
  }, []);

  useEffect(() => {
    if (executor.trim().toLowerCase() !== STALE_EXECUTOR) return;
    executorRef.current = EXECUTOR;
    setExecutor(EXECUTOR);
    localStorage.setItem(STORE.executor, EXECUTOR);
  }, [executor]);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    let dead = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const tick = async () => {
      if (dead) return;
      if (!scanLock.current) {
        scanLock.current = true;
        try {
          const wallet = accountRef.current?.address;
          const exec = executorRef.current.trim();
          const result = await scanMarkets({
            data: {
              maxSizeUsd: maxRef.current,
              wallet,
              executor: exec || undefined,
            },
          });
          if (dead) return;
          setScan(result);
          setScanError(result.ok ? null : result.error || "Scan failed");
          if (!result.ok) {
            push(armedRef.current ? `Armed, scan failed: ${result.error || "unknown"}` : `Scan failed: ${result.error || "unknown"}`);
          } else {
            const best = result.opportunities[0];
            const floor = minRef.current;
            const chosen = result.opportunities
              .filter(
                (row) =>
                  clears(row, floor) && (cool.current.get(`${row.buyId}:${row.sellId}`) ?? 0) < Date.now(),
              )
              .sort((a, b) => b.netUsd - a.netUsd || b.sizeUsd - a.sizeUsd)[0];
            const net = best ? money(best.netUsd, 4) : "no route";
            const loss = best != null && best.netUsd > floor && BigInt(best.netToken) <= 0n;
            const hit = chosen != null;
            const note = !armedRef.current
              ? "disarmed"
              : hit
                ? `sending ${money(chosen.netUsd, 4)} on $${chosen.sizeUsd.toLocaleString("en-US")}`
                : loss
                  ? `above ${money(floor, 2)} · quote is a loss, flash cannot be repaid`
                  : `below ${money(floor, 2)}, no send`;
            push(`${armedRef.current ? "Watching" : "Scan"} block ${result.block} · best ${net} · ${note}`);
            if (hit && armedRef.current && !busyRef.current) void runTrade(chosen);
          }
        } catch (error) {
          if (!dead) setScanError(error instanceof Error ? error.message : "Scan failed");
          if (!dead) push(error instanceof Error ? error.message : "Scan failed");
        } finally {
          scanLock.current = false;
        }
      }
      if (!dead) timer = setTimeout(tick, intervalRef.current);
    };

    void tick();
    return () => {
      dead = true;
      if (timer) clearTimeout(timer);
    };
  }, [intervalSec]);

  async function waitReceipt(hash: string) {
    for (let i = 0; i < 12; i += 1) {
      const receipt = await txReceipt({ data: { hash } });
      if (receipt.found) return receipt;
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
    return { found: false as const };
  }

  async function send(to: Address | undefined, data: Hex, label: string) {
    const signer = accountRef.current;
    if (!signer) throw new Error("Unlock a hot wallet first");
    const prep = await prepareTx({
      data: { from: signer.address, to: to ?? null, data },
    });
    if (!prep.ok) throw new Error(prep.error);
    const raw = await signTx(signer, {
      to,
      data,
      nonce: BigInt(prep.nonce),
      gas: BigInt(prep.gas),
      maxFeePerGas: BigInt(prep.maxFeePerGas),
      maxPriorityFeePerGas: BigInt(prep.maxPriorityFeePerGas),
    });
    const sent = await broadcastTx({ data: { raw } });
    push(label, sent.hash);
    const receipt = await waitReceipt(sent.hash);
    if (!receipt.found) {
      push("Still pending. Check the explorer.", sent.hash);
      return receipt;
    }
    if (receipt.status === "success") push(`Included. Gas ${receipt.gasUsed ?? "—"}`, sent.hash);
    else push("Reverted on chain. Lender was repaid by reverting, so the swap did not settle.", sent.hash);
    return receipt;
  }

  async function runTrade(seed: Opportunity) {
    if (busyRef.current) return;
    const signer = accountRef.current;
    const exec = executorRef.current.trim();
    if (!signer || !exec) {
      push("Need an unlocked wallet and a deployed executor.");
      return;
    }
    if (exec.toLowerCase() === STALE_EXECUTOR) {
      push("That executor has no price floor. Deploy the fixed contract. Nothing sent.");
      return;
    }
    busyRef.current = true;
    setBusy(true);
    try {
      push(`Requoting ${seed.pair} ${seed.buy} → ${seed.sell}…`);
      const fresh = await requoteRoute({ data: seed });
      if (!fresh.ok) throw new Error(fresh.error || "requote failed");
      const match = fresh.opportunity;
      if (!clears(match, minRef.current)) {
        push(`Edge gone on requote. Now ${money(match.netUsd, 4)}. Nothing sent.`);
        return;
      }
      const floor = floorFor(match, minRef.current);
      const repay = BigInt(match.amountIn) + BigInt(match.flashFee) + floor;
      const hops = match.hops.map((hop, index) =>
        index === match.hops.length - 1 ? { ...hop, amountOutMin: repay.toString() } : hop,
      );
      const deadline = BigInt(Math.floor(Date.now() / 1000) + 60);
      const data = fireCalldata(match.flashSource, BigInt(match.amountIn), floor, deadline, hops);
      const receipt = await send(
        getAddress(exec),
        data,
        `Sent ${match.flashSource} flash · ${money(match.sizeUsd, 0)} · quoted net ${money(match.netUsd, 4)}`,
      );
      if (receipt.found && receipt.status === "reverted") {
        cool.current.set(`${match.buyId}:${match.sellId}`, Date.now() + 45_000);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "send failed";
      push(message.startsWith("Preflight") ? message : `Not sent: ${message}`);
      if (/revert|execution|preflight|unprofitable/i.test(message)) {
        cool.current.set(`${seed.buyId}:${seed.sellId}`, Date.now() + 45_000);
      }
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  function unlock() {
    try {
      const next = accountFromKey(keyDraft);
      setAccount(next);
      setKeyDraft("");
      setRevealed(null);
      push(`Wallet ${short(next.address)} unlocked for this tab only.`);
    } catch (error) {
      push(error instanceof Error ? error.message : "bad key");
    }
  }

  function createWallet() {
    const key = generatePrivateKey();
    const next = accountFromKey(key);
    setAccount(next);
    setRevealed(key);
    setKeyDraft("");
    push(`New wallet ${short(next.address)}. Copy the key before you leave this page.`);
  }

  async function deploy() {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    try {
      const receipt = await send(undefined, deployCalldata(), "Deploying executor");
      if (receipt.found && receipt.status === "success" && receipt.contractAddress) {
        const address = getAddress(receipt.contractAddress);
        setExecutor(address);
        localStorage.setItem(STORE.executor, address);
        push(`Executor ${short(address)} is live.`, undefined);
      }
    } catch (error) {
      push(error instanceof Error ? error.message : "deploy failed");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  async function rescue() {
    if (busyRef.current || !executorRef.current) return;
    busyRef.current = true;
    setBusy(true);
    try {
      const to = getAddress(executorRef.current.trim());
      await send(to, rescueCalldata(USDC), "Pull USDC");
      await send(to, rescueCalldata(WETH), "Pull WETH");
    } catch (error) {
      push(error instanceof Error ? error.message : "rescue failed");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  const lowEth = scan?.walletEth != null && BigInt(scan.walletEth) < 8_000_000_000_000n;
  const ready = Boolean(account && scan?.executorMatches && !lowEth);
  const bestNet = scan?.opportunities[0]?.netUsd;
  const ageSec = scan ? Math.max(0, Math.round((now - scan.scannedAt) / 1000)) : null;
  const stalled = ageSec != null && ageSec > intervalSec * 3;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-4 px-4 py-5">
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-xs tracking-widest text-primary">BASE · 8453</p>
          <h1 className="text-2xl font-semibold leading-tight">Flashline</h1>
          <p className="mt-1 max-w-md text-sm leading-normal text-muted">
            Live flash-loan operator for WETH, cbBTC, AERO, VIRTUAL, BRETT, AIXBT, VVV, DEGEN, TOSHI, cbXRP, SOL, REI, and DRB against USDC. Quotes are on-chain. Armed mode broadcasts real transactions.
            Nothing is paper-traded.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2">
          <span className={`live-dot size-2 rounded-full ${armed ? "bg-danger" : scan?.ok ? "bg-primary" : "bg-danger"}`} />
          <span className="font-mono text-xs text-muted">{armed ? "ARMED" : scan?.ok ? "LIVE" : "LINK"}</span>
        </div>
      </header>

      <section className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Block" value={scan?.block ?? "—"} />
        <Stat label="ETH" value={scan ? money(scan.ethPrice, 0) : "—"} />
        <Stat label="Gas / tx" value={scan ? money(scan.gasUsd, 4) : "—"} />
        <Stat
          label="Best net"
          value={bestNet == null ? "—" : money(bestNet, 3)}
          tone={bestNet == null ? "flat" : bestNet > 0 ? "up" : "down"}
        />
      </section>

      {scanError ? (
        <p className="flex items-start gap-2 rounded-lg border border-border bg-surface px-3 py-3 text-sm text-danger">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" />
          {scanError}
        </p>
      ) : null}

      <section className="rounded-lg border border-border bg-surface p-4">
        <div className="mb-3 flex items-center gap-2">
          <Wallet className="size-4 text-primary" />
          <h2 className="text-sm font-semibold">Hot wallet</h2>
        </div>
        <p className="mb-3 text-sm leading-normal text-muted">
          Key stays in this tab’s memory and is never saved. Use a fresh wallet and only enough Base ETH for gas.
        </p>
        {account ? (
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <a
              className="font-mono text-sm text-primary"
              href={`${EXPLORER}/address/${account.address}`}
              target="_blank"
              rel="noreferrer"
            >
              {short(account.address)}
            </a>
            <p className="font-mono text-xs text-muted">
              {ethOf(scan?.walletEth)} ETH · {usdcOf(scan?.walletUsdc)} USDC
            </p>
          </div>
        ) : null}
        {lowEth && account ? (
          <p className="mb-3 text-sm text-danger">Balance is too low to pay Base gas. Send a little ETH, then arm.</p>
        ) : null}
        {revealed ? (
          <label className="mb-3 block text-sm">
            <span className="mb-1 block text-muted">Private key — copy it now</span>
            <input
              readOnly
              value={revealed}
              className="min-h-11 w-full rounded-lg border border-border bg-surface-2 px-3 font-mono text-xs text-fg"
              onFocus={(event) => event.currentTarget.select()}
            />
          </label>
        ) : null}
        <label className="mb-3 block text-sm">
          <span className="mb-1 block text-muted">Import private key</span>
          <input
            type="password"
            autoComplete="off"
            spellCheck={false}
            suppressHydrationWarning
            value={keyDraft}
            onChange={(event) => setKeyDraft(event.target.value)}
            placeholder="0x…"
            className="min-h-11 w-full rounded-lg border border-border bg-surface-2 px-3 font-mono text-sm text-fg"
          />
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={unlock}
            disabled={keyDraft.trim().length < 64}
            className="min-h-11 flex-1 rounded-lg bg-primary px-4 text-sm font-semibold text-ink disabled:opacity-40"
          >
            <span className="inline-flex items-center justify-center gap-2">
              <KeyRound className="size-4" />
              Unlock
            </span>
          </button>
          <button
            type="button"
            onClick={createWallet}
            className="min-h-11 flex-1 rounded-lg border border-border bg-surface-2 px-4 text-sm font-semibold text-fg"
          >
            New wallet
          </button>
          {account ? (
            <button
              type="button"
              onClick={() => {
                setAccount(null);
                setArmed(false);
                setRevealed(null);
                push("Wallet locked.");
              }}
              className="min-h-11 rounded-lg border border-border px-4 text-sm text-muted"
            >
              Lock
            </button>
          ) : null}
        </div>
      </section>

      <section className="rounded-lg border border-border bg-surface p-4">
        <div className="mb-3 flex items-center gap-2">
          <Shield className="size-4 text-primary" />
          <h2 className="text-sm font-semibold">Executor contract</h2>
        </div>
        <p className="mb-3 text-sm leading-normal text-muted">
          Sends the route with the highest profit above your floor. Borrow stays inside 95% of Balancer (0 fee, about{" "}
          {scan ? money(scan.balancerUsdc, 0) : "…"} USDC). Aave is only a backup (
          {scan ? `${scan.premiumBps} bps` : "…"}, about {scan ? money(scan.aaveUsdc, 0) : "…"}). Repays in the same
          transaction and reverts if profit is under your floor. Only your wallet can call it.
        </p>
        <label className="mb-3 block text-sm">
          <span className="mb-1 block text-muted">Contract address</span>
          <input
            value={executor}
            spellCheck={false}
            suppressHydrationWarning
            onChange={(event) => {
              const next = event.target.value.trim();
              setExecutor(next);
              localStorage.setItem(STORE.executor, next);
            }}
            placeholder="0x… deployed executor"
            className="min-h-11 w-full rounded-lg border border-border bg-surface-2 px-3 font-mono text-sm text-fg"
          />
        </label>
        {executor && scan?.executorDeployed === false ? (
          <p className="mb-3 text-sm text-danger">No contract code at that address.</p>
        ) : null}
        {executor && scan?.executorDeployed && scan.executorMatches === false ? (
          <p className="mb-3 text-sm text-danger">
            Owner is {scan.executorOwner ? short(scan.executorOwner) : "unknown"}. It must be this wallet.
          </p>
        ) : null}
        {scan?.executorMatches ? <p className="mb-3 text-sm text-primary">Owner matches this wallet.</p> : null}
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            disabled={!account || busy || lowEth}
            onClick={() => void deploy()}
            className="min-h-11 flex-1 rounded-lg bg-primary px-4 text-sm font-semibold text-ink disabled:opacity-40"
          >
            Deploy new executor
          </button>
          <button
            type="button"
            disabled={!account || !scan?.executorMatches || busy}
            onClick={() => void rescue()}
            className="min-h-11 flex-1 rounded-lg border border-border bg-surface-2 px-4 text-sm font-semibold text-fg disabled:opacity-40"
          >
            Pull leftover tokens
          </button>
        </div>
      </section>

      <section className="rounded-lg border border-border bg-surface p-4">
        <div className="mb-3 flex items-center gap-2">
          <Radio className="size-4 text-primary" />
          <h2 className="text-sm font-semibold">Operator</h2>
        </div>
        <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="text-sm">
            <span className="mb-1 block text-muted">Min net profit, USDC</span>
            <input
              inputMode="decimal"
              suppressHydrationWarning
              value={minProfit}
              onChange={(event) => {
                setMinProfit(event.target.value);
                localStorage.setItem(STORE.min, event.target.value);
              }}
              className="min-h-11 w-full rounded-lg border border-border bg-surface-2 px-3 font-mono text-sm text-fg"
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-muted">Max size, USDC</span>
            <input
              inputMode="numeric"
              suppressHydrationWarning
              value={maxSize}
              onChange={(event) => {
                setMaxSize(event.target.value);
                localStorage.setItem(STORE.max, event.target.value);
              }}
              className="min-h-11 w-full rounded-lg border border-border bg-surface-2 px-3 font-mono text-sm text-fg"
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-muted">Scan every</span>
            <select
              value={intervalSec}
              onChange={(event) => {
                const next = Number(event.target.value);
                setIntervalSec(next);
                localStorage.setItem(STORE.interval, String(next));
              }}
              className="min-h-11 w-full rounded-lg border border-border bg-surface-2 px-3 text-sm text-fg"
            >
              <option value={2}>2 seconds</option>
              <option value={5}>5 seconds</option>
              <option value={8}>8 seconds</option>
              <option value={12}>12 seconds</option>
            </select>
          </label>
        </div>
        <button
          type="button"
          disabled={!armed && !ready}
          onClick={() => {
            setArmed((value) => !value);
            push(!armed ? "Armed. A route that clears the floor will be signed and broadcast." : "Disarmed.");
          }}
          className={`min-h-11 w-full rounded-lg px-4 text-sm font-semibold disabled:opacity-40 ${
            armed ? "bg-danger text-ink" : "bg-primary text-ink"
          }`}
        >
          <span className="inline-flex items-center justify-center gap-2">
            {armed ? <Square className="size-4" /> : <Activity className="size-4" />}
            {armed ? "Disarm — stop sending" : "Arm — send when net clears"}
          </span>
        </button>
        <p className={`mt-3 text-xs leading-normal ${stalled ? "text-danger" : "text-muted"}`}>
          {scan
            ? `${armed ? "Armed" : "Disarmed"} · scanned ${ageSec}s ago · ${scan.latencyMs} ms · block ${scan.block} · ${scan.rpc}. A losing route is not sent.`
            : "Reading Base…"}
          {stalled ? " Scan stalled — retrying." : ""}
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Routes</h2>
          <span className="inline-flex items-center gap-1 text-xs text-muted">
            <RefreshCw className={`size-3 ${busy ? "animate-spin" : ""}`} />
            {busy ? "Sending" : "Quoted"}
          </span>
        </div>
        {scan?.ok && scan.opportunities.length === 0 ? (
          <p className="rounded-lg border border-border bg-surface px-3 py-4 text-sm text-muted">
            No quoted two-leg route on this block. The book is empty, not simulated.
          </p>
        ) : null}
        {!scan ? (
          <p className="rounded-lg border border-border bg-surface px-3 py-4 text-sm text-muted">
            Pulling Uniswap, Pancake, Slipstream, Aerodrome, and v2 reserves…
          </p>
        ) : null}
        {scan?.opportunities.map((opp) => {
          const live = clears(opp, minRef.current);
          const above = opp.netUsd > minRef.current;
          const status = live ? "Clears your floor" : above ? "Above floor, quote is still a loss" : "Below floor";
          return (
            <article key={opp.id} className="rounded-lg border border-border bg-surface p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">
                    {opp.buy}
                    <span className="text-muted"> → </span>
                    {opp.sell}
                  </p>
                  <p className="mt-1 font-mono text-xs text-muted">
                    {opp.pair} · {money(opp.sizeUsd, 0)} · {midOf(opp.wethOut, opp.midDecimals)} {opp.midSymbol} · back{" "}
                    {usdcOf(opp.usdcBack)} ·{" "}
                    {opp.flashSource === "balancer" ? "Balancer 0 bps" : `Aave ${scan.premiumBps} bps`}
                  </p>
                </div>
                <p className={`font-mono text-sm font-semibold ${live ? "text-primary" : "text-muted"}`}>
                  {money(opp.netUsd, 4)}
                </p>
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                <p className="text-xs text-muted">{status}</p>
                <button
                  type="button"
                  disabled={!live || !ready || busy}
                  onClick={() => void runTrade(opp)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-surface-2 px-4 text-sm font-semibold text-fg disabled:opacity-40"
                >
                  <Send className="size-4" />
                  Fire
                </button>
              </div>
            </article>
          );
        })}
      </section>

      <section className="mb-4 rounded-lg border border-border bg-surface p-4">
        <h2 className="mb-3 text-sm font-semibold">Log</h2>
        {logs.length === 0 ? <p className="text-sm text-muted">Waiting for the first scan.</p> : null}
        <ul className="flex flex-col gap-2">
          {logs.map((row) => (
            <li key={row.id} className="text-sm leading-snug">
              <span className="mr-2 font-mono text-xs text-muted">{clock(row.t)}</span>
              {row.text}{" "}
              {row.hash ? (
                <a
                  className="inline-flex items-center gap-1 font-mono text-xs text-primary"
                  href={`${EXPLORER}/tx/${row.hash}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {short(row.hash)}
                  <ExternalLink className="size-3" />
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
