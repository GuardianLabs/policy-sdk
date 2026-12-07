//SPDX-License-Identifier: MIT
pragma solidity ^0.8.36;

import { StatefulArtifactBase } from "../../erc-8006/StatefulArtifactBase.sol";
import { UINT, BOOL } from "../../erc-8006/constants/Export.sol";
import { WithdrawalLimitInternal } from "./WithdrawalLimitInternal.sol";

contract WithdrawalLimit is StatefulArtifactBase, WithdrawalLimitInternal {
    function getInitDescriptor()
        external
        pure
        override
        returns (string[] memory argsNames, string[] memory argsTypes)
    {
        uint256 argsLength = 1;

        argsNames = new string[](argsLength);
        argsNames[0] = "limit";

        argsTypes = new string[](argsLength);
        argsTypes[0] = UINT;
    }

    function getExecDescriptor()
        external
        pure
        override
        returns (string[] memory argsNames, string[] memory argsTypes, string memory returnType)
    {
        uint256 argsLength = 1;

        argsNames = new string[](argsLength);
        argsNames[0] = "amount";

        argsTypes = new string[](argsLength);
        argsTypes[0] = UINT;
        returnType = BOOL;
    }

    function description() external pure override returns (string memory desc) {
        desc = _makeDescription(
            "used to check if a withdrawal amount is less than or equal to a predefined limit. Parameter - amount to check. Returns bool representing whether the withdrawal is allowed."
        );
    }

    function _init(bytes memory data) internal override {
        // note: trigger base configuration & validations
        super._init(data);

        uint256 limit = abi.decode(data, (uint256));

        _setWithdrawalLimit(limit);
    }

    function _exec(bytes[] memory data) internal override returns (bytes memory encodedResult) {
        // note: trigger base validations
        super._exec(data);

        uint256 amount = abi.decode(data[0], (uint256));

        bool isAllowed = _isWithdrawalAllowed(amount);
        encodedResult = abi.encode(isAllowed);
    }
}
