import {
  createPublicClient,
  getAddress,
  http,
  isAddress,
  type Address,
  type Hex,
} from "viem";
import { base } from "viem/chains";
import {
  AAVE_DATA,
  AAVE_POOL,
  AERO_FACTORY,
  AERO_ROUTER,
  BALANCER_VAULT,
  BASESWAP_ROUTER,
  CAKE_QUOTER,
  CAKE_ROUTER,
  GAS_ORACLE,
  SLIP_QUOTER,
  SLIP_ROUTER,
  SUSHI_ROUTER,
  UNI_QUOTER,
  UNI_ROUTER,
  UNI_V2_ROUTER,
  USDC,
  WETH,
  ZERO,
} from "./constants";
import type { HopJson, Opportunity, PrepareResult, ReceiptResult, RequoteResult, ScanResult } from "./types";

const RPCS = [
  "https://base-rpc.publicnode.com",
  "https://mainnet.base.org",
  "https://base.drpc.org",
  "https://base.gateway.tenderly.co",
  "https://base.meowrpc.com",
];

type VenueKind = 1 | 2 | 3 | 4 | 5;

type Venue = {
  id: string;
  label: string;
  kind: VenueKind;
  router: Address;
  quoter?: Address;
  fee?: number;
  tickSpacing?: number;
  stable?: boolean;
  factory?: Address;
};

const VENUES: Venue[] = [
  { id: "uni-100", label: "Uniswap v3 0.01%", kind: 1, router: UNI_ROUTER, quoter: UNI_QUOTER, fee: 100 },
  { id: "uni-500", label: "Uniswap v3 0.05%", kind: 1, router: UNI_ROUTER, quoter: UNI_QUOTER, fee: 500 },
  { id: "uni-3000", label: "Uniswap v3 0.30%", kind: 1, router: UNI_ROUTER, quoter: UNI_QUOTER, fee: 3000 },
  { id: "cake-100", label: "Pancake v3 0.01%", kind: 4, router: CAKE_ROUTER, quoter: CAKE_QUOTER, fee: 100 },
  { id: "cake-500", label: "Pancake v3 0.05%", kind: 4, router: CAKE_ROUTER, quoter: CAKE_QUOTER, fee: 500 },
  { id: "slip-1", label: "Slipstream t1", kind: 5, router: SLIP_ROUTER, quoter: SLIP_QUOTER, tickSpacing: 1 },
  { id: "slip-100", label: "Slipstream t100", kind: 5, router: SLIP_ROUTER, quoter: SLIP_QUOTER, tickSpacing: 100 },
  { id: "slip-200", label: "Slipstream t200", kind: 5, router: SLIP_ROUTER, quoter: SLIP_QUOTER, tickSpacing: 200 },
  { id: "aero-vol", label: "Aerodrome volatile", kind: 3, router: AERO_ROUTER, stable: false, factory: AERO_FACTORY },
  { id: "univ2", label: "Uniswap v2", kind: 2, router: UNI_V2_ROUTER },
  { id: "baseswap", label: "BaseSwap", kind: 2, router: BASESWAP_ROUTER },
  { id: "sushi", label: "Sushi v2", kind: 2, router: SUSHI_ROUTER },
];

const v3QuoteAbi = [
  {
    type: "function",
    name: "quoteExactInputSingle",
    stateMutability: "nonpayable",
    inputs: [
      {
        name: "params",
        type: "tuple",
        components: [
          { name: "tokenIn", type: "address" },
          { name: "tokenOut", type: "address" },
          { name: "amountIn", type: "uint256" },
          { name: "fee", type: "uint24" },
          { name: "sqrtPriceLimitX96", type: "uint160" },
        ],
      },
    ],
    outputs: [
      { name: "amountOut", type: "uint256" },
      { name: "sqrtPriceX96After", type: "uint160" },
      { name: "initializedTicksCrossed", type: "uint32" },
      { name: "gasEstimate", type: "uint256" },
    ],
  },
] as const;

