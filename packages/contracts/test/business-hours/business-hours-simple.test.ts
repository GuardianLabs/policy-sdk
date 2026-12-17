import { SolidityUint24ListTypePacked } from '@guardian-network/shared';
import { SignerWithAddress } from '@nomicfoundation/hardhat-ethers/signers';
import {
  takeSnapshot,
  time,
} from '@nomicfoundation/hardhat-toolbox/network-helpers';
import { expect } from 'chai';
import { ethers } from 'hardhat';
import { MockedExecParams } from '../mocked-init-exec-arguments';
import { check } from '../test-helpers';
import { InitParams } from '../types';
import { deployBusinessHoursSimple, solidityDecodeSingleParam } from '../utils';
import { BusinessHoursValidationSimple, toSeconds } from './';
import { DAY_IN_SECONDS } from './constants';

describe('Business Hours Simple artifact', () => {
  const openingHour = 10;
  const closingHour = 18;

  const openingSeconds = [
    toSeconds(openingHour), // SUNDAY
    toSeconds(openingHour), // MONDAY
    toSeconds(openingHour), // TUESDAY
    toSeconds(openingHour), // WEDNESDAY
    toSeconds(openingHour), // THURSDAY
    toSeconds(openingHour), // FRIDAY
    toSeconds(openingHour), // SATURDAY
  ];
  const closingSeconds = [
    toSeconds(closingHour), // SUNDAY
    toSeconds(closingHour), // MONDAY
    toSeconds(closingHour), // TUESDAY
    toSeconds(closingHour), // WEDNESDAY
    toSeconds(closingHour), // THURSDAY
    toSeconds(closingHour), // FRIDAY
    toSeconds(closingHour), // SATURDAY
  ];

  let adminSigner: SignerWithAddress;
  let businessHoursInstance: BusinessHoursValidationSimple;

  const moveToSecondsOfDay = async (secondsOfDay: number) => {
    const latest = await time.latest();
    const startOfDay = latest - (latest % DAY_IN_SECONDS);
    let target = startOfDay + secondsOfDay;
    if (target <= latest) {
      target += DAY_IN_SECONDS;
    }
    await time.increaseTo(target);
  };

  const execIsOpen = async () => {
    const encodedResult = await businessHoursInstance.exec.staticCall(
      MockedExecParams.make({ argsCount: 0 }).params,
    );
    return solidityDecodeSingleParam('bool', encodedResult);
  };

  const initBusinessHours = async (
    openingSecondsList = openingSeconds,
    closingSecondsList = closingSeconds,
  ) => {
    businessHoursInstance = await deployBusinessHoursSimple(adminSigner);

    const openingSecondsUint24List =
      SolidityUint24ListTypePacked.fromUint24List(openingSecondsList);
    const closingSecondsUint24List =
      SolidityUint24ListTypePacked.fromUint24List(closingSecondsList);

    const init = InitParams.create(
      await businessHoursInstance.getInitDescriptor(),
    ).add(openingSecondsUint24List, closingSecondsUint24List);

    const correctInitTx = await businessHoursInstance.init(init.params);
    const initTimestamp = await time.latest();
    await expect(correctInitTx)
      .to.emit(businessHoursInstance, 'BusinessHoursInited')
      .withArgs(initTimestamp);
  };

  before(async () => {
    [adminSigner] = await ethers.getSigners();
    await initBusinessHours();
  });

  describe('Check if business is open', () => {
    it('failure when one hour before opening', async () => {
      await moveToSecondsOfDay(toSeconds(openingHour - 1));

      const decodedResult = await execIsOpen();
      check(decodedResult, false);
    });

    it('success when one hour after opening', async () => {
      await moveToSecondsOfDay(toSeconds(openingHour + 1));

      const decodedResult = await execIsOpen();
      check(decodedResult, true);
    });

    it('failure when one hour after closing', async () => {
      await moveToSecondsOfDay(toSeconds(closingHour + 1));

      const decodedResult = await execIsOpen();
      check(decodedResult, false);
    });
  });

  describe('UK time including British Summer Time', () => {
    let snapshot: Awaited<ReturnType<typeof takeSnapshot>>;
    let originalInstance: BusinessHoursValidationSimple;

    const checkIsOpenAtUtc = async (utcDate: string, expected: boolean) => {
      await time.increaseTo(Math.round(Date.parse(utcDate) / 1000));
      check(await execIsOpen(), expected);
    };

    beforeEach(async () => {
      snapshot = await takeSnapshot();
      originalInstance = businessHoursInstance;
    });

    afterEach(async () => {
      await snapshot.restore();
      businessHoursInstance = originalInstance;
    });

    for (const { season, date, openingUtcHour, closingUtcHour } of [
      // at what time to check the business hours
      // blockchain time
      {
        season: 'Winter GMT',
        date: '2030-01-15',
        openingUtcHour: openingHour, // 10
        closingUtcHour: closingHour, // 18
      },
      {
        // blockchain time
        season: 'Summer BST (UTC+1)',
        date: '2030-07-15',
        openingUtcHour: openingHour - 1, // will be converted to 10 in UK summer time
        closingUtcHour: closingHour - 1, // will be converted to 18 in UK summer time
      },
    ]) {
      describe(season, () => {
        // miliseconds
        const openingUtc = Date.parse(
          `${date}T${String(openingUtcHour).padStart(2, '0')}:00:00Z`,
        );
        // milliseconds
        const closingUtc = Date.parse(
          `${date}T${String(closingUtcHour).padStart(2, '0')}:00:00Z`,
        );

        for (const { title, timestamp, expected } of [
          {
            title: 'failure when one second before UK opening',
            timestamp: openingUtc - 1000,
            expected: false,
          },
          {
            title: 'success when time is exactly at UK opening',
            timestamp: openingUtc,
            expected: true,
          },
          {
            title: 'success when time is exactly at UK closing',
            timestamp: closingUtc,
            expected: true,
          },
          {
            title: 'failure when one second after UK closing',
            timestamp: closingUtc + 1000,
            expected: false,
          },
        ]) {
          it(title, async () => {
            await checkIsOpenAtUtc(new Date(timestamp).toISOString(), expected);
          });
        }
      });
    }

    // note: covers different last Sundays, including a leap year and a month ending on Sunday.
    for (const { year, marchSunday, octoberSunday } of [
      { year: 2030, marchSunday: '31', octoberSunday: '27' },
      { year: 2032, marchSunday: '28', octoberSunday: '31' },
    ]) {
      it(`success and failure at the exact March BST transition in ${year}`, async () => {
        // note: UK opening window 01:30–02:30: the clock jumps from 00:59:59 to 02:00.
        await initBusinessHours(
          Array(7).fill(toSeconds(1.5)),
          Array(7).fill(toSeconds(2.5)),
        );

        await checkIsOpenAtUtc(`${year}-03-${marchSunday}T00:59:59Z`, false);
        await checkIsOpenAtUtc(`${year}-03-${marchSunday}T01:00:00Z`, true);
        await checkIsOpenAtUtc(`${year}-03-${marchSunday}T01:30:00Z`, true);
        await checkIsOpenAtUtc(`${year}-03-${marchSunday}T01:30:01Z`, false);
      });

      it(`success and failure at the exact October GMT transition in ${year}`, async () => {
        // note: UK opening window 01:30–02:30: the clock goes from 01:59:59 back to 01:00.
        await initBusinessHours(
          Array(7).fill(toSeconds(1.5)),
          Array(7).fill(toSeconds(2.5)),
        );

        await checkIsOpenAtUtc(`${year}-10-${octoberSunday}T00:59:59Z`, true);
        await checkIsOpenAtUtc(`${year}-10-${octoberSunday}T01:00:00Z`, false);
        await checkIsOpenAtUtc(`${year}-10-${octoberSunday}T01:29:59Z`, false);
        await checkIsOpenAtUtc(`${year}-10-${octoberSunday}T01:30:00Z`, true);
      });
    }

    it('success and failure using the UK weekday when BST crosses UTC midnight', async () => {
      // note: only Monday is open, from 00:00 to 01:00 UK time.
      await initBusinessHours(
        [0, 0, 0, 0, 0, 0, 0],
        [0, toSeconds(1), 0, 0, 0, 0, 0],
      );

      await checkIsOpenAtUtc('2030-07-14T22:59:59Z', false); // Sunday 23:59:59 BST
      await checkIsOpenAtUtc('2030-07-14T23:00:00Z', true); // Monday 00:00:00 BST
      await checkIsOpenAtUtc('2030-07-15T00:00:00Z', true); // Monday 01:00:00 BST
      await checkIsOpenAtUtc('2030-07-15T00:00:01Z', false); // Monday 01:00:01 BST
    });
  });
});
