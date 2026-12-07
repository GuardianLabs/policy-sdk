import { SignerWithAddress } from '@nomicfoundation/hardhat-ethers/signers';
import { expect } from 'chai';
import { ethers } from 'hardhat';
import { MockedExecParams } from './mocked-init-exec-arguments';
import { check } from './test-helpers';
import { ExecParams, InitParams, WithdrawalLimit } from './types';
import {
  deployWithdrawalArtifacts,
  randomUint,
  solidityDecodeSingleParam,
} from './utils';

describe('WithdrawalLimit', () => {
  let adminSigner: SignerWithAddress;
  let withdrawalLimitArtifact: WithdrawalLimit;
  const withdrawalLimit = 1000;

  before(async () => {
    [adminSigner] = await ethers.getSigners();

    ({ withdrawalLimit: withdrawalLimitArtifact } =
      await deployWithdrawalArtifacts(adminSigner));

    const init = InitParams.create(
      await withdrawalLimitArtifact.getInitDescriptor(),
      withdrawalLimit,
    );
    const tx = await withdrawalLimitArtifact.init(init.params);
    await tx.wait();
  });

  describe('successfully checked', () => {
    it('when amount is less than limit', async () => {
      const exec = ExecParams.create(
        await withdrawalLimitArtifact.getExecDescriptor(),
      ).add(withdrawalLimit - 1);

      const encodedResult = await withdrawalLimitArtifact.exec.staticCall(
        exec.params,
      );
      const isAllowed = solidityDecodeSingleParam('bool', encodedResult);
      check(isAllowed, true);
    });

    it('when amount is equal to limit', async () => {
      const exec = ExecParams.create(
        await withdrawalLimitArtifact.getExecDescriptor(),
      ).add(withdrawalLimit);

      const encodedResult = await withdrawalLimitArtifact.exec.staticCall(
        exec.params,
      );
      const isAllowed = solidityDecodeSingleParam('bool', encodedResult);
      check(isAllowed, true);
    });

    it('when amount is greater than limit', async () => {
      const exec = ExecParams.create(
        await withdrawalLimitArtifact.getExecDescriptor(),
      ).add(withdrawalLimit + 1);

      const encodedResult = await withdrawalLimitArtifact.exec.staticCall(
        exec.params,
      );
      const isAllowed = solidityDecodeSingleParam('bool', encodedResult);
      check(isAllowed, false);
    });
  });

  describe('failure', () => {
    it('when incorrect exec params supplied', async () => {
      const exec = MockedExecParams.make({
        argsCount: 2,
        defaultValue: randomUint(),
      });

      await expect(
        withdrawalLimitArtifact.exec.staticCall(exec.params),
      ).to.be.revertedWith('PD-001');
    });
  });
});