const slipQuoteAbi = [
  {
    type: "function",
    name: "quoteExactInputSingle",
    stateMutability: "nonpayable",
    inputs: [
      {
        name: "params",
        type: "tuple",
        components: [
          { name: "tokenIn", type: "address" },
          { name: "tokenOut", type: "address" },
          { name: "amountIn", type: "uint256" },
          { name: "tickSpacing", type: "int24" },
          { name: "sqrtPriceLimitX96", type: "uint160" },
        ],
      },
    ],
    outputs: [
      { name: "amountOut", type: "uint256" },
      { name: "sqrtPriceX96After", type: "uint160" },
      { name: "initializedTicksCrossed", type: "uint32" },
      { name: "gasEstimate", type: "uint256" },
    ],
  },
] as const;

const v2QuoteAbi = [
  {
    type: "function",
    name: "getAmountsOut",
    stateMutability: "view",
    inputs: [
      { name: "amountIn", type: "uint256" },
      { name: "path", type: "address[]" },
    ],
    outputs: [{ name: "amounts", type: "uint256[]" }],
  },
] as const;

const aeroQuoteAbi = [
  {
    type: "function",
    name: "getAmountsOut",
    stateMutability: "view",
    inputs: [
      { name: "amountIn", type: "uint256" },
      {
        name: "routes",
        type: "tuple[]",
        components: [
          { name: "from", type: "address" },
          { name: "to", type: "address" },
          { name: "stable", type: "bool" },
          { name: "factory", type: "address" },
        ],
      },
    ],
    outputs: [{ name: "amounts", type: "uint256[]" }],
  },
] as const;

const erc20Abi = [
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
] as const;

function makeClient(url: string) {
  return createPublicClient({
    chain: base,
    transport: http(url, { timeout: 12_000, retryCount: 2, batch: false }),
  });
}

type Client = ReturnType<typeof makeClient>;

function errText(error: unknown): string {
  if (error && typeof error === "object") {
    const row = error as { shortMessage?: string; message?: string; status?: number; url?: string };
    let host = "";
    if (row.url) {
      try {
        host = new URL(row.url).host;
      } catch {
        host = "";
      }
    }
    const where = `${row.status ? ` ${row.status}` : ""}${host ? ` ${host}` : ""}`;
    const msg = row.shortMessage || row.message || "chain call failed";
    if (msg.includes("<!DOCTYPE") || msg.length > 240 || msg === "HTTP request failed.") {
      return `RPC request failed${where}`.trim();
    }
    return msg;
  }
  return "chain call failed";
}

function isTransport(error: unknown): boolean {
  const msg = errText(error);
  return /HTTP|RPC|timeout|network|fetch|429|503|502|ECONN|limit|socket|aborted/i.test(msg);
}

