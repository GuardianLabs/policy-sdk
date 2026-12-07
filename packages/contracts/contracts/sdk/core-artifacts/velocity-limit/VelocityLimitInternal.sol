//SPDX-License-Identifier: MIT
pragma solidity ^0.8.36;

struct VelocityRecord {
    uint256 timestamp;
    uint256 amount;
}

contract VelocityLimitInternal {
    uint256 internal velocityLimit;
    uint256 internal durationInSeconds;
    VelocityRecord[] internal records;
    uint256 internal startIndex;
    uint256 internal totalInWindow;

    function _setVelocityLimit(
        uint256 limit,
        uint256 _durationInSeconds
    ) internal virtual {
        // limit > 0??
        // duration > min value and duration < max value ??
        velocityLimit = limit;
        durationInSeconds = _durationInSeconds;
    }

    function _isVelocityAllowed(uint256 amount)
        internal
        virtual
        returns (bool result)
    {
        uint256 currentTime = block.timestamp;
        uint256 cutoff = currentTime >= durationInSeconds
            ? currentTime - durationInSeconds
            : 0;

        _pruneExpiredRecords(cutoff);

        if (totalInWindow + amount <= velocityLimit) {
            records.push(
                VelocityRecord({timestamp: currentTime, amount: amount})
            );
            totalInWindow += amount;
            result = true;
        } else {
            result = false;
        }
    }

    function _pruneExpiredRecords(uint256 cutoff) internal virtual {
        while (
            startIndex < records.length && records[startIndex].timestamp < cutoff
        ) {
            totalInWindow -= records[startIndex].amount;
            startIndex++;
        }
    }
}
