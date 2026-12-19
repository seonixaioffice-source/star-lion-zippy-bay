export const hopComponents = [
  { name: "kind", type: "uint8" },
  { name: "router", type: "address" },
  { name: "tokenIn", type: "address" },
  { name: "tokenOut", type: "address" },
  { name: "fee", type: "uint24" },
  { name: "tickSpacing", type: "int24" },
  { name: "stable", type: "bool" },
  { name: "factory", type: "address" },
  { name: "amountOutMin", type: "uint256" },
] as const;

export const flashArbAbi = [
  {
    type: "constructor",
    stateMutability: "nonpayable",
    inputs: [
      { name: "_aavePool", type: "address" },
      { name: "_balancerVault", type: "address" },
    ],
  },
  {
    type: "function",
    name: "owner",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "address" }],
  },
  {
    type: "function",
    name: "fireBalancer",
    stateMutability: "nonpayable",
    inputs: [
      { name: "asset", type: "address" },
      { name: "amount", type: "uint256" },
      { name: "minProfit", type: "uint256" },
      { name: "deadline", type: "uint256" },
      { name: "hops", type: "tuple[]", components: hopComponents },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "fireAave",
    stateMutability: "nonpayable",
    inputs: [
      { name: "asset", type: "address" },
      { name: "amount", type: "uint256" },
      { name: "minProfit", type: "uint256" },
      { name: "deadline", type: "uint256" },
      { name: "hops", type: "tuple[]", components: hopComponents },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "rescue",
    stateMutability: "nonpayable",
    inputs: [{ name: "token", type: "address" }],
    outputs: [],
  },
] as const;
