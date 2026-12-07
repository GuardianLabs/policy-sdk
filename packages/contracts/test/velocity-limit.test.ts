import { SignerWithAddress } from '@nomicfoundation/hardhat-ethers/signers';
import { time } from '@nomicfoundation/hardhat-toolbox/network-helpers';
import { expect } from 'chai';
import { ethers } from 'hardhat';
import { MockedExecParams } from './mocked-init-exec-arguments';
import { check } from './test-helpers';
import { ExecParams, InitParams, VelocityLimit } from './types';
import {
  deployVelocityArtifacts,
  randomUint,
  solidityDecodeSingleParam,
} from './utils';

describe.only('VelocityLimit', () => {
  let adminSigner: SignerWithAddress;
  let velocityLimitArtifact: VelocityLimit;
  const velocityLimit = 1000;
  const durationInDays = 7;
  const secondsInDay = 24 * 60 * 60;

  // note: state is clean between tests
  beforeEach(async () => {
    [adminSigner] = await ethers.getSigners();

    ({ velocityLimit: velocityLimitArtifact } =
      await deployVelocityArtifacts(adminSigner));

    const init = InitParams.create(
      await velocityLimitArtifact.getInitDescriptor(),
      velocityLimit,
      durationInDays,
    );
    const tx = await velocityLimitArtifact.init(init.params);
    await tx.wait();
  });

  describe('limit checks', () => {
    it('success when single amount is within limit', async () => {
      const exec = ExecParams.create(
        await velocityLimitArtifact.getExecDescriptor(),
      ).add(500);

      const encodedResult = await velocityLimitArtifact.exec.staticCall(
        exec.params,
      );
      const isAllowed = solidityDecodeSingleParam('bool', encodedResult);
      check(isAllowed, true);
    });

    it('success when multiple amounts stay within rolling limit', async () => {
      const firstExec = ExecParams.create(
        await velocityLimitArtifact.getExecDescriptor(),
      ).add(400);
      // note: 400 is ok; 600 is left
      await (await velocityLimitArtifact.exec(firstExec.params)).wait();

      const secondExec = ExecParams.create(
        await velocityLimitArtifact.getExecDescriptor(),
      ).add(500);
      // note: 500 is ok; 100 is left, but is static call instead of real tx (600 is left)
      const encodedResult = await velocityLimitArtifact.exec.staticCall(
        secondExec.params,
      );
      const isAllowed = solidityDecodeSingleParam('bool', encodedResult);
      check(isAllowed, true);
    });

    it('success when previous amounts expire after duration passes', async () => {
      const firstExec = ExecParams.create(
        await velocityLimitArtifact.getExecDescriptor(),
      ).add(velocityLimit);
      // note: adding 1000 (new state)
      await (await velocityLimitArtifact.exec(firstExec.params)).wait();

      const durationInSeconds = durationInDays * secondsInDay;
      // note: jump forward in time by 1 week
      await time.increase(durationInSeconds + 1);

      const secondExec = ExecParams.create(
        await velocityLimitArtifact.getExecDescriptor(),
      ).add(velocityLimit);
      // note: adding 1000 againg after week is passed
      const encodedResult = await velocityLimitArtifact.exec.staticCall(
        secondExec.params,
      );
      const isAllowed = solidityDecodeSingleParam('bool', encodedResult);
      check(isAllowed, true);
    });

    it('unsucessfully checked when amount exceeds remaining rolling limit', async () => {
      const firstExec = ExecParams.create(
        await velocityLimitArtifact.getExecDescriptor(),
      ).add(velocityLimit);
      // note: adding 1000 (new state)
      await (await velocityLimitArtifact.exec(firstExec.params)).wait();

      const secondExec = ExecParams.create(
        await velocityLimitArtifact.getExecDescriptor(),
      ).add(1);
      // note: add the amount that makes a total value exceeded the weekly velocity limit
      const encodedResult = await velocityLimitArtifact.exec.staticCall(
        secondExec.params,
      );
      const isAllowed = solidityDecodeSingleParam('bool', encodedResult);
      check(isAllowed, false);
    });
  });

  describe('failure', () => {
    it('throws an error when incorrect exec params supplied', async () => {
      const exec = MockedExecParams.make({
        argsCount: 2,
        defaultValue: randomUint(),
      });

      await expect(
        velocityLimitArtifact.exec.staticCall(exec.params),
      ).to.be.revertedWith('PD-001');
    });
  });
});
