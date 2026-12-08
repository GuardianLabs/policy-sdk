import { faker } from '@faker-js/faker';
import { Contract } from 'ethers';
import { writeFile } from 'fs/promises';
import hre, { ethers } from 'hardhat';
import { join } from 'path';
import {
  ArtifactsModuleDeployer,
  PolicyHandlerFactoryDeployer,
} from '../../ignition';
import { PolicyHandlerFactory } from '../../src/typechain';
import { deployCoreArtifacts, deployPolicyFactory } from './deployments.helper';

const createUniqueId = (chainId: number | string) => {
  return `chain-${chainId}-${faker.string.uuid()}`;
};

const writeDeploymentId = async (
  chainId: string | number,
  deploymentId: string,
) => {
  if (31337 == chainId) return;
  await writeFile(
    join(__dirname, `../../scripts/deployments-id/${chainId}.json`),
    JSON.stringify({ lastDeploymentId: deploymentId }),
  );
};

const loggedModules = [PolicyHandlerFactoryDeployer, ArtifactsModuleDeployer];

export const deployInstances = async (isLogging: boolean = true) => {
  const instances: Map<string, Contract> = new Map();

  const [{ address: defaultSender }] = await ethers.getSigners();

  const chainId = hre.network.config.chainId ?? 'chainIdNotProvided'; // note: chain id always has to be provided under regular circumstances
  const deploymentId = createUniqueId(chainId);

  const { policyHandlerFactory } = await deployPolicyFactory(
    defaultSender,
    deploymentId,
  );

  const policyHandlerFactoryInstance =
    policyHandlerFactory as any as PolicyHandlerFactory;

  instances.set('PolicyHandlerFactory', policyHandlerFactory);

  const { deploymentResult } = await deployCoreArtifacts(
    defaultSender,
    deploymentId,
  );

  deploymentResult.forEach(({ name, value }) => {
    instances.set(name, value);
  });

  // results
  if (isLogging) {
    const deploymentsStringified: string[] = [];

    for (const [key, instance] of instances) {
      const stringified = `\n${key}: ${await instance.getAddress()}`;
      deploymentsStringified.push(stringified);
    }

    console.log(
      [
        `The deploy of modules "${loggedModules.map(({ id }) => id).join(', ')}" is ready.`,
        'The following contracts are deployed:',
        deploymentsStringified,
        `\n`,
        `(deployment-id: ${deploymentId})`,
      ].join('\n'),
    );
  }

  await writeDeploymentId(chainId, deploymentId);
  return {
    policyHandlerFactoryInstance,
    artifacts: deploymentResult,
    deploymentId,
  };
};
