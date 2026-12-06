//SPDX-License-Identifier: MIT
pragma solidity ^0.8.36;

import { IPolicyHandlerInitializable } from "./Interfaces.sol";
import { PolicyHandler } from "./PolicyHandler.sol";

// use MODEXP as magic value
address constant MAGIC_ADDRESS_VALUE = 0x0000000000000000000000000000000000000005;

// note: required when contract is deployed via proxy pattern and initialized via initialize function
contract PolicyHandlerInitializable is IPolicyHandlerInitializable, PolicyHandler {
    // note: the constructor is not reachable since the contract must be deployed via proxy pattern and initialized via initialize function
    constructor() PolicyHandler(MAGIC_ADDRESS_VALUE) {
        // this revert is redundant: can not be called if created via proxy;
        // otherwise if created via constructor the call to "initialize" fails
        // revert("PolicyHandlerInitializable is not supposed to be created through constructor");
    }

    // note: initalization method especially useful when this instance is created via clone factory pattern or proxy pattern
    function initialize(address adminUser) public override(IPolicyHandlerInitializable) {
        initializeOwnable(adminUser);
    }
}