async function withClient<T>(fn: (client: Client, rpc: string) => Promise<T>): Promise<T> {
  let last: unknown;
  for (const url of RPCS) {
    const client = makeClient(url);
    const rpc = url.replace(/^https:\/\//, "");
    try {
      await client.getBlockNumber();
      return await fn(client, rpc);
    } catch (error) {
      last = error;
      if (!isTransport(error)) throw error;
    }
  }
  throw last instanceof Error ? last : new Error(errText(last));
}

function amountOf(result: unknown): bigint {
  if (typeof result === "bigint") return result;
  if (Array.isArray(result)) return amountOf(result[0]);
  if (result && typeof result === "object" && "amountOut" in result) {
    return amountOf((result as { amountOut: unknown }).amountOut);
  }
  throw new Error("empty quote");
}

async function quoteVenue(
  client: Client,
  venue: Venue,
  tokenIn: Address,
  tokenOut: Address,
  amountIn: bigint,
  blockNumber: bigint,
): Promise<bigint | null> {
  try {
    if (venue.kind === 1 || venue.kind === 4) {
      const result = await client.simulateContract({
        address: venue.quoter!,
        abi: v3QuoteAbi,
        functionName: "quoteExactInputSingle",
        blockNumber,
        args: [
          {
            tokenIn,
            tokenOut,
            amountIn,
            fee: venue.fee!,
            sqrtPriceLimitX96: 0n,
          },
        ],
      });
      const out = amountOf(result.result);
      return out > 0n ? out : null;
    }
    if (venue.kind === 5) {
      const result = await client.simulateContract({
        address: venue.quoter!,
        abi: slipQuoteAbi,
        functionName: "quoteExactInputSingle",
        blockNumber,
        args: [
          {
            tokenIn,
            tokenOut,
            amountIn,
            tickSpacing: venue.tickSpacing!,
            sqrtPriceLimitX96: 0n,
          },
        ],
      });
      const out = amountOf(result.result);
      return out > 0n ? out : null;
    }
    if (venue.kind === 3) {
      const amounts = await client.readContract({
        address: venue.router,
        abi: aeroQuoteAbi,
        functionName: "getAmountsOut",
        blockNumber,
        args: [
          amountIn,
          [{ from: tokenIn, to: tokenOut, stable: venue.stable ?? false, factory: venue.factory! }],
        ],
      });
      const out = amounts[amounts.length - 1] ?? 0n;
      return out > 0n ? out : null;
    }
    const amounts = await client.readContract({
      address: venue.router,
      abi: v2QuoteAbi,
      functionName: "getAmountsOut",
      blockNumber,
      args: [amountIn, [tokenIn, tokenOut]],
    });
    const out = amounts[amounts.length - 1] ?? 0n;
    return out > 0n ? out : null;
  } catch (error) {
    if (/HTTP|RPC|timeout|network|fetch|429|503|502|ECONN/i.test(errText(error))) throw error;
    return null;
  }
}

async function quoteRetry(
  client: Client,
  venue: Venue,
  tokenIn: Address,
  tokenOut: Address,
  amountIn: bigint,
  blockNumber: bigint,
): Promise<bigint | null> {
  try {
    return await quoteVenue(client, venue, tokenIn, tokenOut, amountIn, blockNumber);
  } catch {
    await new Promise((resolve) => setTimeout(resolve, 200));
    try {
      return await quoteVenue(client, venue, tokenIn, tokenOut, amountIn, blockNumber);
    } catch {
      return null;
    }
  }
}

async function pool<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out = new Array<R>(items.length);
  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      const index = cursor++;
      out[index] = await fn(items[index]!);
    }
  }
  const workers = Math.min(limit, items.length);
  await Promise.all(Array.from({ length: workers }, () => worker()));
  return out;
}

function hop(venue: Venue, tokenIn: Address, tokenOut: Address, amountOutMin: bigint): HopJson {
  return {
    kind: venue.kind,
    router: venue.router,
    tokenIn,
    tokenOut,
    fee: venue.fee ?? 0,
    tickSpacing: venue.tickSpacing ?? 0,
    stable: Boolean(venue.stable),
    factory: venue.factory ?? ZERO,
    amountOutMin: amountOutMin.toString(),
  };
}

function pickByPair(rows: Opportunity[]): Opportunity[] {
  const byPair = new Map<string, Opportunity[]>();
  for (const row of rows) {
    const list = byPair.get(row.pair) ?? [];
    list.push(row);
    byPair.set(row.pair, list);
  }
  const picked: Opportunity[] = [];
  for (const list of byPair.values()) {
    list.sort((a, b) => b.netUsd - a.netUsd);
    picked.push(...list.slice(0, 2));
  }
  return picked.sort((a, b) => b.netUsd - a.netUsd);
}

function sizeGrid(maxUsd: number): number[] {
  const grid = [100, 500, 2500, 10000, 40000];
  const picked = grid.filter((size) => size <= maxUsd);
  if (picked.length === 0) return [Math.max(25, Math.floor(maxUsd))];
  return picked.slice(0, 4);
}

