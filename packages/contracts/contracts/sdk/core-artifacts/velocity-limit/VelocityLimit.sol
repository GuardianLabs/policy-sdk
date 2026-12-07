//SPDX-License-Identifier: MIT
pragma solidity ^0.8.36;

import { StatefulArtifactBase } from "../../erc-8006/StatefulArtifactBase.sol";
import { UINT, BOOL } from "../../erc-8006/constants/Export.sol";
import { VelocityLimitInternal } from "./VelocityLimitInternal.sol";

contract VelocityLimit is StatefulArtifactBase, VelocityLimitInternal {
    function getInitDescriptor()
        external
        pure
        override
        returns (string[] memory argsNames, string[] memory argsTypes)
    {
        uint256 argsLength = 2;

        argsNames = new string[](argsLength);
        argsNames[0] = "limit";
        argsNames[1] = "durationInDays";

        argsTypes = new string[](argsLength);
        argsTypes[0] = UINT;
        argsTypes[1] = UINT;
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
            "used to check if a withdrawal amount stays within a velocity limit over a rolling time window. Init params - limit and durationInDays. Exec parameter - amount to check. Returns bool representing whether the amount is allowed."
        );
    }

    function _init(bytes memory data) internal override {
        // note: trigger base configuration & validations
        super._init(data);

        (uint256 limit, uint256 durationInDays) = abi.decode(
            data,
            (uint256, uint256)
        );

        uint256 durationInSeconds = durationInDays * 1 days;

        _setVelocityLimit(limit, durationInSeconds);
    }

    function _exec(bytes[] memory data) internal override returns (bytes memory encodedResult) {
        // note: trigger base validations
        super._exec(data);

        uint256 amount = abi.decode(data[0], (uint256));

        bool isAllowed = _isVelocityAllowed(amount);
        encodedResult = abi.encode(isAllowed);
    }
}
