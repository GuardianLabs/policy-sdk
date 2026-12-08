import { defaultAbiCoder } from '@guardian-network/shared';
import { anyValue } from '@nomicfoundation/hardhat-chai-matchers/internal/withArgs';
import { SignerWithAddress } from '@nomicfoundation/hardhat-ethers/signers';
import { expect } from 'chai';
import { ContractTransactionResponse } from 'ethers';
import { ethers } from 'hardhat';
import { check, checkNotEqual } from './test-helpers';
import { findMatchingEventArgs } from './test-helpers/events-helper';
import { getId } from './test-helpers/random-helper';
import {
  EqualUint__factory,
  InitParamsStruct,
  NodeInitDataStruct,
  PolicyHandler,
  PolicyHandlerFactory,
  PolicyHandlerFactory__factory,
  PolicyHandler__factory,
} from './types';

describe('PolicyHandlerFactory', () => {
  let factory: PolicyHandlerFactory;
  let deployer: SignerWithAddress;
  let admin: SignerWithAddress;
  let stranger: SignerWithAddress;

  let nodeId: string;
  let initParams: InitParamsStruct;

  // note: reads address of the freshly deployed policy from the 'PolicyDeployed' event
  const getDeployedPolicyAddress = async (
    tx: ContractTransactionResponse,
  ): Promise<string> => {
    const receipt = (await ethers.provider.getTransactionReceipt(tx.hash))!;

    const [policyAddress] = findMatchingEventArgs(
      factory.interface,
      factory.getEvent('PolicyDeployed').getFragment(),
      receipt.logs,
    );

    return policyAddress;
  };

  const connectPolicy = (
    policyAddress: string,
    signer: SignerWithAddress,
  ): PolicyHandler => PolicyHandler__factory.connect(policyAddress, signer);

  before(async () => {
    [deployer, admin, stranger] = await ethers.getSigners();

    // note: step 1. deploy the factory itself
    factory = await new PolicyHandlerFactory__factory(deployer).deploy();
    await factory.waitForDeployment();

    // note: step 2. deploy simplest stateless artifact (EqualUint)
    const equalUint = await new EqualUint__factory(deployer).deploy();
    await equalUint.waitForDeployment();

    // note: step 3. prepare minimal one-node policy: `7 == 7`
    nodeId = ethers.id(getId());
    const encoded = defaultAbiCoder.encode(['uint256'], [7n]);

    const nodes: NodeInitDataStruct[] = [
      {
        id: nodeId,
        initData: '0x',
        needsInitialization: false,
        artifactAddress: await equalUint.getAddress(),
        argsCount: 2n,
        substitutedExecArgs: [],
        constantExecArgs: [
          { value: encoded, index: 0n },
          { value: encoded, index: 1n },
        ],
        variableExecArgs: [],
        injections: [],
      },
    ];

    initParams = {
      nodes,
      rootNode: nodeId,
    };
  });

  describe('deploy', () => {
    it('should deploy policy handler and emit PolicyDeployed event', async () => {
      const tx = await factory.deploy(admin.address);
      await expect(tx).to.emit(factory, 'PolicyDeployed').withArgs(anyValue);

      const policyAddress = await getDeployedPolicyAddress(tx);

      // note: there is a contract code at the address emitted in the event
      check((await ethers.provider.getCode(policyAddress)).length > 0, true);
      checkNotEqual(await ethers.provider.getCode(policyAddress), '0x');
    });

    it('should return the same address as the one emitted in the event', async () => {
      // note: the factory nonce is not changed between the static call and the actual call,
      // so the predicted address is equal to the deployed one
      const predictedAddress = await factory.deploy.staticCall(admin.address);

      const tx = await factory.deploy(admin.address);

      await expect(tx)
        .to.emit(factory, 'PolicyDeployed')
        .withArgs(predictedAddress);
      check(await getDeployedPolicyAddress(tx), predictedAddress);
    });

    it('should make supplied admin (not the factory or caller) the owner of the policy', async () => {
      const tx = await factory.deploy(admin.address);
      const policy = connectPolicy(await getDeployedPolicyAddress(tx), admin);

      check(await policy.isAdmin(deployer.address), false);
      check(await policy.isAdmin(await factory.getAddress()), false);
      check(await policy.isAdmin(admin.address), true);
    });

    it('should deploy not configured policy that can be configured by the admin only', async () => {
      const tx = await factory.deploy(admin.address);
      const policyAddress = await getDeployedPolicyAddress(tx);

      const adminPolicy = connectPolicy(policyAddress, admin);
      const strangerPolicy = connectPolicy(policyAddress, stranger);

      // note: policy is not initialized yet
      await expect(adminPolicy.getVariablesListDecoded()).to.be.revertedWith(
        'T-005',
      );

      // note: only admin is allowed to configure the policy
      await expect(strangerPolicy.set(initParams)).to.be.revertedWith('A-006');

      await expect(adminPolicy.set(initParams))
        .to.emit(adminPolicy, 'Set')
        .withArgs(nodeId, 1n);
      check((await adminPolicy.getVariablesListDecoded()).length, 0);
    });

    it('should deploy a separate policy instance on every call', async () => {
      const firstTx = await factory.deploy(admin.address);
      const secondTx = await factory.deploy(admin.address);

      checkNotEqual(
        await getDeployedPolicyAddress(firstTx),
        await getDeployedPolicyAddress(secondTx),
      );
    });

    it('should revert when admin is zero address', async () => {
      await expect(factory.deploy(ethers.ZeroAddress)).to.be.revertedWith(
        'O-003',
      );
    });
  });

  describe('deployAndConfigure', () => {
    it('should deploy and configure policy in a single transaction', async () => {
      const tx = await factory.deployAndConfigure(admin.address, initParams);
      await expect(tx).to.emit(factory, 'PolicyDeployed').withArgs(anyValue);

      const policy = connectPolicy(await getDeployedPolicyAddress(tx), admin);

      // note: the 'Set' event is emitted by the policy itself (configured by the factory)
      await expect(tx).to.emit(policy, 'Set').withArgs(nodeId, 1n);

      // note: policy is already initialized
      const vars = await policy.getVariablesListDecoded();
      check(vars.length, 0);
    });

    it('should return the same address as the one emitted in the event', async () => {
      const predictedAddress = await factory.deployAndConfigure.staticCall(
        admin.address,
        initParams,
      );

      const tx = await factory.deployAndConfigure(admin.address, initParams);

      await expect(tx)
        .to.emit(factory, 'PolicyDeployed')
        .withArgs(predictedAddress);
    });

    it('should hand over the ownership from the factory to the supplied admin', async () => {
      const tx = await factory.deployAndConfigure(admin.address, initParams);
      const policy = connectPolicy(await getDeployedPolicyAddress(tx), admin);

      check(await policy.isAdmin(admin.address), true);
      // note: factory is only a temporary admin, and does not keep control over the policy
      check(await policy.isAdmin(await factory.getAddress()), false);
      check(await policy.isAdmin(deployer.address), false);
    });

    it('should deploy policy which is ready to be evaluated by the admin only', async () => {
      const tx = await factory.deployAndConfigure(admin.address, initParams);
      const policyAddress = await getDeployedPolicyAddress(tx);

      const adminPolicy = connectPolicy(policyAddress, admin);
      const strangerPolicy = connectPolicy(policyAddress, stranger);

      await expect(strangerPolicy.evaluate([])).to.be.revertedWith('A-006');

      await expect(adminPolicy.evaluate([]))
        .to.emit(adminPolicy, 'Evaluated')
        .withArgs(true, nodeId);
    });

    it('should not allow to set already configured policy again', async () => {
      const tx = await factory.deployAndConfigure(admin.address, initParams);
      const policy = connectPolicy(await getDeployedPolicyAddress(tx), admin);

      await expect(policy.set(initParams)).to.be.revertedWith('T-004');
    });

    it('should revert when policy nodes list is empty', async () => {
      const emptyParams: InitParamsStruct = {
        nodes: [],
        rootNode: ethers.ZeroHash,
      };

      await expect(
        factory.deployAndConfigure(admin.address, emptyParams),
      ).to.be.revertedWith('T-006');
    });

    it('should revert when root node is not among supplied nodes', async () => {
      const wrongRootParams: InitParamsStruct = {
        nodes: initParams.nodes,
        rootNode: ethers.id(getId()),
      };

      await expect(
        factory.deployAndConfigure(admin.address, wrongRootParams),
      ).to.be.revertedWith('DAGV-003');
    });

    it('should revert when admin is zero address', async () => {
      // note: configuration is applied successfully, but the ownership hand-over fails;
      // the whole transaction is reverted, so no policy is left half-configured
      await expect(
        factory.deployAndConfigure(ethers.ZeroAddress, initParams),
      ).to.be.revertedWith('O-003');
    });
  });
});