const ALT_VENUE_IDS = new Set(["uni-500", "uni-3000", "cake-500", "slip-100", "slip-200", "aero-vol"]);

const ALT_MARKETS: { symbol: string; token: Address; decimals: number }[] = [
  { symbol: "cbBTC", token: getAddress("0xcbB7C0000aB88B473b1f5aFd9ef808440eed33Bf"), decimals: 8 },
  { symbol: "AERO", token: getAddress("0x940181a94A35A4569E4529A3CDfB74e38FD98631"), decimals: 18 },
  { symbol: "VIRTUAL", token: getAddress("0x0b3e328455c4059EEb9e3f84b5543F74E24e7E1b"), decimals: 18 },
];

async function crossMarket(
  client: Client,
  market: { symbol: string; token: Address; decimals: number },
  venues: Venue[],
  sizes: number[],
  probeIn: bigint,
  gasUsd: number,
  balCap: bigint,
  aaveCap: bigint,
  premiumBps: bigint,
  blockNumber: bigint,
): Promise<Opportunity[]> {
  const buySpots = await pool(venues, 3, (venue) => quoteRetry(client, venue, USDC, market.token, probeIn, blockNumber));
  const rankedBuy = venues
    .map((venue, index) => ({ venue, out: buySpots[index] }))
    .filter((row): row is { venue: Venue; out: bigint } => row.out != null && row.out > 0n)
    .sort((a, b) => (a.out > b.out ? -1 : 1))
    .slice(0, 2);
  if (rankedBuy.length < 2) return [];
  const sellProbe = rankedBuy[0]!.out;
  const sellSpots = await pool(venues, 3, (venue) =>
    quoteRetry(client, venue, market.token, USDC, sellProbe, blockNumber),
  );
  const rankedSell = venues
    .map((venue, index) => ({ venue, out: sellSpots[index] }))
    .filter((row): row is { venue: Venue; out: bigint } => row.out != null && row.out > 0n)
    .sort((a, b) => (a.out > b.out ? -1 : 1))
    .slice(0, 2);
  const jobs: { buy: Venue; sell: Venue; size: number }[] = [];
  for (const buy of rankedBuy) {
    for (const sell of rankedSell) {
      if (buy.venue.id === sell.venue.id) continue;
      for (const size of sizes) jobs.push({ buy: buy.venue, sell: sell.venue, size });
    }
  }
  const quoted = await pool(jobs, 3, async (job) => {
    const amount = BigInt(job.size) * 1_000_000n;
    let flashSource: "balancer" | "aave";
    let flashFee: bigint;
    if (amount <= balCap && balCap > 0n) {
      flashSource = "balancer";
      flashFee = 0n;
    } else if (amount <= aaveCap && aaveCap > 0n) {
      flashSource = "aave";
      flashFee = (amount * premiumBps) / 10_000n;
    } else {
      return null;
    }
    const midOut = await quoteRetry(client, job.buy, USDC, market.token, amount, blockNumber);
    if (!midOut) return null;
    const usdcBack = await quoteRetry(client, job.sell, market.token, USDC, midOut, blockNumber);
    if (!usdcBack) return null;
    const netToken = usdcBack - amount - flashFee;
    const netUsd = Number(netToken) / 1e6 - gasUsd;
    const keep = netToken > 0n ? (netToken * 90n) / 100n : 0n;
    const opp: Opportunity = {
      id: `${market.symbol}:${job.buy.id}:${job.sell.id}:${job.size}`,
      buy: job.buy.label,
      sell: job.sell.label,
      buyId: `${market.symbol}:${job.buy.id}`,
      sellId: `${market.symbol}:${job.sell.id}`,
      amountIn: amount.toString(),
      sizeUsd: job.size,
      wethOut: midOut.toString(),
      usdcBack: usdcBack.toString(),
      flashSource,
      flashFee: flashFee.toString(),
      gasUsd,
      netUsd,
      netToken: netToken.toString(),
      pair: `${market.symbol}/USDC`,
      midSymbol: market.symbol,
      midDecimals: market.decimals,
      block: blockNumber.toString(),
      hops: [
        hop(job.buy, USDC, market.token, (midOut * 9_990n) / 10_000n),
        hop(job.sell, market.token, USDC, netToken > 0n ? amount + flashFee + keep : 0n),
      ],
    };
    return opp;
  });
  return quoted.filter((row): row is Opportunity => row != null && row.netUsd > -25);
}

