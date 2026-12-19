import { i as __toESM } from "../_runtime.mjs";
import { d as require_jsx_runtime, f as require_react } from "../_libs/@tanstack/react-router+[...].mjs";
import { l as getAddress, n as generatePrivateKey, o as encodeDeployData, s as encodeFunctionData, t as privateKeyToAccount } from "../_libs/viem.mjs";
import { a as Send, c as KeyRound, i as Shield, l as ExternalLink, n as TriangleAlert, o as RefreshCw, r as Square, s as Radio, t as Wallet, u as Activity } from "../_libs/lucide-react.mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
import { a as BALANCER_VAULT, l as CHAIN_ID, n as AAVE_POOL, u as EXPLORER, v as USDC, y as WETH } from "./constants-E41yau64.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-Bvi_tc3K.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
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
var scanMarkets = createServerFn({ method: "POST" }).validator((input) => {
	const row = input ?? {};
	return {
		maxSizeUsd: num(row.maxSizeUsd, 5e3, 25, 1e5),
		wallet: optAddress(row.wallet),
		executor: optAddress(row.executor)
	};
}).handler(createSsrRpc("8404e1800907fc78a67c7e64b1eac224caea6f3df76516fcc893cbe4ca919875"));
var prepareTx = createServerFn({ method: "POST" }).validator((input) => {
	const row = input;
	if (typeof row?.from !== "string" || typeof row?.data !== "string") throw new Error("missing transaction fields");
	if (row.to != null && typeof row.to !== "string") throw new Error("bad destination");
	return {
		from: row.from,
		to: row.to ?? null,
		data: row.data
	};
}).handler(createSsrRpc("23c1a119a0219447bec8f38062a0ee0e261d2ad27dbb15487b1efdaedd197113"));
var broadcastTx = createServerFn({ method: "POST" }).validator((input) => {
	const row = input;
	if (typeof row?.raw !== "string") throw new Error("missing raw transaction");
	return { raw: row.raw };
}).handler(createSsrRpc("a680b28aab4f0d8a746ffc1b58b34996249077b147dfb770c128eff3e785e073"));
var txReceipt = createServerFn({ method: "POST" }).validator((input) => {
	const row = input;
	if (typeof row?.hash !== "string") throw new Error("missing hash");
	return { hash: row.hash };
}).handler(createSsrRpc("8491773db7a45164f6b9ef23fc0d7fc711a8d174f801ce48ba4b40f1df0aab64"));
var hopComponents = [
	{
		name: "kind",
		type: "uint8"
	},
	{
		name: "router",
		type: "address"
	},
	{
		name: "tokenIn",
		type: "address"
	},
	{
		name: "tokenOut",
		type: "address"
	},
	{
		name: "fee",
		type: "uint24"
	},
	{
		name: "tickSpacing",
		type: "int24"
	},
	{
		name: "stable",
		type: "bool"
	},
	{
		name: "factory",
		type: "address"
	}
];
var flashArbAbi = [
	{
		type: "constructor",
		stateMutability: "nonpayable",
		inputs: [{
			name: "_aavePool",
			type: "address"
		}, {
			name: "_balancerVault",
			type: "address"
		}]
	},
	{
		type: "function",
		name: "owner",
		stateMutability: "view",
		inputs: [],
		outputs: [{ type: "address" }]
	},
	{
		type: "function",
		name: "fireBalancer",
		stateMutability: "nonpayable",
		inputs: [
			{
				name: "asset",
				type: "address"
			},
			{
				name: "amount",
				type: "uint256"
			},
			{
				name: "minProfit",
				type: "uint256"
			},
			{
				name: "hops",
				type: "tuple[]",
				components: hopComponents
			}
		],
		outputs: []
	},
	{
		type: "function",
		name: "fireAave",
		stateMutability: "nonpayable",
		inputs: [
			{
				name: "asset",
				type: "address"
			},
			{
				name: "amount",
				type: "uint256"
			},
			{
				name: "minProfit",
				type: "uint256"
			},
			{
				name: "hops",
				type: "tuple[]",
				components: hopComponents
			}
		],
		outputs: []
	},
	{
		type: "function",
		name: "rescue",
		stateMutability: "nonpayable",
		inputs: [{
			name: "token",
			type: "address"
		}],
		outputs: []
	}
];
var FLASH_ARB_BYTECODE = "0x60e060405234801561000f575f5ffd5b50604051611e58380380611e5883398101604081905261002e91610064565b336080526001600160a01b0391821660a0521660c052610095565b80516001600160a01b038116811461005f575f5ffd5b919050565b5f5f60408385031215610075575f5ffd5b61007e83610049565b915061008c60208401610049565b90509250929050565b60805160a05160c051611d466101125f395f8181608e01528181610635015281816106ee015261083d01525f818161015701528181610198015281816102bc01526103a301525f818161011d015281816102fa0152818161033c0152818161045a0152818161050e01528181610542015261087b0152611d465ff3fe608060405234801561000f575f5ffd5b5060043610610085575f3560e01c80638da5cb5b116100585780638da5cb5b1461011857806390dafd401461013f578063a03e4bc314610152578063f04f270714610179575f5ffd5b8063158274a5146100895780631b11d0ff146100cd5780631eeea8ed146100f0578063839006f214610105575b5f5ffd5b6100b07f000000000000000000000000000000000000000000000000000000000000000081565b6040516001600160a01b0390911681526020015b60405180910390f35b6100e06100db366004611108565b61018c565b60405190151581526020016100c4565b6101036100fe3660046111ab565b610331565b005b61010361011336600461123c565b61044f565b6100b07f000000000000000000000000000000000000000000000000000000000000000081565b61010361014d3660046111ab565b610537565b6100b07f000000000000000000000000000000000000000000000000000000000000000081565b6101036101873660046113c2565b6106e3565b5f336001600160a01b037f0000000000000000000000000000000000000000000000000000000000000000161415806101c757505f54600114155b806101db57506001600160a01b0384163014155b156101f95760405163f392cc7960e01b815260040160405180910390fd5b5f8061020784860186611531565b91509150610214816108ac565b5f61021f888a61167f565b6040516370a0823160e01b81523060048201529091505f906001600160a01b038c16906370a0823190602401602060405180830381865afa158015610266573d5f5f3e3d5ffd5b505050506040513d601f19601f8201168201806040525081019061028a9190611698565b9050610296848361167f565b8110156102b657604051630b4cb19960e01b815260040160405180910390fd5b6102e18b7f000000000000000000000000000000000000000000000000000000000000000084610e24565b5f6102ec83836116af565b9050801561031f5761031f8c7f000000000000000000000000000000000000000000000000000000000000000083610ff5565b5060019b9a5050505050505050505050565b336001600160a01b037f0000000000000000000000000000000000000000000000000000000000000000161461037a57604051635fc483c560e01b815260040160405180910390fd5b5f541561039a57604051633ef3337560e01b815260040160405180910390fd5b60015f819055507f00000000000000000000000000000000000000000000000000000000000000006001600160a01b03166342b0b77c3087878787876040516020016103e8939291906117b4565b6040516020818303038152906040525f6040518663ffffffff1660e01b8152600401610418959493929190611804565b5f604051808303815f87803b15801561042f575f5ffd5b505af1158015610441573d5f5f3e3d5ffd5b50505f805550505050505050565b336001600160a01b037f0000000000000000000000000000000000000000000000000000000000000000161461049857604051635fc483c560e01b815260040160405180910390fd5b6040516370a0823160e01b81523060048201525f906001600160a01b038316906370a0823190602401602060405180830381865afa1580156104dc573d5f5f3e3d5ffd5b505050506040513d601f19601f820116820180604052508101906105009190611698565b9050801561053357610533827f000000000000000000000000000000000000000000000000000000000000000083610ff5565b5050565b336001600160a01b037f0000000000000000000000000000000000000000000000000000000000000000161461058057604051635fc483c560e01b815260040160405180910390fd5b5f54156105a057604051633ef3337560e01b815260040160405180910390fd5b60015f8181556040805183815280820190915290916020808301908036833701905050905085815f815181106105d8576105d861184c565b6001600160a01b0392909216602092830291909101909101526040805160018082528183019092525f9181602001602082028036833701905050905085815f815181106106275761062761184c565b6020026020010181815250507f00000000000000000000000000000000000000000000000000000000000000006001600160a01b0316635c38449e3084848b8a8a8a60405160200161067c9493929190611860565b6040516020818303038152906040526040518563ffffffff1660e01b81526004016106aa94939291906118ca565b5f604051808303815f87803b1580156106c1575f5ffd5b505af11580156106d3573d5f5f3e3d5ffd5b50505f8055505050505050505050565b336001600160a01b037f00000000000000000000000000000000000000000000000000000000000000001614158061071d57505f54600114155b1561073b5760405163f392cc7960e01b815260040160405180910390fd5b5f5f5f83806020019051810190610752919061196e565b925092509250610761816108ac565b5f855f815181106107745761077461184c565b6020026020010151875f8151811061078e5761078e61184c565b60200260200101516107a0919061167f565b6040516370a0823160e01b81523060048201529091505f906001600160a01b038616906370a0823190602401602060405180830381865afa1580156107e7573d5f5f3e3d5ffd5b505050506040513d601f19601f8201168201806040525081019061080b9190611698565b9050610817848361167f565b81101561083757604051630b4cb19960e01b815260040160405180910390fd5b610862857f000000000000000000000000000000000000000000000000000000000000000084610ff5565b5f61086d83836116af565b905080156108a0576108a0867f000000000000000000000000000000000000000000000000000000000000000083610ff5565b50505050505050505050565b805115806108bb575060038151115b156108d9576040516364325c9160e01b815260040160405180910390fd5b5f5b8151811015610533575f8282815181106108f7576108f761184c565b602090810291909101015160408082015190516370a0823160e01b81523060048201529192505f916001600160a01b03909116906370a0823190602401602060405180830381865afa15801561094f573d5f5f3e3d5ffd5b505050506040513d601f19601f820116820180604052508101906109739190611698565b9050805f03610995576040516364325c9160e01b815260040160405180910390fd5b6109a88260400151836020015183610e24565b815160ff16600103610aa9576020808301516040805160e081018252818601516001600160a01b039081168252606080880151821695830195865260808089015162ffffff908116858701908152309386019384529185018981525f60a0870181815260c0880191825297516304e45aaf60e01b81529651861660048801529851851660248701529151166044850152905182166064840152516084830152915160a48201529251811660c484015216906304e45aaf9060e4015b6020604051808303815f875af1158015610a7f573d5f5f3e3d5ffd5b505050506040513d601f19601f82011682018060405250810190610aa39190611698565b50610e1a565b815160ff16600203610bb6576040805160028082526060820183525f926020830190803683370190505090508260400151815f81518110610aec57610aec61184c565b60200260200101906001600160a01b031690816001600160a01b031681525050826060015181600181518110610b2457610b2461184c565b6001600160a01b039283166020918202929092018101919091528401516040516338ed173960e01b81529116906338ed173990610b6d9085905f90869030904290600401611aba565b5f604051808303815f875af1158015610b88573d5f5f3e3d5ffd5b505050506040513d5f823e601f3d908101601f19168201604052610baf9190810190611af5565b5050610e1a565b815160ff16600303610caf576040805160018082528183019092525f91816020015b604080516080810182525f8082526020808301829052928201819052606082015282525f19909201910181610bd8579050509050604051806080016040528084604001516001600160a01b0316815260200184606001516001600160a01b031681526020018460c00151151581526020018460e001516001600160a01b0316815250815f81518110610c6c57610c6c61184c565b602002602001018190525082602001516001600160a01b031663cac88ea9835f8430426040518663ffffffff1660e01b8152600401610b6d959493929190611b7b565b815160ff16600403610d595781602001516001600160a01b031663414bf38960405180610100016040528085604001516001600160a01b0316815260200185606001516001600160a01b03168152602001856080015162ffffff168152602001306001600160a01b031681526020014281526020018481526020015f81526020015f6001600160a01b03168152506040518263ffffffff1660e01b8152600401610a639190611c21565b815160ff16600503610e015781602001516001600160a01b031663a026383e60405180610100016040528085604001516001600160a01b0316815260200185606001516001600160a01b031681526020018560a0015160020b8152602001306001600160a01b031681526020014281526020018481526020015f81526020015f6001600160a01b03168152506040518263ffffffff1660e01b8152600401610a639190611c9f565b6040516364325c9160e01b815260040160405180910390fd5b50506001016108db565b604080516001600160a01b0384811660248301525f604480840182905284518085039091018152606490930184526020830180516001600160e01b031663095ea7b360e01b1790529251839291871691610e7d91611cdf565b5f604051808303815f865af19150503d805f8114610eb6576040519150601f19603f3d011682016040523d82523d5f602084013e610ebb565b606091505b5091509150811580610ee95750805115801590610ee9575080806020019051810190610ee79190611cf5565b155b15610f0757604051633e3f8f7360e01b815260040160405180910390fd5b604080516001600160a01b038681166024830152604480830187905283518084039091018152606490920183526020820180516001600160e01b031663095ea7b360e01b17905291515f92839290891691610f629190611cdf565b5f604051808303815f865af19150503d805f8114610f9b576040519150601f19603f3d011682016040523d82523d5f602084013e610fa0565b606091505b5091509150811580610fce5750805115801590610fce575080806020019051810190610fcc9190611cf5565b155b15610fec57604051633e3f8f7360e01b815260040160405180910390fd5b50505050505050565b604080516001600160a01b038481166024830152604480830185905283518084039091018152606490920183526020820180516001600160e01b031663a9059cbb60e01b17905291515f928392908716916110509190611cdf565b5f604051808303815f865af19150503d805f8114611089576040519150601f19603f3d011682016040523d82523d5f602084013e61108e565b606091505b50915091508115806110bc57508051158015906110bc5750808060200190518101906110ba9190611cf5565b155b156110da57604051630b4cb19960e01b815260040160405180910390fd5b5050505050565b6001600160a01b03811681146110f5575f5ffd5b50565b8035611103816110e1565b919050565b5f5f5f5f5f5f60a0878903121561111d575f5ffd5b8635611128816110e1565b955060208701359450604087013593506060870135611146816110e1565b925060808701356001600160401b03811115611160575f5ffd5b8701601f81018913611170575f5ffd5b80356001600160401b03811115611185575f5ffd5b896020828401011115611196575f5ffd5b60208201935080925050509295509295509295565b5f5f5f5f5f608086880312156111bf575f5ffd5b85356111ca816110e1565b9450602086013593506040860135925060608601356001600160401b038111156111f2575f5ffd5b8601601f81018813611202575f5ffd5b80356001600160401b03811115611217575f5ffd5b8860208260081b840101111561122b575f5ffd5b959894975092955050506020019190565b5f6020828403121561124c575f5ffd5b8135611257816110e1565b9392505050565b634e487b7160e01b5f52604160045260245ffd5b60405161010081016001600160401b03811182821017156112955761129561125e565b60405290565b604051601f8201601f191681016001600160401b03811182821017156112c3576112c361125e565b604052919050565b5f6001600160401b038211156112e3576112e361125e565b5060051b60200190565b5f82601f8301126112fc575f5ffd5b813561130f61130a826112cb565b61129b565b8082825260208201915060208360051b860101925085831115611330575f5ffd5b602085015b8381101561134d578035835260209283019201611335565b5095945050505050565b5f82601f830112611366575f5ffd5b81356001600160401b0381111561137f5761137f61125e565b611392601f8201601f191660200161129b565b8181528460208386010111156113a6575f5ffd5b816020850160208301375f918101602001919091529392505050565b5f5f5f5f608085870312156113d5575f5ffd5b84356001600160401b038111156113ea575f5ffd5b8501601f810187136113fa575f5ffd5b803561140861130a826112cb565b8082825260208201915060208360051b850101925089831115611429575f5ffd5b6020840193505b82841015611454578335611443816110e1565b825260209384019390910190611430565b965050505060208501356001600160401b03811115611471575f5ffd5b61147d878288016112ed565b93505060408501356001600160401b03811115611498575f5ffd5b6114a4878288016112ed565b92505060608501356001600160401b038111156114bf575f5ffd5b6114cb87828801611357565b91505092959194509250565b60ff811681146110f5575f5ffd5b62ffffff811681146110f5575f5ffd5b8035611103816114e5565b8060020b81146110f5575f5ffd5b803561110381611500565b80151581146110f5575f5ffd5b803561110381611519565b5f5f60408385031215611542575f5ffd5b8235915060208301356001600160401b0381111561155e575f5ffd5b8301601f8101851361156e575f5ffd5b803561157c61130a826112cb565b8082825260208201915060208360081b85010192508783111561159d575f5ffd5b6020840193505b8284101561165d5761010084890312156115bc575f5ffd5b6115c4611272565b84356115cf816114d7565b81526115dd602086016110f8565b60208201526115ee604086016110f8565b60408201526115ff606086016110f8565b6060820152611610608086016114f5565b608082015261162160a0860161150e565b60a082015261163260c08601611526565b60c082015261164360e086016110f8565b60e0820152825261010093909301926020909101906115a4565b809450505050509250929050565b634e487b7160e01b5f52601160045260245ffd5b808201808211156116925761169261166b565b92915050565b5f602082840312156116a8575f5ffd5b5051919050565b818103818111156116925761169261166b565b8183526020830192505f815f5b848110156117aa5781356116e2816114d7565b60ff16865260208201356116f5816110e1565b6001600160a01b0316602087015261170f604083016110f8565b6001600160a01b03166040870152611729606083016110f8565b6001600160a01b03166060870152611743608083016114f5565b62ffffff16608087015261175960a0830161150e565b61176860a088018260020b9052565b5061177560c08301611526565b151560c087015261178860e083016110f8565b6001600160a01b031660e08701526101009586019591909101906001016116cf565b5093949350505050565b838152604060208201525f6117cd6040830184866116c2565b95945050505050565b5f81518084528060208401602086015e5f602082860101526020601f19601f83011685010191505092915050565b6001600160a01b038681168252851660208201526040810184905260a0606082018190525f90611836908301856117d6565b905061ffff831660808301529695505050505050565b634e487b7160e01b5f52603260045260245ffd5b60018060a01b0385168152836020820152606060408201525f6118876060830184866116c2565b9695505050505050565b5f8151808452602084019350602083015f5b828110156117aa5781516001600160a01b03168652602095860195909101906001016118a3565b6001600160a01b03851681526080602082018190525f906118ed90830186611891565b8281036040840152845180825260208087019201905f5b81811015611922578351835260209384019390920191600101611904565b5050838103606085015261193681866117d6565b98975050505050505050565b8051611103816110e1565b8051611103816114e5565b805161110381611500565b805161110381611519565b5f5f5f60608486031215611980575f5ffd5b835161198b816110e1565b6020850151604086015191945092506001600160401b038111156119ad575f5ffd5b8401601f810186136119bd575f5ffd5b80516119cb61130a826112cb565b8082825260208201915060208360081b8501019250888311156119ec575f5ffd5b6020840193505b82841015611aac57610100848a031215611a0b575f5ffd5b611a13611272565b8451611a1e816114d7565b8152611a2c60208601611942565b6020820152611a3d60408601611942565b6040820152611a4e60608601611942565b6060820152611a5f6080860161194d565b6080820152611a7060a08601611958565b60a0820152611a8160c08601611963565b60c0820152611a9260e08601611942565b60e0820152825261010093909301926020909101906119f3565b809450505050509250925092565b85815284602082015260a060408201525f611ad860a0830186611891565b6001600160a01b0394909416606083015250608001529392505050565b5f60208284031215611b05575f5ffd5b81516001600160401b03811115611b1a575f5ffd5b8201601f81018413611b2a575f5ffd5b8051611b3861130a826112cb565b8082825260208201915060208360051b850101925086831115611b59575f5ffd5b6020840193505b82841015611887578351825260209384019390910190611b60565b5f60a0820187835286602084015260a0604084015280865180835260c0850191506020880192505f5b81811015611bf757835180516001600160a01b0390811685526020808301518216818701526040808401511515908701526060928301519091169185019190915290930192608090920191600101611ba4565b50506001600160a01b03861660608501529150611c119050565b8260808301529695505050505050565b81516001600160a01b03908116825260208084015182169083015260408084015162ffffff1690830152606080840151918216908301526101008201905b506080830151608083015260a083015160a083015260c083015160c083015260e0830151611c9860e08401826001600160a01b03169052565b5092915050565b81516001600160a01b03908116825260208084015182169083015260408084015160020b9083015260608084015191821690830152610100820190611c5f565b5f82518060208501845e5f920191825250919050565b5f60208284031215611d05575f5ffd5b81516112578161151956fea26469706673582212201be567a85b3e956de9d947836f653d4f580f5f8e479cd1888943939bf3dc0a9964736f6c634300081c0033";
function accountFromKey(raw) {
	const trimmed = raw.trim();
	const hex = trimmed.startsWith("0x") ? trimmed : `0x${trimmed}`;
	if (!/^0x[0-9a-fA-F]{64}$/.test(hex)) throw new Error("Private key must be 64 hex characters");
	return privateKeyToAccount(hex);
}
function deployCalldata() {
	return encodeDeployData({
		abi: flashArbAbi,
		bytecode: FLASH_ARB_BYTECODE,
		args: [AAVE_POOL, BALANCER_VAULT]
	});
}
function asHop(hop) {
	return {
		kind: hop.kind,
		router: getAddress(hop.router),
		tokenIn: getAddress(hop.tokenIn),
		tokenOut: getAddress(hop.tokenOut),
		fee: hop.fee,
		tickSpacing: hop.tickSpacing,
		stable: hop.stable,
		factory: getAddress(hop.factory)
	};
}
function fireCalldata(source, amount, minProfit, hops) {
	return encodeFunctionData({
		abi: flashArbAbi,
		functionName: source === "balancer" ? "fireBalancer" : "fireAave",
		args: [
			USDC,
			amount,
			minProfit,
			hops.map(asHop)
		]
	});
}
function rescueCalldata(token) {
	return encodeFunctionData({
		abi: flashArbAbi,
		functionName: "rescue",
		args: [token]
	});
}
async function signTx(account, fields) {
	return account.signTransaction({
		chainId: CHAIN_ID,
		type: "eip1559",
		data: fields.data,
		nonce: Number(fields.nonce),
		gas: fields.gas,
		maxFeePerGas: fields.maxFeePerGas,
		maxPriorityFeePerGas: fields.maxPriorityFeePerGas,
		value: 0n,
		...fields.to ? { to: fields.to } : {}
	});
}
var STORE = {
	executor: "flashline.executor",
	min: "flashline.min",
	max: "flashline.max",
	interval: "flashline.interval"
};
function money(value, digits = 2) {
	if (!Number.isFinite(value)) return "—";
	const abs = Math.abs(value).toLocaleString("en-US", {
		minimumFractionDigits: digits,
		maximumFractionDigits: digits
	});
	return `${value < 0 ? "−" : ""}$${abs}`;
}
function ethOf(wei) {
	if (!wei) return "—";
	const value = Number(wei) / 1e18;
	if (value === 0) return "0";
	if (value < 1e-4) return value.toExponential(2);
	return value.toLocaleString("en-US", { maximumFractionDigits: 5 });
}
function usdcOf(raw) {
	if (!raw) return "—";
	return (Number(raw) / 1e6).toLocaleString("en-US", { maximumFractionDigits: 2 });
}
function short(value) {
	if (value.length < 12) return value;
	return `${value.slice(0, 6)}…${value.slice(-4)}`;
}
function wethOf(raw) {
	return (Number(raw) / 1e18).toLocaleString("en-US", { maximumFractionDigits: 5 });
}
function floorFor(opp, minProfit) {
	const floorUsd = Math.max(minProfit, opp.gasUsd * 2);
	return BigInt(Math.ceil(floorUsd * 1e6));
}
function clears(opp, minProfit) {
	try {
		return BigInt(opp.netToken) > floorFor(opp, minProfit);
	} catch {
		return false;
	}
}
function clock(t) {
	return new Date(t).toLocaleTimeString("en-US", { hour12: false });
}
function Stat({ label, value, tone = "flat" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-lg border border-border bg-surface px-3 py-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: `mt-1 font-mono text-sm font-semibold ${tone === "up" ? "text-primary" : tone === "down" ? "text-danger" : "text-fg"}`,
			children: value
		})]
	});
}
function Home() {
	const [scan, setScan] = (0, import_react.useState)(null);
	const [scanError, setScanError] = (0, import_react.useState)(null);
	const [account, setAccount] = (0, import_react.useState)(null);
	const [keyDraft, setKeyDraft] = (0, import_react.useState)("");
	const [revealed, setRevealed] = (0, import_react.useState)(null);
	const [executor, setExecutor] = (0, import_react.useState)("");
	const [minProfit, setMinProfit] = (0, import_react.useState)("0.50");
	const [maxSize, setMaxSize] = (0, import_react.useState)("5000");
	const [intervalSec, setIntervalSec] = (0, import_react.useState)(8);
	const [armed, setArmed] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [logs, setLogs] = (0, import_react.useState)([]);
	const accountRef = (0, import_react.useRef)(account);
	const executorRef = (0, import_react.useRef)(executor);
	const minRef = (0, import_react.useRef)(.5);
	const maxRef = (0, import_react.useRef)(5e3);
	const armedRef = (0, import_react.useRef)(false);
	const busyRef = (0, import_react.useRef)(false);
	const scanLock = (0, import_react.useRef)(false);
	const intervalRef = (0, import_react.useRef)(8e3);
	const logId = (0, import_react.useRef)(1);
	const cool = (0, import_react.useRef)(/* @__PURE__ */ new Map());
	accountRef.current = account;
	executorRef.current = executor;
	armedRef.current = armed;
	busyRef.current = busy;
	intervalRef.current = intervalSec * 1e3;
	minRef.current = Number(minProfit) || 0;
	maxRef.current = Math.min(1e5, Math.max(25, Math.floor(Number(maxSize) || 5e3)));
	function push(text, hash) {
		const id = logId.current++;
		setLogs((rows) => [{
			id,
			t: Date.now(),
			text,
			hash
		}, ...rows].slice(0, 40));
	}
	(0, import_react.useEffect)(() => {
		try {
			const savedExecutor = localStorage.getItem(STORE.executor);
			const savedMin = localStorage.getItem(STORE.min);
			const savedMax = localStorage.getItem(STORE.max);
			const savedInterval = localStorage.getItem(STORE.interval);
			if (savedExecutor) {
				executorRef.current = savedExecutor;
				setExecutor(savedExecutor);
			}
			if (savedMin) {
				minRef.current = Number(savedMin) || 0;
				setMinProfit(savedMin);
			}
			if (savedMax) {
				maxRef.current = Math.min(1e5, Math.max(25, Math.floor(Number(savedMax) || 5e3)));
				setMaxSize(savedMax);
			}
			if (savedInterval) setIntervalSec(Number(savedInterval) || 8);
		} catch {}
	}, []);
	(0, import_react.useEffect)(() => {
		let dead = false;
		let timer;
		const tick = async () => {
			if (dead) return;
			if (!scanLock.current) {
				scanLock.current = true;
				try {
					const wallet = accountRef.current?.address;
					const exec = executorRef.current.trim();
					const result = await scanMarkets({ data: {
						maxSizeUsd: maxRef.current,
						wallet,
						executor: exec || void 0
					} });
					if (dead) return;
					setScan(result);
					setScanError(result.ok ? null : result.error || "Scan failed");
					if (result.ok && armedRef.current && !busyRef.current) {
						const best = result.opportunities.find((row) => clears(row, minRef.current) && (cool.current.get(`${row.buyId}:${row.sellId}`) ?? 0) < Date.now());
						if (best) runTrade(best);
					}
				} catch (error) {
					if (!dead) setScanError(error instanceof Error ? error.message : "Scan failed");
				} finally {
					scanLock.current = false;
				}
			}
			if (!dead) timer = setTimeout(tick, intervalRef.current);
		};
		tick();
		return () => {
			dead = true;
			if (timer) clearTimeout(timer);
		};
	}, [intervalSec]);
	async function waitReceipt(hash) {
		for (let i = 0; i < 12; i += 1) {
			const receipt = await txReceipt({ data: { hash } });
			if (receipt.found) return receipt;
			await new Promise((resolve) => setTimeout(resolve, 2e3));
		}
		return { found: false };
	}
	async function send(to, data, label) {
		const signer = accountRef.current;
		if (!signer) throw new Error("Unlock a hot wallet first");
		const prep = await prepareTx({ data: {
			from: signer.address,
			to: to ?? null,
			data
		} });
		if (!prep.ok) throw new Error(prep.error);
		const sent = await broadcastTx({ data: { raw: await signTx(signer, {
			to,
			data,
			nonce: BigInt(prep.nonce),
			gas: BigInt(prep.gas),
			maxFeePerGas: BigInt(prep.maxFeePerGas),
			maxPriorityFeePerGas: BigInt(prep.maxPriorityFeePerGas)
		}) } });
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
	async function runTrade(seed) {
		if (busyRef.current) return;
		const signer = accountRef.current;
		const exec = executorRef.current.trim();
		if (!signer || !exec) {
			push("Need an unlocked wallet and a deployed executor.");
			return;
		}
		busyRef.current = true;
		setBusy(true);
		try {
			push(`Requoting ${seed.buy} → ${seed.sell}…`);
			const fresh = await scanMarkets({ data: {
				maxSizeUsd: maxRef.current,
				wallet: signer.address,
				executor: exec
			} });
			setScan(fresh);
			if (!fresh.ok) throw new Error(fresh.error || "requote failed");
			const match = fresh.opportunities.find((row) => row.id === seed.id) ?? fresh.opportunities.find((row) => row.buyId === seed.buyId && row.sellId === seed.sellId);
			if (!match || !clears(match, minRef.current)) {
				push("Edge gone on requote. Nothing sent.");
				return;
			}
			const minProfit = floorFor(match, minRef.current);
			const data = fireCalldata(match.flashSource, BigInt(match.amountIn), minProfit, match.hops);
			const receipt = await send(getAddress(exec), data, `Sent ${match.flashSource} flash · ${money(match.sizeUsd, 0)} · quoted net ${money(match.netUsd, 4)}`);
			if (receipt.found && receipt.status === "reverted") cool.current.set(`${match.buyId}:${match.sellId}`, Date.now() + 45e3);
		} catch (error) {
			const message = error instanceof Error ? error.message : "send failed";
			push(message.startsWith("Preflight") ? message : `Not sent: ${message}`);
			if (/revert|execution|preflight|unprofitable/i.test(message)) cool.current.set(`${seed.buyId}:${seed.sellId}`, Date.now() + 45e3);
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
			const receipt = await send(void 0, deployCalldata(), "Deploying executor");
			if (receipt.found && receipt.status === "success" && receipt.contractAddress) {
				const address = getAddress(receipt.contractAddress);
				setExecutor(address);
				localStorage.setItem(STORE.executor, address);
				push(`Executor ${short(address)} is live.`, void 0);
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
	const lowEth = scan?.walletEth != null && BigInt(scan.walletEth) < 8000000000000n;
	const ready = Boolean(account && scan?.executorMatches && !lowEth);
	const bestNet = scan?.opportunities[0]?.netUsd;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-4 px-4 py-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-mono text-xs tracking-widest text-primary",
						children: "BASE · 8453"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-2xl font-semibold leading-tight",
						children: "Flashline"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 max-w-md text-sm leading-normal text-muted",
						children: "Live WETH/USDC flash-loan operator. Quotes are on-chain. Armed mode broadcasts real transactions. Nothing is paper-traded."
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `live-dot size-2 rounded-full ${scan?.ok ? "bg-primary" : "bg-danger"}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono text-xs text-muted",
						children: scan?.ok ? "LIVE" : "LINK"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid grid-cols-2 gap-2 sm:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Block",
						value: scan?.block ?? "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "ETH",
						value: scan ? money(scan.ethPrice, 0) : "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Gas / tx",
						value: scan ? money(scan.gasUsd, 4) : "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Best net",
						value: bestNet == null ? "—" : money(bestNet, 3),
						tone: bestNet == null ? "flat" : bestNet > 0 ? "up" : "down"
					})
				]
			}),
			scanError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "flex items-start gap-2 rounded-lg border border-border bg-surface px-3 py-3 text-sm text-danger",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "mt-0.5 size-4 shrink-0" }), scanError]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-lg border border-border bg-surface p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-3 flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "size-4 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-semibold",
							children: "Hot wallet"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-3 text-sm leading-normal text-muted",
						children: "Key stays in this tab’s memory and is never saved. Use a fresh wallet and only enough Base ETH for gas."
					}),
					account ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-3 flex flex-wrap items-baseline justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							className: "font-mono text-sm text-primary",
							href: `${EXPLORER}/address/${account.address}`,
							target: "_blank",
							rel: "noreferrer",
							children: short(account.address)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-mono text-xs text-muted",
							children: [
								ethOf(scan?.walletEth),
								" ETH · ",
								usdcOf(scan?.walletUsdc),
								" USDC"
							]
						})]
					}) : null,
					lowEth && account ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-3 text-sm text-danger",
						children: "Balance is too low to pay Base gas. Send a little ETH, then arm."
					}) : null,
					revealed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "mb-3 block text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mb-1 block text-muted",
							children: "Private key — copy it now"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							readOnly: true,
							value: revealed,
							className: "min-h-11 w-full rounded-lg border border-border bg-surface-2 px-3 font-mono text-xs text-fg",
							onFocus: (event) => event.currentTarget.select()
						})]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "mb-3 block text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mb-1 block text-muted",
							children: "Import private key"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "password",
							autoComplete: "off",
							spellCheck: false,
							suppressHydrationWarning: true,
							value: keyDraft,
							onChange: (event) => setKeyDraft(event.target.value),
							placeholder: "0x…",
							className: "min-h-11 w-full rounded-lg border border-border bg-surface-2 px-3 font-mono text-sm text-fg"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-2 sm:flex-row",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: unlock,
								disabled: keyDraft.trim().length < 64,
								className: "min-h-11 flex-1 rounded-lg bg-primary px-4 text-sm font-semibold text-ink disabled:opacity-40",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center justify-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "size-4" }), "Unlock"]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: createWallet,
								className: "min-h-11 flex-1 rounded-lg border border-border bg-surface-2 px-4 text-sm font-semibold text-fg",
								children: "New wallet"
							}),
							account ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setAccount(null);
									setArmed(false);
									setRevealed(null);
									push("Wallet locked.");
								},
								className: "min-h-11 rounded-lg border border-border px-4 text-sm text-muted",
								children: "Lock"
							}) : null
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-lg border border-border bg-surface p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-3 flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "size-4 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-semibold",
							children: "Executor contract"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mb-3 text-sm leading-normal text-muted",
						children: [
							"Borrows from Balancer (0 fee, about ",
							scan ? money(scan.balancerUsdc, 0) : "…",
							" USDC available) or Aave (",
							scan ? `${scan.premiumBps} bps` : "…",
							", about ",
							scan ? money(scan.aaveUsdc, 0) : "…",
							"). Repays in the same transaction and reverts if profit is under your floor. Only your wallet can call it."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "mb-3 block text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mb-1 block text-muted",
							children: "Contract address"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: executor,
							spellCheck: false,
							suppressHydrationWarning: true,
							onChange: (event) => {
								const next = event.target.value.trim();
								setExecutor(next);
								localStorage.setItem(STORE.executor, next);
							},
							placeholder: "0x… deployed executor",
							className: "min-h-11 w-full rounded-lg border border-border bg-surface-2 px-3 font-mono text-sm text-fg"
						})]
					}),
					executor && scan?.executorDeployed === false ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-3 text-sm text-danger",
						children: "No contract code at that address."
					}) : null,
					executor && scan?.executorDeployed && scan.executorMatches === false ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mb-3 text-sm text-danger",
						children: [
							"Owner is ",
							scan.executorOwner ? short(scan.executorOwner) : "unknown",
							". It must be this wallet."
						]
					}) : null,
					scan?.executorMatches ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-3 text-sm text-primary",
						children: "Owner matches this wallet."
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-2 sm:flex-row",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: !account || busy || lowEth,
							onClick: () => void deploy(),
							className: "min-h-11 flex-1 rounded-lg bg-primary px-4 text-sm font-semibold text-ink disabled:opacity-40",
							children: "Deploy new executor"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: !account || !scan?.executorMatches || busy,
							onClick: () => void rescue(),
							className: "min-h-11 flex-1 rounded-lg border border-border bg-surface-2 px-4 text-sm font-semibold text-fg disabled:opacity-40",
							children: "Pull leftover tokens"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-lg border border-border bg-surface p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-3 flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radio, { className: "size-4 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-semibold",
							children: "Operator"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-3 grid grid-cols-1 gap-3 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mb-1 block text-muted",
									children: "Min net profit, USDC"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									inputMode: "decimal",
									suppressHydrationWarning: true,
									value: minProfit,
									onChange: (event) => {
										setMinProfit(event.target.value);
										localStorage.setItem(STORE.min, event.target.value);
									},
									className: "min-h-11 w-full rounded-lg border border-border bg-surface-2 px-3 font-mono text-sm text-fg"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mb-1 block text-muted",
									children: "Max size, USDC"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									inputMode: "numeric",
									suppressHydrationWarning: true,
									value: maxSize,
									onChange: (event) => {
										setMaxSize(event.target.value);
										localStorage.setItem(STORE.max, event.target.value);
									},
									className: "min-h-11 w-full rounded-lg border border-border bg-surface-2 px-3 font-mono text-sm text-fg"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mb-1 block text-muted",
									children: "Scan every"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: intervalSec,
									onChange: (event) => {
										const next = Number(event.target.value);
										setIntervalSec(next);
										localStorage.setItem(STORE.interval, String(next));
									},
									className: "min-h-11 w-full rounded-lg border border-border bg-surface-2 px-3 text-sm text-fg",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: 5,
											children: "5 seconds"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: 8,
											children: "8 seconds"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: 12,
											children: "12 seconds"
										})
									]
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: !armed && !ready,
						onClick: () => {
							setArmed((value) => !value);
							push(!armed ? "Armed. A route that clears the floor will be signed and broadcast." : "Disarmed.");
						},
						className: `min-h-11 w-full rounded-lg px-4 text-sm font-semibold disabled:opacity-40 ${armed ? "bg-danger text-ink" : "bg-primary text-ink"}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center justify-center gap-2",
							children: [armed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "size-4" }), armed ? "Disarm — stop sending" : "Arm — send when net clears"]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-xs leading-normal text-muted",
						children: scan ? `Last scan ${scan.latencyMs} ms · block ${scan.block} · ${scan.rpc}. Preflight runs before every broadcast. A losing route reverts instead of trading.` : "Reading Base…"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "flex flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-semibold",
							children: "Routes"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1 text-xs text-muted",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `size-3 ${busy ? "animate-spin" : ""}` }), busy ? "Sending" : "Quoted"]
						})]
					}),
					scan?.ok && scan.opportunities.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rounded-lg border border-border bg-surface px-3 py-4 text-sm text-muted",
						children: "No quoted two-leg route on this block. The book is empty, not simulated."
					}) : null,
					!scan ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rounded-lg border border-border bg-surface px-3 py-4 text-sm text-muted",
						children: "Pulling Uniswap, Pancake, Slipstream, Aerodrome, and v2 reserves…"
					}) : null,
					scan?.opportunities.map((opp) => {
						const live = clears(opp, minRef.current);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
							className: "rounded-lg border border-border bg-surface p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm font-semibold",
									children: [
										opp.buy,
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted",
											children: " → "
										}),
										opp.sell
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 font-mono text-xs text-muted",
									children: [
										money(opp.sizeUsd, 0),
										" · ",
										wethOf(opp.wethOut),
										" WETH · back ",
										usdcOf(opp.usdcBack),
										" ·",
										" ",
										opp.flashSource === "balancer" ? "Balancer 0 bps" : `Aave ${scan.premiumBps} bps`
									]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: `font-mono text-sm font-semibold ${live ? "text-primary" : "text-muted"}`,
									children: money(opp.netUsd, 4)
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted",
									children: live ? "Clears your floor" : "Below floor after fee and gas"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: !live || !ready || busy,
									onClick: () => void runTrade(opp),
									className: "inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-surface-2 px-4 text-sm font-semibold text-fg disabled:opacity-40",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "size-4" }), "Fire"]
								})]
							})]
						}, opp.id);
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mb-4 rounded-lg border border-border bg-surface p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mb-3 text-sm font-semibold",
						children: "Log"
					}),
					logs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "No broadcasts yet."
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "flex flex-col gap-2",
						children: logs.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "text-sm leading-snug",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mr-2 font-mono text-xs text-muted",
									children: clock(row.t)
								}),
								row.text,
								" ",
								row.hash ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									className: "inline-flex items-center gap-1 font-mono text-xs text-primary",
									href: `${EXPLORER}/tx/${row.hash}`,
									target: "_blank",
									rel: "noreferrer",
									children: [short(row.hash), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-3" })]
								}) : null
							]
						}, row.id))
					})
				]
			})
		]
	});
}
export { Home as component };
