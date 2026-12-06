//SPDX-License-Identifier: MIT
pragma solidity ^0.8.36;

import {
    AUTH_ADMIN_ERR,
    OWNER_ALREADY_INITIALIZED_ERR,
    OWNER_NOT_INITIALIZED_ERR,
    ZERO_ADDRESS_ERR
} from "./Errors.sol";

contract OwnerBaseInitializable {
    bool private isOwnerInitialized;
    address private adminUser;

    modifier onlyOwner() {
        _checkOwner();
        _;
    }

    modifier onlyInitialized() {
        require(isOwnerInitialized, OWNER_NOT_INITIALIZED_ERR);
        _;
    }

    modifier onlyNonInitialized() {
        require(!isOwnerInitialized, OWNER_ALREADY_INITIALIZED_ERR);
        _;
    }

    constructor() {}

    function initializeOwnable(address _adminUser) public onlyNonInitialized {
        require(_adminUser != address(0), ZERO_ADDRESS_ERR);

        adminUser = _adminUser;
        isOwnerInitialized = true;
    }

    function setOwner(address newAdmin) public onlyOwner onlyInitialized {
        require(newAdmin != address(0), ZERO_ADDRESS_ERR);

        adminUser = newAdmin;
    }

    function isAdmin(
        address maybeAdminUser
    ) public view onlyInitialized returns (bool isAdminAddress) {
        isAdminAddress = maybeAdminUser == adminUser;
    }

    function _checkOwner() internal view virtual onlyInitialized {
        if (!isAdmin(msg.sender)) {
            revert(AUTH_ADMIN_ERR);
        }
    }
}