function emptyScan(partial: Partial<ScanResult> & { error: string }): ScanResult {
  return {
    ok: false,
    block: "0",
    scannedAt: Date.now(),
    latencyMs: 0,
    ethPrice: 0,
    gasUsd: 0,
    premiumBps: 0,
    balancerUsdc: 0,
    aaveUsdc: 0,
    rpc: "",
    opportunities: [],
    ...partial,
  };
}

async function attachAccount(
  client: Client,
  wallet: string | undefined,
  executor: string | undefined,
): Promise<Pick<ScanResult, "walletEth" | "walletUsdc" | "executorDeployed" | "executorOwner" | "executorMatches">> {
  const extra: Pick<
    ScanResult,
    "walletEth" | "walletUsdc" | "executorDeployed" | "executorOwner" | "executorMatches"
  > = {};
  if (wallet && isAddress(wallet)) {
    const account = wallet as Address;
    const [eth, usdc] = await Promise.all([
      client.getBalance({ address: account }),
      client.readContract({ address: USDC, abi: erc20Abi, functionName: "balanceOf", args: [account] }),
    ]);
    extra.walletEth = eth.toString();
    extra.walletUsdc = usdc.toString();
  }
  if (executor && isAddress(executor)) {
    const address = executor as Address;
    const code = await client.getBytecode({ address });
    extra.executorDeployed = Boolean(code && code !== "0x");
    if (extra.executorDeployed) {
      try {
        const owner = await client.readContract({
          address,
          abi: [
            {
              type: "function",
              name: "owner",
              stateMutability: "view",
              inputs: [],
              outputs: [{ type: "address" }],
            },
          ] as const,
          functionName: "owner",
        });
        extra.executorOwner = owner;
        extra.executorMatches = Boolean(
          wallet && isAddress(wallet) && owner.toLowerCase() === wallet.toLowerCase(),
        );
      } catch {
        extra.executorOwner = null;
        extra.executorMatches = false;
      }
    } else {
      extra.executorOwner = null;
      extra.executorMatches = false;
    }
  }
  return extra;
}

export async function runScan(maxSizeUsd: number, wallet?: string, executor?: string): Promise<ScanResult> {
  const started = Date.now();
  try {
    return await withClient((client, rpc) => scanBody(client, rpc, maxSizeUsd, wallet, executor, started));
  } catch (error) {
    return emptyScan({ error: errText(error), latencyMs: Date.now() - started });
  }
}

