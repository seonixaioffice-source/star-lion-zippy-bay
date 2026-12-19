export type HopJson = {
  kind: number;
  router: string;
  tokenIn: string;
  tokenOut: string;
  fee: number;
  tickSpacing: number;
  stable: boolean;
  factory: string;
  amountOutMin: string;
};

export type Opportunity = {
  id: string;
  buy: string;
  sell: string;
  buyId: string;
  sellId: string;
  amountIn: string;
  sizeUsd: number;
  wethOut: string;
  usdcBack: string;
  flashSource: "balancer" | "aave";
  flashFee: string;
  gasUsd: number;
  netUsd: number;
  netToken: string;
  pair: string;
  midSymbol: string;
  midDecimals: number;
  block: string;
  hops: HopJson[];
};

export type RequoteResult =
  | { ok: true; opportunity: Opportunity }
  | { ok: false; error: string };

export type ScanResult = {
  ok: boolean;
  error?: string;
  block: string;
  scannedAt: number;
  latencyMs: number;
  ethPrice: number;
  gasUsd: number;
  premiumBps: number;
  balancerUsdc: number;
  aaveUsdc: number;
  rpc: string;
  opportunities: Opportunity[];
  walletEth?: string;
  walletUsdc?: string;
  executorDeployed?: boolean;
  executorOwner?: string | null;
  executorMatches?: boolean;
};

export type PrepareResult =
  | {
      ok: true;
      nonce: string;
      gas: string;
      maxFeePerGas: string;
      maxPriorityFeePerGas: string;
    }
  | { ok: false; error: string };

export type ReceiptResult = {
  found: boolean;
  status?: "success" | "reverted";
  contractAddress?: string | null;
  gasUsed?: string;
};
