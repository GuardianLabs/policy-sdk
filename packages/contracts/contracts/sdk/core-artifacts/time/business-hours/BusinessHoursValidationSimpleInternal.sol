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

/// @title Business hours checked against blockchain time with UK DST support
/// @notice Approves an action when block.timestamp falls inside the configured weekly UK schedule
contract BusinessHoursValidationSimpleInternal {
    uint256 private constant DAY_IN_SECONDS = 1 days; // 86400 seconds
    uint256 private constant HOUR_IN_SECONDS = 1 hours; // 3600 seconds
    uint256 private constant BST_OFFSET_SECONDS = 1 hours; // UTC+1 during british summer time
    uint8 private constant MARCH = 3; // 3rd month of the year
    uint8 private constant OCTOBER = 10; // 10th month of the year
    uint256 private constant DST_TRANSITION_HOUR_UTC = 1; // 01:00 UTC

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

    function checkBusinessHours(uint256 _txProcessingTime) internal view returns (bool) {
        /* solhint-disable-next-line not-rely-on-time */
        return isBusinessOpen(_txProcessingTime);
    }

    /// @dev seconds elapsed since 00:00 of the UK local day
    /// @param _txProcessingTime block.timestamp (UTC)
    /// @return true when that second sits inside the day's opening window in UK time
    function isBusinessOpen(uint256 _txProcessingTime) internal view returns (bool) {
        uint256 ukTimestamp = toUkLocalTimestamp(_txProcessingTime);
        uint8 transactionDayOfWeek = weekdayFromSeconds(ukTimestamp);
        uint32 secondsElapsed = uint32(ukTimestamp % DAY_IN_SECONDS);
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

        // if closing seconds is 24 hours, subtract 1 second to make it the last second of the day
        if (_closeSeconds == 24 * 60 * 60) {
            _closeSeconds -= 1;
        }
        openingSeconds[uint8(_dayOfWeek)].openingSecond = uint32(_openSeconds);
        openingSeconds[uint8(_dayOfWeek)].closingSecond = uint32(_closeSeconds);
    }

    function verifyOpeningClosingSeconds(uint24 _openSeconds, uint24 _closeSeconds) private pure {
        require(_closeSeconds <= DAY_IN_SECONDS, CLOSING_SECOND_MAX_VALUE_ERR);
        require(_closeSeconds >= _openSeconds, OPENING_SECONDS_GREATER_THAN_CLOSING_SECOND_ERR);

        // note: If not closed all day, then minimal opening-closing (working period) gap is 60sec;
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

    /// @dev returns weekday based on timestamp in seconds (0 = Sunday)
    function weekdayFromSeconds(uint256 timestamp) private pure returns (uint8) {
        return uint8((timestamp / DAY_IN_SECONDS + 4) % 7);
    }

    /// @dev converts a UTC timestamp to UK local timestamp (GMT or BST)
    function toUkLocalTimestamp(uint256 utcTimestamp) private pure returns (uint256) {
        return utcTimestamp + ukOffsetSeconds(utcTimestamp);
    }

    /// @dev returns UK DST offset in seconds (3600 during BST, 0 during GMT)
    function ukOffsetSeconds(uint256 utcTimestamp) private pure returns (uint256) {
        return isUkBritishSummerTime(utcTimestamp) ? BST_OFFSET_SECONDS : 0;
    }

    /// @dev true from 01:00 UTC on last Sunday of March until 01:00 UTC on last Sunday of October
    function isUkBritishSummerTime(uint256 utcTimestamp) private pure returns (bool) {
        (uint256 year, , ) = daysToDate(utcTimestamp / DAY_IN_SECONDS);
        uint256 bstStartUtc = lastSundayTimestampUtc(year, MARCH, DST_TRANSITION_HOUR_UTC);
        uint256 bstEndUtc = lastSundayTimestampUtc(year, OCTOBER, DST_TRANSITION_HOUR_UTC);
        return utcTimestamp >= bstStartUtc && utcTimestamp < bstEndUtc;
    }

    /// @dev returns UTC timestamp at `hourUtc` on the last Sunday of `month` (March or October)
    function lastSundayTimestampUtc(
        uint256 year,
        uint8 month,
        uint256 hourUtc
    ) private pure returns (uint256) {
        uint256 monthEndTimestamp = timestampFromDate(year, month, 31, hourUtc);
        uint8 dayOfWeek = weekdayFromSeconds(monthEndTimestamp);
        return monthEndTimestamp - (uint256(dayOfWeek) * DAY_IN_SECONDS);
    }

    /// @dev converts days since 1970-01-01 to (year, month, day) using civil calendar arithmetic
    function daysToDate(
        uint256 daysSinceEpoch
    ) private pure returns (uint256 year, uint256 month, uint256 day) {
        uint256 z = daysSinceEpoch + 719468;
        uint256 era = z / 146097;
        uint256 doe = z - era * 146097;
        uint256 yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
        uint256 y = yoe + era * 400;
        uint256 doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
        uint256 mp = (5 * doy + 2) / 153;
        day = doy - (153 * mp + 2) / 5 + 1;
        month = mp < 10 ? mp + 3 : mp - 9;
        year = month <= 2 ? y + 1 : y;
    }

    /// @dev converts (year, month, day, hourUtc) into a Unix timestamp in seconds
    function timestampFromDate(
        uint256 year,
        uint256 month,
        uint256 day,
        uint256 hourUtc
    ) private pure returns (uint256) {
        uint256 y = month <= 2 ? year - 1 : year;
        uint256 era = y / 400;
        uint256 yoe = y - era * 400;
        uint256 mAdj = month > 2 ? month - 3 : month + 9;
        uint256 doy = (153 * mAdj + 2) / 5 + day - 1;
        uint256 doe = yoe * 365 + yoe / 4 - yoe / 100 + doy;
        uint256 daysSinceEpoch = era * 146097 + doe - 719468;
        return daysSinceEpoch * DAY_IN_SECONDS + hourUtc * HOUR_IN_SECONDS;
    }
}
