import { KnownPolicyFactoriesType, SupportedNetworkIdEnum } from '../types';

// todo: add polygon-mainnet, base-sepolia as hardcoded addresses
const knownPolicyFactories: KnownPolicyFactoriesType = {
  [SupportedNetworkIdEnum.amoy]: '0x60854C6cCF5a30c55CaD9ac1323D5499EC1fAFa1',
  [SupportedNetworkIdEnum.baseMainnet]:
    '0x7eD5C34B32F5BC9DDB77c5826B1Ce7d96318EdDe',
  [SupportedNetworkIdEnum.baseSepolia]:
    '0xF13c97e6A8E26594CD07fd5D6B04CEd5CB6682ed',
};

export const getKnownPolicyFactories = (): KnownPolicyFactoriesType => {
  return structuredClone(knownPolicyFactories);
};
