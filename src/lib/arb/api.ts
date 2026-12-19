import { createServerFn } from "@tanstack/react-start";
import { runBroadcast, runPrepare, runReceipt, runRequote, runScan } from "./engine";
import type { Opportunity, PrepareResult, ReceiptResult, RequoteResult, ScanResult } from "./types";

function num(value: unknown, fallback: number, min: number, max: number): number {
  const next = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(next)) return fallback;
  return Math.min(max, Math.max(min, Math.floor(next)));
}

function optAddress(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export const scanMarkets = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const row = (input ?? {}) as { maxSizeUsd?: unknown; wallet?: unknown; executor?: unknown };
    return {
      maxSizeUsd: num(row.maxSizeUsd, 5000, 25, 100_000),
      wallet: optAddress(row.wallet),
      executor: optAddress(row.executor),
    };
  })
  .handler(async ({ data }): Promise<ScanResult> => {
    return runScan(data.maxSizeUsd, data.wallet, data.executor);
  });

export const requoteRoute = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const row = input as Opportunity | undefined;
    if (!row || typeof row.amountIn !== "string" || !Array.isArray(row.hops) || row.hops.length < 2) {
      throw new Error("missing route");
    }
    return row;
  })
  .handler(async ({ data }): Promise<RequoteResult> => {
    return runRequote(data);
  });

export const prepareTx = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const row = input as { from?: unknown; to?: unknown; data?: unknown };
    if (typeof row?.from !== "string" || typeof row?.data !== "string") {
      throw new Error("missing transaction fields");
    }
    if (row.to != null && typeof row.to !== "string") throw new Error("bad destination");
    return { from: row.from, to: row.to ?? null, data: row.data };
  })
  .handler(async ({ data }): Promise<PrepareResult> => {
    return runPrepare(data.from, data.to, data.data);
  });

export const broadcastTx = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const row = input as { raw?: unknown };
    if (typeof row?.raw !== "string") throw new Error("missing raw transaction");
    return { raw: row.raw };
  })
  .handler(async ({ data }) => {
    return runBroadcast(data.raw);
  });

export const txReceipt = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const row = input as { hash?: unknown };
    if (typeof row?.hash !== "string") throw new Error("missing hash");
    return { hash: row.hash };
  })
  .handler(async ({ data }): Promise<ReceiptResult> => {
    return runReceipt(data.hash);
  });
