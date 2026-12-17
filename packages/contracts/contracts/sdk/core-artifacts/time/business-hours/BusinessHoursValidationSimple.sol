//SPDX-License-Identifier: MIT
pragma solidity ^0.8.36;

import { StatefulArtifactBase } from "../../../erc-8006/StatefulArtifactBase.sol";
import { BOOL, BYTES } from "../../../erc-8006/constants/Export.sol";
import { BusinessHoursValidationSimpleInternal } from "./BusinessHoursValidationSimpleInternal.sol";

contract BusinessHoursValidationSimple is
    StatefulArtifactBase,
    BusinessHoursValidationSimpleInternal
{
    function getInitDescriptor()
        external
        pure
        override
        returns (string[] memory argsNames, string[] memory argsTypes)
    {
        uint256 argsLength = 2;

        argsNames = new string[](argsLength);
        argsNames[0] = "init1";
        argsNames[1] = "init2";

        argsTypes = new string[](argsLength);
        argsTypes[0] = BYTES;
        argsTypes[1] = BYTES;
    }

    function getExecDescriptor()
        external
        pure
        override
        returns (string[] memory argsNames, string[] memory argsTypes, string memory returnType)
    {
        (argsNames, argsTypes);

        returnType = BOOL;
    }

    function description() external pure override returns (string memory desc) {
        desc = _makeDescription(
            "used to validate if current blockchain time falls within configured business hours range. Returns bool representing whether current time is within business hours."
        );
    }

    function _init(bytes memory data) internal override {
        // note: trigger base configuration & validations
        super._init(data);

        (bytes memory init1, bytes memory init2) = abi.decode(data, (bytes, bytes));

        uint24[] memory openingSecondsList = abi.decode(init1, (uint24[])); // openingSecondsList packed as bytes
        uint24[] memory closingSecondsList = abi.decode(init2, (uint24[])); // closingSecondsList packed as bytes

        _initBusinessHours(openingSecondsList, closingSecondsList);
    }

    function _exec(bytes[] memory data) internal override returns (bytes memory encodedResult) {
        // note: trigger base validations
        super._exec(data);

        /* solhint-disable-next-line not-rely-on-time */
        bool isWorkingHours = checkBusinessHours(block.timestamp);
        encodedResult = abi.encode(isWorkingHours);
    }
}
