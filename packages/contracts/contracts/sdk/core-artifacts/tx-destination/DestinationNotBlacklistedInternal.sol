//SPDX-License-Identifier: MIT
pragma solidity ^0.8.36;

import { AddressDestination } from "./Types.sol";
import { DestinationWhitelistedInternal } from "./DestinationWhitelistedInternal.sol";

contract DestinationNotBlacklistedInternal is DestinationWhitelistedInternal {
    // note: add a blacklist record
    function configureDestination(address receiverAddress) internal override {
        destinations[receiverAddress] = AddressDestination({
            isKnown: true,
            destination: receiverAddress,
            // if blacklisted record is allowed it means (in case of blacklist) that the address is prohibited
            allowed: true
        });
    }

    // note: check 'receiverAddress' is not blacklisted
    function checkDestination(
        address receiverAddress
    ) internal view override returns (bool result) {
        // note: not blacklisted if destination is not allowed
        result = destinations[receiverAddress].allowed == false;
    }
}
