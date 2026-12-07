import { SignerWithAddress } from '@nomicfoundation/hardhat-ethers/signers';
import { expect } from 'chai';
import { ethers } from 'hardhat';
import { MockedExecParams } from './mocked-init-exec-arguments';
import { check } from './test-helpers';
import {
  DestinationNotBlacklisted,
  DestinationWhitelisted,
  ExecParams,
  InitParams,
  SolidityAddressType,
  SolidityBytesType,
} from './types';
import {
  deployDestinationArtifacts,
  randomEthAddress,
  randomHex,
  solidityDecodeSingleParam,
  solidityEncode,
} from './utils';

describe('Tx Destination', () => {
  let adminSigner: SignerWithAddress;
  let destinationWhitelistedArtifact: DestinationWhitelisted;
  let destinationNotBlacklistedArtifact: DestinationNotBlacklisted;

  before(async () => {
    [adminSigner] = await ethers.getSigners();

    ({
      destinationBlacklist: destinationNotBlacklistedArtifact,
      destinationWhitelist: destinationWhitelistedArtifact,
    } = await deployDestinationArtifacts(adminSigner));
  });

  describe('Whtelisted destination', () => {
    let whitelistedDestinations: string[] = [];
    let prohibitedAddress: string;

    before(async () => {
      prohibitedAddress = randomEthAddress();
      whitelistedDestinations.push(
        randomEthAddress(),
        randomEthAddress(),
        randomEthAddress(),
        randomEthAddress(),
      );

      const encodedList = solidityEncode(
        ['address[]'],
        [whitelistedDestinations],
      );
      const serializedList = SolidityBytesType.create(encodedList);

      const init = InitParams.create(
        await destinationWhitelistedArtifact.getInitDescriptor(),
        serializedList,
      );
      const tx = await destinationWhitelistedArtifact.init(init.params);
      await tx.wait();
    });

    describe('successfully checked', () => {
      it('when destination is whitelisted', async () => {
        const whitelistedDestination = SolidityAddressType.create(
          whitelistedDestinations[0],
        );
        const exec = ExecParams.create(
          await destinationWhitelistedArtifact.getExecDescriptor(),
          whitelistedDestination,
        );

        const encodedResult =
          await destinationWhitelistedArtifact.exec.staticCall(exec.params);
        const isWhitelisted = solidityDecodeSingleParam('bool', encodedResult);
        check(isWhitelisted, true);
      });

      it('when destination is not whitelisted', async () => {
        const notWhitelistedDestination =
          SolidityAddressType.create(prohibitedAddress);
        const exec = ExecParams.create(
          await destinationWhitelistedArtifact.getExecDescriptor(),
          notWhitelistedDestination,
        );

        const encodedResult =
          await destinationWhitelistedArtifact.exec.staticCall(exec.params);
        const isWhitelisted = solidityDecodeSingleParam('bool', encodedResult);
        check(isWhitelisted, false);
      });
    });

    describe('failure', () => {
      it('when incorrect exec params supplied', async () => {
        const exec = MockedExecParams.make({
          argsCount: 2,
          defaultValue: SolidityBytesType.create(randomHex()),
        });

        await expect(
          destinationWhitelistedArtifact.exec.staticCall(exec.params),
        ).to.be.revertedWith('PD-001');
      });
    });
  });

  describe('Blacklisted destination', () => {
    let blacklistedDestinations: string[] = [];
    let notBlacklistedAddress: string;

    before(async () => {
      notBlacklistedAddress = randomEthAddress();
      blacklistedDestinations.push(
        randomEthAddress(),
        randomEthAddress(),
        randomEthAddress(),
        randomEthAddress(),
      );

      const encodedList = solidityEncode(
        ['address[]'],
        [blacklistedDestinations],
      );
      const serializedList = SolidityBytesType.create(encodedList);

      const init = InitParams.create(
        await destinationNotBlacklistedArtifact.getInitDescriptor(),
        serializedList,
      );
      const tx = await destinationNotBlacklistedArtifact.init(init.params);
      await tx.wait();
    });

    describe('successfully checked', () => {
      it('when destination is blacklisted', async () => {
        const blacklistedDestination = SolidityAddressType.create(
          blacklistedDestinations[0],
        );
        const exec = ExecParams.create(
          await destinationNotBlacklistedArtifact.getExecDescriptor(),
          blacklistedDestination,
        );

        const encodedResult =
          await destinationNotBlacklistedArtifact.exec.staticCall(exec.params);
        // note: returns false which means address is in blacklist
        const isNotBlacklisted = solidityDecodeSingleParam(
          'bool',
          encodedResult,
        );
        check(isNotBlacklisted, false);
      });

      it('when destination is not blacklisted', async () => {
        const notBlacklistedDestination = SolidityAddressType.create(
          notBlacklistedAddress,
        );
        const exec = ExecParams.create(
          await destinationNotBlacklistedArtifact.getExecDescriptor(),
          notBlacklistedDestination,
        );

        const encodedResult =
          await destinationNotBlacklistedArtifact.exec.staticCall(exec.params);
        // note: returns true which means address in not in blacklist
        const isNotBlacklisted = solidityDecodeSingleParam(
          'bool',
          encodedResult,
        );
        check(isNotBlacklisted, true);
      });
    });

    describe('failure', () => {
      it('when incorrect exec params supplied', async () => {
        const exec = MockedExecParams.make({
          argsCount: 2,
          defaultValue: SolidityBytesType.create(randomHex()),
        });

        await expect(
          destinationNotBlacklistedArtifact.exec.staticCall(exec.params),
        ).to.be.revertedWith('PD-001');
      });
    });
  });
});
