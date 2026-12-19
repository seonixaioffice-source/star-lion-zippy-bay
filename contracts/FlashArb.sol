// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

interface IERC20 {
    function balanceOf(address) external view returns (uint256);
    function transfer(address, uint256) external returns (bool);
}

interface IAavePool {
    function flashLoanSimple(
        address receiver,
        address asset,
        uint256 amount,
        bytes calldata params,
        uint16 referralCode
    ) external;
}

interface IBalancerVault {
    function flashLoan(
        address recipient,
        address[] memory tokens,
        uint256[] memory amounts,
        bytes memory userData
    ) external;
}

interface IUniV3Router02 {
    struct ExactInputSingleParams {
        address tokenIn;
        address tokenOut;
        uint24 fee;
        address recipient;
        uint256 amountIn;
        uint256 amountOutMinimum;
        uint160 sqrtPriceLimitX96;
    }

    function exactInputSingle(ExactInputSingleParams calldata params) external payable returns (uint256);
}

interface IUniV3RouterDeadline {
    struct ExactInputSingleParams {
        address tokenIn;
        address tokenOut;
        uint24 fee;
        address recipient;
        uint256 deadline;
        uint256 amountIn;
        uint256 amountOutMinimum;
        uint160 sqrtPriceLimitX96;
    }

    function exactInputSingle(ExactInputSingleParams calldata params) external payable returns (uint256);
}

interface ISlipRouter {
    struct ExactInputSingleParams {
        address tokenIn;
        address tokenOut;
        int24 tickSpacing;
        address recipient;
        uint256 deadline;
        uint256 amountIn;
        uint256 amountOutMinimum;
        uint160 sqrtPriceLimitX96;
    }

    function exactInputSingle(ExactInputSingleParams calldata params) external payable returns (uint256);
}

interface IV2Router {
    function swapExactTokensForTokens(
        uint256 amountIn,
        uint256 amountOutMin,
        address[] calldata path,
        address to,
        uint256 deadline
    ) external returns (uint256[] memory);
}

interface IAeroRouter {
    struct Route {
        address from;
        address to;
        bool stable;
        address factory;
    }

    function swapExactTokensForTokens(
        uint256 amountIn,
        uint256 amountOutMin,
        Route[] calldata routes,
        address to,
        uint256 deadline
    ) external returns (uint256[] memory);
}

