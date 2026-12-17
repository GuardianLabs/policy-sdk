import { ContractVerifyData } from './verify/types';
import { verify as verifyContract } from './verify/verify-claims-manager';

const main = async () => {
  // PUT YOUR PARAMS AT THIS POINT
  // NOTE: PUT THAT VALUE MANUALLY
  const AndArtifactAddress = '0x2Ed1C67478de81555fDAf7B8cB30C1D4C4E52356';

  // PUT YOUR PARAMS AT THIS POINT
  const andArtifact: ContractVerifyData = {
    address: AndArtifactAddress,
    constructorArguments: [],
  };

  await verifyContract(andArtifact);

  // NOTE: PUT THAT VALUE MANUALLY
  const OrArtifactAddress = '0xBCe0DA9fA25C6a17e5e5A3571C8025432B1fFDc0';

  // PUT YOUR PARAMS AT THIS POINT
  const orArtifact: ContractVerifyData = {
    address: OrArtifactAddress,
    constructorArguments: [],
  };

  await verifyContract(orArtifact);

  // NOTE: PUT THAT VALUE MANUALLY
  const withdrawalLimitArtifactAddress =
    '0x31FE6CE86FE0320A34eaD3ebE6149F732fB90aa5';

  // PUT YOUR PARAMS AT THIS POINT
  const withdrawalLimitArtifact: ContractVerifyData = {
    address: withdrawalLimitArtifactAddress,
    constructorArguments: [],
  };

  await verifyContract(withdrawalLimitArtifact);

  // NOTE: PUT THAT VALUE MANUALLY
  const velocityLimitArtifactAddress =
    '0xaa1663A5b58fA61718e711A56EAE13D0873e8a33';

  // PUT YOUR PARAMS AT THIS POINT
  const velocityLimitArtifact: ContractVerifyData = {
    address: velocityLimitArtifactAddress,
    constructorArguments: [],
  };

  await verifyContract(velocityLimitArtifact);

  // NOTE: PUT THAT VALUE MANUALLY
  const policyHandlerFactoryArtifactAddress =
    '0xF13c97e6A8E26594CD07fd5D6B04CEd5CB6682ed';

  // PUT YOUR PARAMS AT THIS POINT
  const policyHandlerFactoryArtifact: ContractVerifyData = {
    address: policyHandlerFactoryArtifactAddress,
    constructorArguments: [],
  };

  await verifyContract(policyHandlerFactoryArtifact);

  // NOTE: PUT THAT VALUE MANUALLY
  const destinationWhitelistedArtifactAddress =
    '0x8c4404D718C7C63cc34342DB2FA3e645e5e92b01';

  // PUT YOUR PARAMS AT THIS POINT
  const destinationWhitelistedArtifact: ContractVerifyData = {
    address: destinationWhitelistedArtifactAddress,
    constructorArguments: [],
  };

  await verifyContract(destinationWhitelistedArtifact);

  // NOTE: PUT THAT VALUE MANUALLY
  const BusinessHoursValidationSimpleArtifactAddress =
    '0xd97e029069B086C8FD21205a77dbBf7B5BB35473';

  // PUT YOUR PARAMS AT THIS POINT
  const BusinessHoursValidationSimpleArtifact: ContractVerifyData = {
    address: BusinessHoursValidationSimpleArtifactAddress,
    constructorArguments: [],
  };

  await verifyContract(BusinessHoursValidationSimpleArtifact);

  // NOTE: PUT THAT VALUE MANUALLY
  const destinationNotBlacklistedArtifactAddress =
    '0xa030438069CB4C1d31177f8BB6D3406da9496122';

  // PUT YOUR PARAMS AT THIS POINT
  const destinationNotBlacklistedArtifact: ContractVerifyData = {
    address: destinationNotBlacklistedArtifactAddress,
    constructorArguments: [],
  };

  await verifyContract(destinationNotBlacklistedArtifact);
};

main().catch(console.error);
