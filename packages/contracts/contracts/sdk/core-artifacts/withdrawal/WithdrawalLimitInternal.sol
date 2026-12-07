//SPDX-License-Identifier: MIT
pragma solidity ^0.8.36;

contract WithdrawalLimitInternal {
    uint256 internal withdrawalLimit;

    function _setWithdrawalLimit(uint256 limit) internal virtual {
        withdrawalLimit = limit;
    }

    function _isWithdrawalAllowed(uint256 amount)
        internal
        view
        virtual
        returns (bool result)
    {
        result = amount <= withdrawalLimit;
    }
}
