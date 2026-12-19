import { n as TSS_SERVER_FUNCTION, t as createServerFn } from "./ssr.mjs";
import { a as createPublicClient, c as isAddress, i as http, r as base } from "../_libs/viem.mjs";
import { _ as UNI_V2_ROUTER, a as BALANCER_VAULT, c as CAKE_ROUTER, d as GAS_ORACLE, f as SLIP_QUOTER, g as UNI_ROUTER, h as UNI_QUOTER, i as AERO_ROUTER, m as SUSHI_ROUTER, n as AAVE_POOL, o as BASESWAP_ROUTER, p as SLIP_ROUTER, r as AERO_FACTORY, s as CAKE_QUOTER, t as AAVE_DATA, v as USDC, y as WETH } from "./constants-E41yau64.mjs";
// node_modules/.nitro/vite/services/ssr/assets/api-BYLs9nKc.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var RPCS = [
	"https://mainnet.base.org",
	"https://1rpc.io/base",
	"https://base-rpc.publicnode.com",
	"https://base.drpc.org"
];
var VENUES = [
	{
		id: "uni-100",
		label: "Uniswap v3 0.01%",
		kind: 1,
		router: UNI_ROUTER,
		quoter: UNI_QUOTER,
		fee: 100
	},
	{
		id: "uni-500",
		label: "Uniswap v3 0.05%",
		kind: 1,
		router: UNI_ROUTER,
		quoter: UNI_QUOTER,
		fee: 500
	},
	{
		id: "uni-3000",
		label: "Uniswap v3 0.30%",
		kind: 1,
		router: UNI_ROUTER,
		quoter: UNI_QUOTER,
		fee: 3e3
	},
	{
		id: "cake-100",
		label: "Pancake v3 0.01%",
		kind: 4,
		router: CAKE_ROUTER,
		quoter: CAKE_QUOTER,
		fee: 100
	},
	{
		id: "cake-500",
		label: "Pancake v3 0.05%",
		kind: 4,
		router: CAKE_ROUTER,
		quoter: CAKE_QUOTER,
		fee: 500
	},
	{
		id: "slip-1",
		label: "Slipstream t1",
		kind: 5,
		router: SLIP_ROUTER,
		quoter: SLIP_QUOTER,
		tickSpacing: 1
	},
	{
		id: "slip-100",
		label: "Slipstream t100",
		kind: 5,
		router: SLIP_ROUTER,
		quoter: SLIP_QUOTER,
		tickSpacing: 100
	},
	{
		id: "slip-200",
		label: "Slipstream t200",
		kind: 5,
		router: SLIP_ROUTER,
		quoter: SLIP_QUOTER,
		tickSpacing: 200
	},
	{
		id: "aero-vol",
		label: "Aerodrome volatile",
		kind: 3,
		router: AERO_ROUTER,
		stable: false,
		factory: AERO_FACTORY
	},
	{
		id: "univ2",
		label: "Uniswap v2",
		kind: 2,
		router: UNI_V2_ROUTER
	},
	{
		id: "baseswap",
		label: "BaseSwap",
		kind: 2,
		router: BASESWAP_ROUTER
	},
	{
		id: "sushi",
		label: "Sushi v2",
		kind: 2,
		router: SUSHI_ROUTER
	}
];
var v3QuoteAbi = [{
	type: "function",
	name: "quoteExactInputSingle",
	stateMutability: "nonpayable",
	inputs: [{
		name: "params",
		type: "tuple",
		components: [
			{
				name: "tokenIn",
				type: "address"
			},
			{
				name: "tokenOut",
				type: "address"
			},
			{
				name: "amountIn",
				type: "uint256"
			},
			{
				name: "fee",
				type: "uint24"
			},
			{
				name: "sqrtPriceLimitX96",
				type: "uint160"
			}
		]
	}],
	outputs: [
		{
			name: "amountOut",
			type: "uint256"
		},
		{
			name: "sqrtPriceX96After",
			type: "uint160"
		},
		{
			name: "initializedTicksCrossed",
			type: "uint32"
		},
		{
			name: "gasEstimate",
			type: "uint256"
		}
	]
}];
var slipQuoteAbi = [{
	type: "function",
	name: "quoteExactInputSingle",
	stateMutability: "nonpayable",
	inputs: [{
		name: "params",
		type: "tuple",
		components: [
			{
				name: "tokenIn",
				type: "address"
			},
			{
				name: "tokenOut",
				type: "address"
			},
			{
				name: "amountIn",
				type: "uint256"
			},
			{
				name: "tickSpacing",
				type: "int24"
			},
			{
				name: "sqrtPriceLimitX96",
				type: "uint160"
			}
		]
	}],
	outputs: [
		{
			name: "amountOut",
			type: "uint256"
		},
		{
			name: "sqrtPriceX96After",
			type: "uint160"
		},
		{
			name: "initializedTicksCrossed",
			type: "uint32"
		},
		{
			name: "gasEstimate",
			type: "uint256"
		}
	]
}];
var v2QuoteAbi = [{
	type: "function",
	name: "getAmountsOut",
	stateMutability: "view",
	inputs: [{
		name: "amountIn",
		type: "uint256"
	}, {
		name: "path",
		type: "address[]"
	}],
	outputs: [{
		name: "amounts",
		type: "uint256[]"
	}]
}];
var aeroQuoteAbi = [{
	type: "function",
	name: "getAmountsOut",
	stateMutability: "view",
	inputs: [{
		name: "amountIn",
		type: "uint256"
	}, {
		name: "routes",
		type: "tuple[]",
		components: [
			{
				name: "from",
				type: "address"
			},
			{
				name: "to",
				type: "address"
			},
			{
				name: "stable",
				type: "bool"
			},
			{
				name: "factory",
				type: "address"
			}
		]
	}],
	outputs: [{
		name: "amounts",
		type: "uint256[]"
	}]
}];
var erc20Abi = [{
	type: "function",
	name: "balanceOf",
	stateMutability: "view",
	inputs: [{
		name: "account",
		type: "address"
	}],
	outputs: [{ type: "uint256" }]
}];
function makeClient(url) {
	return createPublicClient({
		chain: base,
		transport: http(url, {
			timeout: 12e3,
			retryCount: 1
		})
	});
}
function errText(error) {
	if (error && typeof error === "object") {
		const row = error;
		const msg = row.shortMessage || row.message || "chain call failed";
		if (msg.includes("<!DOCTYPE") || msg.length > 240) return "RPC request failed";
		return msg;
	}
	return "chain call failed";
}
async function pickClient() {
	let last;
	for (const url of RPCS) {
		const client = makeClient(url);
		try {
			await client.getBlockNumber();
			return {
				client,
				url
			};
		} catch (error) {
			last = error;
		}
	}
	throw new Error(errText(last));
}
function amountOf(result) {
	if (typeof result === "bigint") return result;
	if (Array.isArray(result)) return amountOf(result[0]);
	if (result && typeof result === "object" && "amountOut" in result) return amountOf(result.amountOut);
	throw new Error("empty quote");
}
async function quoteVenue(client, venue, tokenIn, tokenOut, amountIn) {
	try {
		if (venue.kind === 1 || venue.kind === 4) {
			const out = amountOf((await client.simulateContract({
				address: venue.quoter,
				abi: v3QuoteAbi,
				functionName: "quoteExactInputSingle",
				args: [{
					tokenIn,
					tokenOut,
					amountIn,
					fee: venue.fee,
					sqrtPriceLimitX96: 0n
				}]
			})).result);
			return out > 0n ? out : null;
		}
		if (venue.kind === 5) {
			const out = amountOf((await client.simulateContract({
				address: venue.quoter,
				abi: slipQuoteAbi,
				functionName: "quoteExactInputSingle",
				args: [{
					tokenIn,
					tokenOut,
					amountIn,
					tickSpacing: venue.tickSpacing,
					sqrtPriceLimitX96: 0n
				}]
			})).result);
			return out > 0n ? out : null;
		}
		if (venue.kind === 3) {
			const amounts = await client.readContract({
				address: venue.router,
				abi: aeroQuoteAbi,
				functionName: "getAmountsOut",
				args: [amountIn, [{
					from: tokenIn,
					to: tokenOut,
					stable: venue.stable ?? false,
					factory: venue.factory
				}]]
			});
			const out = amounts[amounts.length - 1] ?? 0n;
			return out > 0n ? out : null;
		}
		const amounts = await client.readContract({
			address: venue.router,
			abi: v2QuoteAbi,
			functionName: "getAmountsOut",
			args: [amountIn, [tokenIn, tokenOut]]
		});
		const out = amounts[amounts.length - 1] ?? 0n;
		return out > 0n ? out : null;
	} catch (error) {
		if (/HTTP|RPC|timeout|network|fetch|429|503|502|ECONN/i.test(errText(error))) throw error;
		return null;
	}
}
async function quoteRetry(client, venue, tokenIn, tokenOut, amountIn) {
	try {
		return await quoteVenue(client, venue, tokenIn, tokenOut, amountIn);
	} catch {
		await new Promise((resolve) => setTimeout(resolve, 200));
		try {
			return await quoteVenue(client, venue, tokenIn, tokenOut, amountIn);
		} catch {
			return null;
		}
	}
}
async function pool(items, limit, fn) {
	const out = new Array(items.length);
	let cursor = 0;
	async function worker() {
		while (cursor < items.length) {
			const index = cursor++;
			out[index] = await fn(items[index]);
		}
	}
	const workers = Math.min(limit, items.length);
	await Promise.all(Array.from({ length: workers }, () => worker()));
	return out;
}
function hop(venue, tokenIn, tokenOut) {
	return {
		kind: venue.kind,
		router: venue.router,
		tokenIn,
		tokenOut,
		fee: venue.fee ?? 0,
		tickSpacing: venue.tickSpacing ?? 0,
		stable: Boolean(venue.stable),
		factory: venue.factory ?? "0x0000000000000000000000000000000000000000"
	};
}
function sizeGrid(maxUsd) {
	const picked = [
		100,
		500,
		2500,
		1e4,
		4e4
	].filter((size) => size <= maxUsd);
	if (picked.length === 0) return [Math.max(25, Math.floor(maxUsd))];
	return picked.slice(0, 4);
}
function emptyScan(partial) {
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
		...partial
	};
}
async function attachAccount(client, wallet, executor) {
	const extra = {};
	if (wallet && isAddress(wallet)) {
		const account = wallet;
		const [eth, usdc] = await Promise.all([client.getBalance({ address: account }), client.readContract({
			address: USDC,
			abi: erc20Abi,
			functionName: "balanceOf",
			args: [account]
		})]);
		extra.walletEth = eth.toString();
		extra.walletUsdc = usdc.toString();
	}
	if (executor && isAddress(executor)) {
		const address = executor;
		const code = await client.getBytecode({ address });
		extra.executorDeployed = Boolean(code && code !== "0x");
		if (extra.executorDeployed) try {
			const owner = await client.readContract({
				address,
				abi: [{
					type: "function",
					name: "owner",
					stateMutability: "view",
					inputs: [],
					outputs: [{ type: "address" }]
				}],
				functionName: "owner"
			});
			extra.executorOwner = owner;
			extra.executorMatches = Boolean(wallet && isAddress(wallet) && owner.toLowerCase() === wallet.toLowerCase());
		} catch {
			extra.executorOwner = null;
			extra.executorMatches = false;
		}
		else {
			extra.executorOwner = null;
			extra.executorMatches = false;
		}
	}
	return extra;
}
async function runScan(maxSizeUsd, wallet, executor) {
	const started = Date.now();
	let client;
	let rpc = "";
	try {
		const picked = await pickClient();
		client = picked.client;
		rpc = picked.url.replace(/^https:\/\//, "");
	} catch (error) {
		return emptyScan({ error: errText(error) });
	}
	try {
		const block = await client.getBlockNumber();
		const gasPrice = await client.getGasPrice();
		const premium = await client.readContract({
			address: AAVE_POOL,
			abi: [{
				type: "function",
				name: "FLASHLOAN_PREMIUM_TOTAL",
				stateMutability: "view",
				inputs: [],
				outputs: [{ type: "uint128" }]
			}],
			functionName: "FLASHLOAN_PREMIUM_TOTAL"
		});
		const balancerRaw = await client.readContract({
			address: USDC,
			abi: erc20Abi,
			functionName: "balanceOf",
			args: [BALANCER_VAULT]
		});
		const [aToken] = await client.readContract({
			address: AAVE_DATA,
			abi: [{
				type: "function",
				name: "getReserveTokensAddresses",
				stateMutability: "view",
				inputs: [{ type: "address" }],
				outputs: [
					{ type: "address" },
					{ type: "address" },
					{ type: "address" }
				]
			}],
			functionName: "getReserveTokensAddresses",
			args: [USDC]
		});
		const aaveRaw = await client.readContract({
			address: USDC,
			abi: erc20Abi,
			functionName: "balanceOf",
			args: [aToken]
		});
		let l1 = 0n;
		try {
			l1 = await client.readContract({
				address: GAS_ORACLE,
				abi: [{
					type: "function",
					name: "getL1Fee",
					stateMutability: "view",
					inputs: [{ type: "bytes" }],
					outputs: [{ type: "uint256" }]
				}],
				functionName: "getL1Fee",
				args: [`0x${"ab".repeat(1400)}`]
			});
		} catch {
			l1 = 0n;
		}
		const probeUsd = Math.min(500, Math.max(50, maxSizeUsd));
		const probeIn = BigInt(probeUsd) * 1000000n;
		const sellProbe = 50000000000000000n;
		const buySpots = await pool(VENUES, 3, (venue) => quoteRetry(client, venue, USDC, WETH, probeIn));
		const sellSpots = await pool(VENUES, 3, (venue) => quoteRetry(client, venue, WETH, USDC, sellProbe));
		const priceOut = buySpots[VENUES.findIndex((venue) => venue.id === "uni-500")] ?? buySpots.find((out) => out && out > 0n) ?? null;
		const ethPrice = priceOut ? probeUsd / (Number(priceOut) / 1e18) : 0;
		const gasWei = 480000n * gasPrice + l1;
		const gasUsd = ethPrice > 0 ? Number(gasWei) / 1e18 * ethPrice : 0;
		const rankedBuy = VENUES.map((venue, index) => ({
			venue,
			out: buySpots[index]
		})).filter((row) => row.out != null).sort((a, b) => a.out > b.out ? -1 : 1).slice(0, 2);
		const rankedSell = VENUES.map((venue, index) => ({
			venue,
			out: sellSpots[index]
		})).filter((row) => row.out != null).sort((a, b) => a.out > b.out ? -1 : 1).slice(0, 2);
		const pairs = [];
		for (const buy of rankedBuy) for (const sell of rankedSell) if (buy.venue.id !== sell.venue.id) pairs.push({
			buy: buy.venue,
			sell: sell.venue
		});
		const sizes = sizeGrid(maxSizeUsd);
		const jobs = [];
		for (const pair of pairs) for (const size of sizes) jobs.push({
			...pair,
			size
		});
		const balCap = balancerRaw * 95n / 100n;
		const aaveCap = aaveRaw * 90n / 100n;
		const premiumBps = BigInt(premium);
		const opportunities = (await pool(jobs, 3, async (job) => {
			const amount = BigInt(job.size) * 1000000n;
			let flashSource;
			let flashFee;
			if (amount <= balCap && balCap > 0n) {
				flashSource = "balancer";
				flashFee = 0n;
			} else if (amount <= aaveCap && aaveCap > 0n) {
				flashSource = "aave";
				flashFee = amount * premiumBps / 10000n;
			} else return null;
			const wethOut = await quoteRetry(client, job.buy, USDC, WETH, amount);
			if (!wethOut) return null;
			const usdcBack = await quoteRetry(client, job.sell, WETH, USDC, wethOut);
			if (!usdcBack) return null;
			const netToken = usdcBack - amount - flashFee;
			const netUsd = Number(netToken) / 1e6 - gasUsd;
			return {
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
				hops: [hop(job.buy, USDC, WETH), hop(job.sell, WETH, USDC)]
			};
		})).filter((row) => row != null && row.netUsd > -25).sort((a, b) => b.netUsd - a.netUsd).slice(0, 6);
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
			...account
		};
	} catch (error) {
		return emptyScan({
			error: errText(error),
			rpc,
			latencyMs: Date.now() - started
		});
	}
}
function asAddress(value, label) {
	if (!isAddress(value)) throw new Error(`${label} is not an address`);
	return value;
}
function asHex(value, label) {
	if (!/^0x[0-9a-fA-F]*$/.test(value) || value.length % 2 !== 0) throw new Error(`${label} is not hex`);
	if (value.length > 6e4) throw new Error(`${label} is too large`);
	return value;
}
async function runPrepare(from, to, data) {
	try {
		const account = asAddress(from, "from");
		const calldata = asHex(data, "data");
		const dest = to ? asAddress(to, "to") : void 0;
		const { client } = await pickClient();
		const nonce = await client.getTransactionCount({
			address: account,
			blockTag: "pending"
		});
		const gasPrice = await client.getGasPrice();
		const maxPriorityFeePerGas = gasPrice / 8n > 1000000n ? gasPrice / 8n : 1000000n;
		const maxFeePerGas = gasPrice * 2n + maxPriorityFeePerGas;
		const gas = await client.estimateGas({
			account,
			to: dest,
			data: calldata
		}) * 13n / 10n;
		return {
			ok: true,
			nonce: nonce.toString(),
			gas: gas.toString(),
			maxFeePerGas: maxFeePerGas.toString(),
			maxPriorityFeePerGas: maxPriorityFeePerGas.toString()
		};
	} catch (error) {
		return {
			ok: false,
			error: errText(error)
		};
	}
}
async function runBroadcast(raw) {
	const serialized = asHex(raw, "raw transaction");
	const { client } = await pickClient();
	return { hash: await client.sendRawTransaction({ serializedTransaction: serialized }) };
}
async function runReceipt(hash) {
	const txHash = asHex(hash, "hash");
	if (txHash.length !== 66) throw new Error("bad transaction hash");
	const { client } = await pickClient();
	try {
		const receipt = await client.getTransactionReceipt({ hash: txHash });
		return {
			found: true,
			status: receipt.status === "success" ? "success" : "reverted",
			contractAddress: receipt.contractAddress ?? null,
			gasUsed: receipt.gasUsed.toString()
		};
	} catch {
		return { found: false };
	}
}
function num(value, fallback, min, max) {
	const next = typeof value === "number" ? value : Number(value);
	if (!Number.isFinite(next)) return fallback;
	return Math.min(max, Math.max(min, Math.floor(next)));
}
function optAddress(value) {
	if (typeof value !== "string") return void 0;
	const trimmed = value.trim();
	return trimmed.length > 0 ? trimmed : void 0;
}
var scanMarkets_createServerFn_handler = createServerRpc({
	id: "8404e1800907fc78a67c7e64b1eac224caea6f3df76516fcc893cbe4ca919875",
	name: "scanMarkets",
	filename: "src/lib/arb/api.ts"
}, (opts) => scanMarkets.__executeServer(opts));
var scanMarkets = createServerFn({ method: "POST" }).validator((input) => {
	const row = input ?? {};
	return {
		maxSizeUsd: num(row.maxSizeUsd, 5e3, 25, 1e5),
		wallet: optAddress(row.wallet),
		executor: optAddress(row.executor)
	};
}).handler(scanMarkets_createServerFn_handler, async ({ data }) => {
	return runScan(data.maxSizeUsd, data.wallet, data.executor);
});
var prepareTx_createServerFn_handler = createServerRpc({
	id: "23c1a119a0219447bec8f38062a0ee0e261d2ad27dbb15487b1efdaedd197113",
	name: "prepareTx",
	filename: "src/lib/arb/api.ts"
}, (opts) => prepareTx.__executeServer(opts));
var prepareTx = createServerFn({ method: "POST" }).validator((input) => {
	const row = input;
	if (typeof row?.from !== "string" || typeof row?.data !== "string") throw new Error("missing transaction fields");
	if (row.to != null && typeof row.to !== "string") throw new Error("bad destination");
	return {
		from: row.from,
		to: row.to ?? null,
		data: row.data
	};
}).handler(prepareTx_createServerFn_handler, async ({ data }) => {
	return runPrepare(data.from, data.to, data.data);
});
var broadcastTx_createServerFn_handler = createServerRpc({
	id: "a680b28aab4f0d8a746ffc1b58b34996249077b147dfb770c128eff3e785e073",
	name: "broadcastTx",
	filename: "src/lib/arb/api.ts"
}, (opts) => broadcastTx.__executeServer(opts));
var broadcastTx = createServerFn({ method: "POST" }).validator((input) => {
	const row = input;
	if (typeof row?.raw !== "string") throw new Error("missing raw transaction");
	return { raw: row.raw };
}).handler(broadcastTx_createServerFn_handler, async ({ data }) => {
	return runBroadcast(data.raw);
});
var txReceipt_createServerFn_handler = createServerRpc({
	id: "8491773db7a45164f6b9ef23fc0d7fc711a8d174f801ce48ba4b40f1df0aab64",
	name: "txReceipt",
	filename: "src/lib/arb/api.ts"
}, (opts) => txReceipt.__executeServer(opts));
var txReceipt = createServerFn({ method: "POST" }).validator((input) => {
	const row = input;
	if (typeof row?.hash !== "string") throw new Error("missing hash");
	return { hash: row.hash };
}).handler(txReceipt_createServerFn_handler, async ({ data }) => {
	return runReceipt(data.hash);
});
export { broadcastTx_createServerFn_handler, prepareTx_createServerFn_handler, scanMarkets_createServerFn_handler, txReceipt_createServerFn_handler };
