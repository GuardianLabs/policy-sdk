import { SolidityUint24ListTypePacked } from '@guardian-network/shared';
import { SignerWithAddress } from '@nomicfoundation/hardhat-ethers/signers';
import { time } from '@nomicfoundation/hardhat-toolbox/network-helpers';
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

  before(async () => {
    [adminSigner] = await ethers.getSigners();
    businessHoursInstance = await deployBusinessHoursSimple(adminSigner);

    const openingSecondsUint24List =
      SolidityUint24ListTypePacked.fromUint24List(openingSeconds);
    const closingSecondsUint24List =
      SolidityUint24ListTypePacked.fromUint24List(closingSeconds);

    const init = InitParams.create(
      await businessHoursInstance.getInitDescriptor(),
    ).add(openingSecondsUint24List, closingSecondsUint24List);

    const correctInitTx = await businessHoursInstance.init(init.params);
    const initTimestamp = await time.latest();
    await expect(correctInitTx)
      .to.emit(businessHoursInstance, 'BusinessHoursInited')
      .withArgs(initTimestamp);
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
});
