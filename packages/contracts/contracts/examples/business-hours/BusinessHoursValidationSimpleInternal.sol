//SPDX-License-Identifier: MIT
pragma solidity ^0.8.36;

import {
    CLOSING_SECOND_MAX_VALUE_ERR,
    OPENING_SECONDS_GREATER_THAN_CLOSING_SECOND_ERR,
    INCORRECT_OPENNING_SECONDS_LIST_LENGTH_ERR,
    INCORRECT_CLOSING_SECONDS_LUST_LENGTH_ERR,
    OPENING_PERIOD_IS_LOWER_THAN_ONE_MINUTE_ERR
} from "./constants/Errors.sol";
import { BusinessDatDetails, DaysOfWeek } from "./types/Types.sol";

/// @title Business hours checked against blockchain time
/// @notice Approves an action when block.timestamp falls inside the configured weekly schedule
contract BusinessHoursValidationSimpleInternal {
    uint256 private constant DAY_IN_SECONDS = 86400;
    mapping(uint8 => BusinessDatDetails) private openingSeconds;

    event BusinessHoursInited(uint256 timestamp);

    /// @param openingSecondsList opening second of each day, starting from Sunday
    /// @param closingSecondsList closing second of each day, starting from Sunday
    function _initBusinessHours(
        uint24[] memory openingSecondsList,
        uint24[] memory closingSecondsList
    ) internal {
        require(closingSecondsList.length == 7, INCORRECT_CLOSING_SECONDS_LUST_LENGTH_ERR);
        require(openingSecondsList.length == 7, INCORRECT_OPENNING_SECONDS_LIST_LENGTH_ERR);
        for (uint8 i = 0; i < closingSecondsList.length; i++) {
            setOpeningSeconds(DaysOfWeek(i), openingSecondsList[i], closingSecondsList[i]);
        }

        /* solhint-disable-next-line not-rely-on-time */
        emit BusinessHoursInited(block.timestamp);
    }

    function checkBusinessHours() internal view returns (bool) {
        /* solhint-disable-next-line not-rely-on-time */
        return isBusinessOpen(block.timestamp);
    }

    /// @dev seconds elapsed since 00:00 of the current blockchain day
    /// @param _txProcessingTime block.timestamp
    /// @return true when that second sits inside the day's opening window
    function isBusinessOpen(uint256 _txProcessingTime) internal view returns (bool) {
        uint8 transactionDayOfWeek = weekdayFromSeconds(_txProcessingTime);
        uint32 secondsElapsed = uint32(_txProcessingTime % DAY_IN_SECONDS);
        return (secondsElapsed >= openingSeconds[transactionDayOfWeek].openingSecond &&
            secondsElapsed <= openingSeconds[transactionDayOfWeek].closingSecond);
    }

    /// @param _dayOfWeek index of weekday, 0 = Sunday
    /// @param _openSeconds seconds from which the business is open
    /// @param _closeSeconds seconds from which the business is closed
    function setOpeningSeconds(
        DaysOfWeek _dayOfWeek,
        uint24 _openSeconds,
        uint24 _closeSeconds
    ) private {
        verifyOpeningClosingSeconds(_openSeconds, _closeSeconds);

        if (_closeSeconds == 24 * 60 * 60) {
            _closeSeconds -= 1;
        }
        openingSeconds[uint8(_dayOfWeek)].openingSecond = uint32(_openSeconds);
        openingSeconds[uint8(_dayOfWeek)].closingSecond = uint32(_closeSeconds);
    }

    function verifyOpeningClosingSeconds(uint24 _openSeconds, uint24 _closeSeconds) private pure {
        require(_closeSeconds <= DAY_IN_SECONDS, CLOSING_SECOND_MAX_VALUE_ERR);
        require(_closeSeconds >= _openSeconds, OPENING_SECONDS_GREATER_THAN_CLOSING_SECOND_ERR);

        // If not closed all day, then minimal opening-closing gap is 60sec;
        // this validates time to be passed in hours instead of seconds
        if (!isClosedAllDay(_openSeconds, _closeSeconds)) {
            require(
                _closeSeconds - _openSeconds >= 60,
                OPENING_PERIOD_IS_LOWER_THAN_ONE_MINUTE_ERR
            );
        }
    }

    function isClosedAllDay(uint24 _openSeconds, uint24 _closeSeconds) private pure returns (bool) {
        return _openSeconds == 0 && _closeSeconds == 0;
    }

    /// @dev returns weekday based on timestamp in seconds
    function weekdayFromSeconds(uint256 timestamp) private pure returns (uint8) {
        return uint8((timestamp / DAY_IN_SECONDS + 4) % 7);
    }
}