async function scanBody(
  client: Client,
  rpc: string,
  maxSizeUsd: number,
  wallet: string | undefined,
  executor: string | undefined,
  started: number,
): Promise<ScanResult> {
  try {
    const block = await client.getBlockNumber();
    const gasPrice = await client.getGasPrice();
    const premium = await client.readContract({
      address: AAVE_POOL,
      abi: [
        {
          type: "function",
          name: "FLASHLOAN_PREMIUM_TOTAL",
          stateMutability: "view",
          inputs: [],
          outputs: [{ type: "uint128" }],
        },
      ] as const,
      functionName: "FLASHLOAN_PREMIUM_TOTAL",
    });
    const balancerRaw = await client.readContract({
      address: USDC,
      abi: erc20Abi,
      functionName: "balanceOf",
      args: [BALANCER_VAULT],
    });
    const [aToken] = await client.readContract({
      address: AAVE_DATA,
      abi: [
        {
          type: "function",
          name: "getReserveTokensAddresses",
          stateMutability: "view",
          inputs: [{ type: "address" }],
          outputs: [{ type: "address" }, { type: "address" }, { type: "address" }],
        },
      ] as const,
      functionName: "getReserveTokensAddresses",
      args: [USDC],
    });
    const aaveRaw = await client.readContract({
      address: USDC,
      abi: erc20Abi,
      functionName: "balanceOf",
      args: [aToken],
    });
    let l1 = 0n;
    try {
      l1 = await client.readContract({
        address: GAS_ORACLE,
        abi: [
          {
            type: "function",
            name: "getL1Fee",
            stateMutability: "view",
            inputs: [{ type: "bytes" }],
            outputs: [{ type: "uint256" }],
          },
        ] as const,
        functionName: "getL1Fee",
        args: [`0x${"ab".repeat(1400)}`],
      });
    } catch {
      l1 = 0n;
    }

    const probeUsd = Math.min(500, Math.max(50, maxSizeUsd));
    const probeIn = BigInt(probeUsd) * 1_000_000n;
    const sellProbe = 50_000_000_000_000_000n;
    const buySpots = await pool(VENUES, 3, (venue) => quoteRetry(client, venue, USDC, WETH, probeIn, block));
    const sellSpots = await pool(VENUES, 3, (venue) => quoteRetry(client, venue, WETH, USDC, sellProbe, block));

    const uniIndex = VENUES.findIndex((venue) => venue.id === "uni-500");
    const priceOut = buySpots[uniIndex] ?? buySpots.find((out) => out && out > 0n) ?? null;
    const ethPrice = priceOut ? probeUsd / (Number(priceOut) / 1e18) : 0;
    const gasWei = 480_000n * gasPrice + l1;
    const gasUsd = ethPrice > 0 ? (Number(gasWei) / 1e18) * ethPrice : 0;

    const rankedBuy = VENUES.map((venue, index) => ({ venue, out: buySpots[index] }))
      .filter((row): row is { venue: Venue; out: bigint } => row.out != null && row.out > 0n)
      .sort((a, b) => (a.out > b.out ? -1 : 1));
    const bestBuy = rankedBuy[0]?.out ?? 0n;
    const buySide = rankedBuy.filter((row) => row.out * 10_000n >= bestBuy * 9_950n).slice(0, 4);
    const rankedSell = VENUES.map((venue, index) => ({ venue, out: sellSpots[index] }))
      .filter((row): row is { venue: Venue; out: bigint } => row.out != null && row.out > 0n)
      .sort((a, b) => (a.out > b.out ? -1 : 1));
    const bestSell = rankedSell[0]?.out ?? 0n;
    const sellSide = rankedSell.filter((row) => row.out * 10_000n >= bestSell * 9_950n).slice(0, 4);

    const pairs: { buy: Venue; sell: Venue }[] = [];
    for (const buy of buySide) {
      for (const sell of sellSide) {
        if (buy.venue.id !== sell.venue.id) pairs.push({ buy: buy.venue, sell: sell.venue });
      }
    }

    const sizes = sizeGrid(maxSizeUsd);
    const jobs: { buy: Venue; sell: Venue; size: number }[] = [];
    for (const pair of pairs) {
      for (const size of sizes) jobs.push({ ...pair, size });
    }

    const balCap = (balancerRaw * 95n) / 100n;
    const aaveCap = (aaveRaw * 90n) / 100n;
    const premiumBps = BigInt(premium);

    const quoted = await pool(jobs, 3, async (job) => {
      const amount = BigInt(job.size) * 1_000_000n;
      let flashSource: "balancer" | "aave";
      let flashFee: bigint;
      if (amount <= balCap && balCap > 0n) {
        flashSource = "balancer";
        flashFee = 0n;
      } else if (amount <= aaveCap && aaveCap > 0n) {
        flashSource = "aave";
        flashFee = (amount * premiumBps) / 10_000n;
      } else {
        return null;
      }
      const wethOut = await quoteRetry(client, job.buy, USDC, WETH, amount, block);
      if (!wethOut) return null;
      const usdcBack = await quoteRetry(client, job.sell, WETH, USDC, wethOut, block);
      if (!usdcBack) return null;
      const netToken = usdcBack - amount - flashFee;
      const netUsd = Number(netToken) / 1e6 - gasUsd;
      const keep = netToken > 0n ? (netToken * 90n) / 100n : 0n;
      const opp: Opportunity = {
        id: `${job.buy.id}:${job.sell.id}:${job.size}`,
        buy: job.buy.label,
        sell: job.sell.label,
        buyId: job.buy.id,
        sellId: job.sell.id,
        amountIn: amount.toString(),
        sizeUsd: job.size,
        wethOut: wethOut.toString(),
        usdcBack: usdcBack.toString(),
        flashSource,
        flashFee: flashFee.toString(),
        gasUsd,
        netUsd,
        netToken: netToken.toString(),
        pair: "WETH/USDC",
        midSymbol: "WETH",
        midDecimals: 18,
        block: block.toString(),
        hops: [
          hop(job.buy, USDC, WETH, (wethOut * 9_990n) / 10_000n),
          hop(job.sell, WETH, USDC, netToken > 0n ? amount + flashFee + keep : 0n),
        ],
      };
      return opp;
    });

    const wethRoutes = quoted
      .filter((row): row is Opportunity => row != null && row.netUsd > -25);
    const altVenues = VENUES.filter((venue) => ALT_VENUE_IDS.has(venue.id));
    const altSizes = sizes.filter((size) => size <= 500);
    const extra = (
      await Promise.all(
        ALT_MARKETS.map((market) =>
          crossMarket(
            client,
            market,
            altVenues,
            altSizes.length > 0 ? altSizes : [100],
            probeIn,
            gasUsd,
            balCap,
            aaveCap,
            premiumBps,
            block,
          ),
        ),
      )
    ).flat();
    const opportunities = pickByPair([...wethRoutes, ...extra]);

    const account = await attachAccount(client, wallet, executor);

    return {
      ok: true,
      block: block.toString(),
      scannedAt: Date.now(),
      latencyMs: Date.now() - started,
      ethPrice,
      gasUsd,
      premiumBps: Number(premium),
      balancerUsdc: Number(balancerRaw) / 1e6,
      aaveUsdc: Number(aaveRaw) / 1e6,
      rpc,
      opportunities,
      ...account,
    };
  } catch (error) {
    if (isTransport(error)) throw error;
    return emptyScan({
      error: errText(error),
      rpc,
      latencyMs: Date.now() - started,
    });
  }
}

