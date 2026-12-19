import {
  encodeDeployData,
  encodeFunctionData,
  getAddress,
  type Address,
  type Hex,
} from "viem";
import { privateKeyToAccount, type PrivateKeyAccount } from "viem/accounts";
import { flashArbAbi } from "./abi";
import { FLASH_ARB_BYTECODE } from "./bytecode";
import { AAVE_POOL, BALANCER_VAULT, CHAIN_ID, USDC } from "./constants";
import type { HopJson } from "./types";

export function accountFromKey(raw: string): PrivateKeyAccount {
  const trimmed = raw.trim();
  const hex = trimmed.startsWith("0x") ? trimmed : `0x${trimmed}`;
  if (!/^0x[0-9a-fA-F]{64}$/.test(hex)) {
    throw new Error("Private key must be 64 hex characters");
  }
  return privateKeyToAccount(hex as Hex);
}

export function deployCalldata(): Hex {
  return encodeDeployData({
    abi: flashArbAbi,
    bytecode: FLASH_ARB_BYTECODE,
    args: [AAVE_POOL, BALANCER_VAULT],
  });
}

function asHop(hop: HopJson) {
  return {
    kind: hop.kind,
    router: getAddress(hop.router),
    tokenIn: getAddress(hop.tokenIn),
    tokenOut: getAddress(hop.tokenOut),
    fee: hop.fee,
    tickSpacing: hop.tickSpacing,
    stable: hop.stable,
    factory: getAddress(hop.factory),
    amountOutMin: BigInt(hop.amountOutMin || "0"),
  };
}

export function fireCalldata(
  source: "balancer" | "aave",
  amount: bigint,
  minProfit: bigint,
  deadline: bigint,
  hops: HopJson[],
): Hex {
  return encodeFunctionData({
    abi: flashArbAbi,
    functionName: source === "balancer" ? "fireBalancer" : "fireAave",
    args: [USDC, amount, minProfit, deadline, hops.map(asHop)],
  });
}

export function rescueCalldata(token: Address): Hex {
  return encodeFunctionData({
    abi: flashArbAbi,
    functionName: "rescue",
    args: [token],
  });
}

export async function signTx(
  account: PrivateKeyAccount,
  fields: {
    to?: Address;
    data: Hex;
    nonce: bigint;
    gas: bigint;
    maxFeePerGas: bigint;
    maxPriorityFeePerGas: bigint;
  },
): Promise<Hex> {
  return account.signTransaction({
    chainId: CHAIN_ID,
    type: "eip1559",
    data: fields.data,
    nonce: Number(fields.nonce),
    gas: fields.gas,
    maxFeePerGas: fields.maxFeePerGas,
    maxPriorityFeePerGas: fields.maxPriorityFeePerGas,
    value: 0n,
    ...(fields.to ? { to: fields.to } : {}),
  });
}