/// @notice Owner-only flash-loan arb executor. Repays the lender and reverts if profit < minProfit.
contract FlashArb {
    address public immutable owner;
    address public immutable aavePool;
    address public immutable balancerVault;

    uint256 private entered;

    struct Hop {
        uint8 kind;
        address router;
        address tokenIn;
        address tokenOut;
        uint24 fee;
        int24 tickSpacing;
        bool stable;
        address factory;
        uint256 amountOutMin;
    }

    error OnlyOwner();
    error Busy();
    error OnlyLender();
    error Unprofitable();
    error BadPath();
    error ApproveFailed();
    error Expired();
    error Slippage();

    constructor(address _aavePool, address _balancerVault) {
        owner = msg.sender;
        aavePool = _aavePool;
        balancerVault = _balancerVault;
    }

    function fireBalancer(
        address asset,
        uint256 amount,
        uint256 minProfit,
        uint256 deadline,
        Hop[] calldata hops
    ) external {
        if (msg.sender != owner) revert OnlyOwner();
        if (block.timestamp > deadline) revert Expired();
        if (entered != 0) revert Busy();
        entered = 1;
        address[] memory tokens = new address[](1);
        tokens[0] = asset;
        uint256[] memory amounts = new uint256[](1);
        amounts[0] = amount;
        IBalancerVault(balancerVault).flashLoan(
            address(this),
            tokens,
            amounts,
            abi.encode(asset, minProfit, deadline, hops)
        );
        entered = 0;
    }

    function fireAave(
        address asset,
        uint256 amount,
        uint256 minProfit,
        uint256 deadline,
        Hop[] calldata hops
    ) external {
        if (msg.sender != owner) revert OnlyOwner();
        if (block.timestamp > deadline) revert Expired();
        if (entered != 0) revert Busy();
        entered = 1;
        IAavePool(aavePool).flashLoanSimple(
            address(this),
            asset,
            amount,
            abi.encode(minProfit, deadline, hops),
            0
        );
        entered = 0;
    }

    function receiveFlashLoan(
        address[] memory,
        uint256[] memory amounts,
        uint256[] memory feeAmounts,
        bytes memory userData
    ) external {
        if (msg.sender != balancerVault || entered != 1) revert OnlyLender();
        (address asset, uint256 minProfit, uint256 deadline, Hop[] memory hops) =
            abi.decode(userData, (address, uint256, uint256, Hop[]));
        _swap(asset, deadline, hops);
        uint256 owed = amounts[0] + feeAmounts[0];
        uint256 bal = IERC20(asset).balanceOf(address(this));
        if (bal < owed + minProfit) revert Unprofitable();
        _transfer(asset, balancerVault, owed);
        uint256 profit = bal - owed;
        if (profit > 0) _transfer(asset, owner, profit);
    }

    function executeOperation(
        address asset,
        uint256 amount,
        uint256 premium,
        address initiator,
        bytes calldata params
    ) external returns (bool) {
        if (msg.sender != aavePool || entered != 1 || initiator != address(this)) revert OnlyLender();
        (uint256 minProfit, uint256 deadline, Hop[] memory hops) = abi.decode(params, (uint256, uint256, Hop[]));
        _swap(asset, deadline, hops);
        uint256 owed = amount + premium;
        uint256 bal = IERC20(asset).balanceOf(address(this));
        if (bal < owed + minProfit) revert Unprofitable();
        _approve(asset, aavePool, owed);
        uint256 profit = bal - owed;
        if (profit > 0) _transfer(asset, owner, profit);
        return true;
    }

    function rescue(address token) external {
        if (msg.sender != owner) revert OnlyOwner();
        uint256 bal = IERC20(token).balanceOf(address(this));
        if (bal > 0) _transfer(token, owner, bal);
    }

    function _swap(address asset, uint256 deadline, Hop[] memory hops) internal {
        uint256 n = hops.length;
        if (n == 0 || n > 3) revert BadPath();
        if (hops[0].tokenIn != asset || hops[n - 1].tokenOut != asset) revert BadPath();
        for (uint256 i = 0; i < n; i++) {
            Hop memory h = hops[i];
            if (i + 1 < n && h.tokenOut != hops[i + 1].tokenIn) revert BadPath();
            uint256 amountIn = IERC20(h.tokenIn).balanceOf(address(this));
            if (amountIn == 0) revert BadPath();
            uint256 beforeOut = IERC20(h.tokenOut).balanceOf(address(this));
            _approve(h.tokenIn, h.router, amountIn);
            if (h.kind == 1) {
                IUniV3Router02(h.router).exactInputSingle(
                    IUniV3Router02.ExactInputSingleParams({
                        tokenIn: h.tokenIn,
                        tokenOut: h.tokenOut,
                        fee: h.fee,
                        recipient: address(this),
                        amountIn: amountIn,
                        amountOutMinimum: h.amountOutMin,
                        sqrtPriceLimitX96: 0
                    })
                );
            } else if (h.kind == 2) {
                address[] memory path = new address[](2);
                path[0] = h.tokenIn;
                path[1] = h.tokenOut;
                IV2Router(h.router).swapExactTokensForTokens(amountIn, h.amountOutMin, path, address(this), deadline);
            } else if (h.kind == 3) {
                IAeroRouter.Route[] memory routes = new IAeroRouter.Route[](1);
                routes[0] = IAeroRouter.Route({ from: h.tokenIn, to: h.tokenOut, stable: h.stable, factory: h.factory });
                IAeroRouter(h.router).swapExactTokensForTokens(
                    amountIn,
                    h.amountOutMin,
                    routes,
                    address(this),
                    deadline
                );
            } else if (h.kind == 4) {
                IUniV3RouterDeadline(h.router).exactInputSingle(
                    IUniV3RouterDeadline.ExactInputSingleParams({
                        tokenIn: h.tokenIn,
                        tokenOut: h.tokenOut,
                        fee: h.fee,
                        recipient: address(this),
                        deadline: deadline,
                        amountIn: amountIn,
                        amountOutMinimum: h.amountOutMin,
                        sqrtPriceLimitX96: 0
                    })
                );
            } else if (h.kind == 5) {
                ISlipRouter(h.router).exactInputSingle(
                    ISlipRouter.ExactInputSingleParams({
                        tokenIn: h.tokenIn,
                        tokenOut: h.tokenOut,
                        tickSpacing: h.tickSpacing,
                        recipient: address(this),
                        deadline: deadline,
                        amountIn: amountIn,
                        amountOutMinimum: h.amountOutMin,
                        sqrtPriceLimitX96: 0
                    })
                );
            } else {
                revert BadPath();
            }
            uint256 gained = IERC20(h.tokenOut).balanceOf(address(this)) - beforeOut;
            if (gained < h.amountOutMin) revert Slippage();
        }
    }

    function _approve(address token, address spender, uint256 amount) internal {
        (bool ok0, bytes memory r0) = token.call(abi.encodeWithSelector(0x095ea7b3, spender, uint256(0)));
        if (!ok0 || (r0.length != 0 && !abi.decode(r0, (bool)))) revert ApproveFailed();
        (bool ok1, bytes memory r1) = token.call(abi.encodeWithSelector(0x095ea7b3, spender, amount));
        if (!ok1 || (r1.length != 0 && !abi.decode(r1, (bool)))) revert ApproveFailed();
    }

    function _transfer(address token, address to, uint256 amount) internal {
        (bool ok, bytes memory r) = token.call(abi.encodeWithSelector(0xa9059cbb, to, amount));
        if (!ok || (r.length != 0 && !abi.decode(r, (bool)))) revert Unprofitable();
    }
}