function venueFor(row: HopJson): Venue | undefined {
  return VENUES.find(
    (venue) =>
      venue.kind === row.kind &&
      venue.router.toLowerCase() === row.router.toLowerCase() &&
      (venue.fee ?? 0) === Number(row.fee) &&
      (venue.tickSpacing ?? 0) === Number(row.tickSpacing) &&
      Boolean(venue.stable) === Boolean(row.stable),
  );
}

export async function runRequote(seed: Opportunity): Promise<RequoteResult> {
  const buyHop = seed.hops[0];
  const sellHop = seed.hops[1];
  if (!buyHop || !sellHop) return { ok: false, error: "route is not two hops" };
  const buy = venueFor(buyHop);
  const sell = venueFor(sellHop);
  if (!buy || !sell) return { ok: false, error: "venue not recognized" };
  let amount: bigint;
  let flashFee: bigint;
  try {
    amount = BigInt(seed.amountIn);
    flashFee = BigInt(seed.flashFee || "0");
  } catch {
    return { ok: false, error: "bad route size" };
  }
  try {
    return await withClient(async (client) => {
      const blockNumber = seed.block ? BigInt(seed.block) : await client.getBlockNumber();
      const midOut = await quoteRetry(
        client,
        buy,
        getAddress(buyHop.tokenIn),
        getAddress(buyHop.tokenOut),
        amount,
        blockNumber,
      );
      if (!midOut) return { ok: false as const, error: "buy quote failed" };
      const back = await quoteRetry(
        client,
        sell,
        getAddress(sellHop.tokenIn),
        getAddress(sellHop.tokenOut),
        midOut,
        blockNumber,
      );
      if (!back) return { ok: false as const, error: "sell quote failed" };
      const netToken = back - amount - flashFee;
      const keep = netToken > 0n ? (netToken * 90n) / 100n : 0n;
      const opportunity: Opportunity = {
        ...seed,
        wethOut: midOut.toString(),
        usdcBack: back.toString(),
        netToken: netToken.toString(),
        netUsd: Number(netToken) / 1e6 - seed.gasUsd,
        hops: [
          hop(buy, getAddress(buyHop.tokenIn), getAddress(buyHop.tokenOut), (midOut * 9_990n) / 10_000n),
          hop(
            sell,
            getAddress(sellHop.tokenIn),
            getAddress(sellHop.tokenOut),
            netToken > 0n ? amount + flashFee + keep : 0n,
          ),
        ],
      };
      return { ok: true as const, opportunity };
    });
  } catch (error) {
    return { ok: false, error: errText(error) };
  }
}

