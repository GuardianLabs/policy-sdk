import { Signer } from 'ethers';
import {
  PolicyHandlerFactory,
  PolicyHandlerFactory__factory,
} from '../typechain';
import { KnownPolicyFactoriesType } from '../types';

export const getFactoryInstance = async (
  signer: Signer,
  knownFactories: KnownPolicyFactoriesType,
): Promise<PolicyHandlerFactory> => {
  const networkInfog = await signer.provider?.getNetwork();
  if (!networkInfog) throw new Error(`Signer has no viable provider`);

  const chainId = Number(networkInfog.chainId);

  const factoryAddress = retrieveFactoryAddress(chainId, knownFactories);

  return PolicyHandlerFactory__factory.connect(factoryAddress, signer);
};

const retrieveFactoryAddress = (
  chainId: number,
  knownFactories: KnownPolicyFactoriesType,
): string => {
  const factoryAddress = knownFactories[chainId];

  if (!!factoryAddress) return factoryAddress;

  throw new Error(
    `No deployer onchain instance exists for the required chain-id: ${chainId}`,
  );
};