function asAddress(value: string, label: string): Address {
  if (!isAddress(value)) throw new Error(`${label} is not an address`);
  return value;
}

function asHex(value: string, label: string): Hex {
  if (!/^0x[0-9a-fA-F]*$/.test(value) || value.length % 2 !== 0) throw new Error(`${label} is not hex`);
  if (value.length > 60_000) throw new Error(`${label} is too large`);
  return value as Hex;
}

export async function runPrepare(from: string, to: string | null, data: string): Promise<PrepareResult> {
  try {
    const account = asAddress(from, "from");
    const calldata = asHex(data, "data");
    const dest = to ? asAddress(to, "to") : undefined;
    return await withClient(async (client) => {
      const nonce = await client.getTransactionCount({ address: account, blockTag: "pending" });
      const gasPrice = await client.getGasPrice();
      const maxPriorityFeePerGas = gasPrice / 8n > 1_000_000n ? gasPrice / 8n : 1_000_000n;
      const maxFeePerGas = gasPrice * 2n + maxPriorityFeePerGas;
      const estimate = await client.estimateGas({
        account,
        to: dest,
        data: calldata,
      });
      const gas = (estimate * 13n) / 10n;
      return {
        ok: true as const,
        nonce: nonce.toString(),
        gas: gas.toString(),
        maxFeePerGas: maxFeePerGas.toString(),
        maxPriorityFeePerGas: maxPriorityFeePerGas.toString(),
      };
    });
  } catch (error) {
    return { ok: false, error: errText(error) };
  }
}

export async function runBroadcast(raw: string): Promise<{ hash: string }> {
  const serialized = asHex(raw, "raw transaction");
  return withClient(async (client) => {
    const hash = await client.sendRawTransaction({ serializedTransaction: serialized });
    return { hash };
  });
}

export async function runReceipt(hash: string): Promise<ReceiptResult> {
  const txHash = asHex(hash, "hash");
  if (txHash.length !== 66) throw new Error("bad transaction hash");
  for (const url of RPCS) {
    const client = makeClient(url);
    try {
      const receipt = await client.getTransactionReceipt({ hash: txHash });
      return {
        found: true,
        status: receipt.status === "success" ? "success" : "reverted",
        contractAddress: receipt.contractAddress ?? null,
        gasUsed: receipt.gasUsed.toString(),
      };
    } catch (error) {
      if (!isTransport(error)) return { found: false };
    }
  }
  return { found: false };
}
