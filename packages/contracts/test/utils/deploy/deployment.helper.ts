import { SignerWithAddress } from '@nomicfoundation/hardhat-ethers/signers';
import { Wallet } from 'ethers';
import { TimezoneOffset } from '../../business-hours';
import {
  AND__factory,
  ApprovalFlow__factory,
  BasicTimeSource__factory,
  BusinessHoursValidation,
  BusinessHoursValidation__factory,
  BusinessHoursValidationSimple,
  BusinessHoursValidationSimple__factory,
  ContainerDAG,
  ContainerDAG__factory,
  CreditScore,
  CreditScore__factory,
  DestinationNotBlacklisted__factory,
  DestinationWhitelisted__factory,
  EIP712PayloadHasherArtifact__factory,
  EqualAddress__factory,
  EqualBytes__factory,
  EqualString__factory,
  EqualUint__factory,
  GteUint__factory,
  GtUint__factory,
  IsDividableUint__factory,
  Keccak256String__factory,
  Keccak256Uint__factory,
  LteUint__factory,
  LtUint__factory,
  NOT__factory,
  OR__factory,
  PolicyHandler__factory,
  TrustedTimezoneOffsetSource,
  TrustedTimezoneOffsetSource__factory,
  VelocityLimit__factory,
  WithdrawalLimit__factory,
  XOR__factory,
} from '../../types';

type SupportedDeployments =
  | AND__factory
  | OR__factory
  | NOT__factory
  | BusinessHoursValidation__factory
  | XOR__factory
  | Keccak256Uint__factory
  | Keccak256String__factory
  | GteUint__factory
  | EqualAddress__factory
  | IsDividableUint__factory
  | LteUint__factory
  | LtUint__factory
  | EqualBytes__factory
  | EqualString__factory
  | GtUint__factory
  | EqualUint__factory
  | BasicTimeSource__factory
  | BusinessHoursValidation__factory
  | BusinessHoursValidationSimple__factory
  | DestinationWhitelisted__factory
  | DestinationNotBlacklisted__factory
  | WithdrawalLimit__factory
  | VelocityLimit__factory
  | ApprovalFlow__factory
  | EIP712PayloadHasherArtifact__factory
  | ContainerDAG__factory
  | CreditScore__factory;

export const deployArtifacts = async (
  deploySigner: SignerWithAddress | Wallet,
) => {
  const and = await deployWithFactory(new AND__factory(deploySigner));
  const or = await deployWithFactory(new OR__factory(deploySigner));
  const not = await deployWithFactory(new NOT__factory(deploySigner));
  const xor = await deployWithFactory(new XOR__factory(deploySigner));
  const keccak256Uint = await deployWithFactory(
    new Keccak256Uint__factory(deploySigner),
  );
  const keccak256String = await deployWithFactory(
    new Keccak256String__factory(deploySigner),
  );
  const gteUint = await deployWithFactory(new GteUint__factory(deploySigner));
  const equalAddresses = await deployWithFactory(
    new EqualAddress__factory(deploySigner),
  );
  const isDividiableUint = await deployWithFactory(
    new IsDividableUint__factory(deploySigner),
  );
  const ltUint = await deployWithFactory(new LtUint__factory(deploySigner));
  const gtUint = await deployWithFactory(new GtUint__factory(deploySigner));
  const lteUint = await deployWithFactory(new LteUint__factory(deploySigner));
  const equalUint = await deployWithFactory(
    new EqualUint__factory(deploySigner),
  );
  const equalString = await deployWithFactory(
    new EqualString__factory(deploySigner),
  );
  const equalBytes = await deployWithFactory(
    new EqualBytes__factory(deploySigner),
  );
  const currentTimestamp = await deployWithFactory(
    new BasicTimeSource__factory(deploySigner),
  );
  const businessHours = await deployWithFactory(
    new BusinessHoursValidation__factory(deploySigner),
  );
  const destinationWhitelist = await deployWithFactory(
    new DestinationWhitelisted__factory(deploySigner),
  );
  const destinationBlacklist = await deployWithFactory(
    new DestinationNotBlacklisted__factory(deploySigner),
  );
  const businessHoursSimple = await deployWithFactory(
    new BusinessHoursValidationSimple__factory(deploySigner),
  );
  const withdrawalLimit = await deployWithFactory(
    new WithdrawalLimit__factory(deploySigner),
  );
  const velocityLimit = await deployWithFactory(
    new VelocityLimit__factory(deploySigner),
  );
  const approvalFlow = await deployWithFactory(
    new ApprovalFlow__factory(deploySigner),
  );
  const payloadHasher = await deployWithFactory(
    new EIP712PayloadHasherArtifact__factory(deploySigner),
  );

  return {
    and,
    or,
    not,
    keccak256Uint,
    xor,
    keccak256String,
    isDividiableUint,
    gteUint,
    equalAddresses,
    ltUint,
    lteUint,
    gtUint,
    equalUint,
    equalString,
    equalBytes,
    currentTimestamp,
    destinationWhitelist,
    destinationBlacklist,
    withdrawalLimit,
    velocityLimit,
    businessHours,
    approvalFlow,
    businessHoursSimple,
    payloadHasher,
  };
};

const deployWithFactory = async <
  T extends SupportedDeployments,
  R extends Awaited<ReturnType<T['deploy']>>,
>(
  factory: T,
): Promise<R> => {
  const instance = await factory.deploy();
  await instance.waitForDeployment();

  return instance as R;
};

export const deployPayloadHasher = async (deploySigner: SignerWithAddress) => {
  const payloadHasher = await deployWithFactory(
    new EIP712PayloadHasherArtifact__factory(deploySigner),
  );
  return {
    payloadHasher,
  };
};

// an explicit deploy-helper (just in case)
export const deployApprovalFlowInstance = async (
  deploySigner: SignerWithAddress,
) => {
  const approvalFlow = await deployWithFactory(
    new ApprovalFlow__factory(deploySigner),
  );
  return {
    approvalFlow,
  };
};

export const deployDestinationArtifacts = async (
  deploySigner: SignerWithAddress,
) => {
  const destinationWhitelist = await deployWithFactory(
    new DestinationWhitelisted__factory(deploySigner),
  );
  const destinationBlacklist = await deployWithFactory(
    new DestinationNotBlacklisted__factory(deploySigner),
  );
  return {
    destinationWhitelist,
    destinationBlacklist,
  };
};

export const deployWithdrawalArtifacts = async (
  deploySigner: SignerWithAddress,
) => {
  const withdrawalLimit = await deployWithFactory(
    new WithdrawalLimit__factory(deploySigner),
  );
  return {
    withdrawalLimit,
  };
};

export const deployVelocityArtifacts = async (
  deploySigner: SignerWithAddress,
) => {
  const velocityLimit = await deployWithFactory(
    new VelocityLimit__factory(deploySigner),
  );
  return {
    velocityLimit,
  };
};

export const deployBusinessHoursSimpleArtifact = async (
  deploySigner: SignerWithAddress,
) => {
  const businessHoursSimple = await deployWithFactory(
    new BusinessHoursValidationSimple__factory(deploySigner),
  );
  return {
    businessHoursSimple,
  };
};

export const deployDagContainer = async (
  deploySigner: SignerWithAddress,
): Promise<ContainerDAG> => {
  // DAGConatiner
  return deployWithFactory(new ContainerDAG__factory(deploySigner));
};

export const deployCreditScore = async (
  deploySigner: SignerWithAddress,
): Promise<CreditScore> => {
  // CreditScore
  return deployWithFactory(new CreditScore__factory(deploySigner));
};

export const deployBusinessHoursContracts = async (
  deploySigner: SignerWithAddress,
  defaultOffsetParams?: TimezoneOffset,
): Promise<{
  trustedTimezoneSource: TrustedTimezoneOffsetSource;
  businessHours: BusinessHoursValidation;
}> => {
  const timezoneFactory = new TrustedTimezoneOffsetSource__factory(
    deploySigner,
  );
  const timezoneInstance = await timezoneFactory.deploy(deploySigner.address);
  await timezoneInstance.waitForDeployment();

  // set the offset-params if default params are supplied
  if (!!defaultOffsetParams) {
    const tx = await timezoneInstance.supplyTimezoneOffset(
      ...defaultOffsetParams,
    );
    await tx.wait();
  }

  // can go this way since 'BusinessHoursValidation' excludes constructor method
  const businessHoursInstance = await deployWithFactory(
    new BusinessHoursValidation__factory(deploySigner),
  );

  return {
    trustedTimezoneSource: timezoneInstance,
    businessHours: businessHoursInstance,
  };
};

// an explicit deploy-helper (just in case)
export const deployBusinessHoursInstance = async (
  deploySigner: SignerWithAddress,
): Promise<BusinessHoursValidation> => {
  return deployWithFactory(new BusinessHoursValidation__factory(deploySigner));
};

export const deployBusinessHoursSimple = async (
  deploySigner: SignerWithAddress,
): Promise<BusinessHoursValidationSimple> => {
  return deployWithFactory(
    new BusinessHoursValidationSimple__factory(deploySigner),
  );
};

export const deployPolicyHandlerFactoryAndArtifacts = async (
  deploySigner: SignerWithAddress,
) => {
  const PolicyHandlerFactory = new PolicyHandler__factory(deploySigner);
  const adminUser = deploySigner.address;
  const PolicyHandlerFactoryInstance =
    await PolicyHandlerFactory.deploy(adminUser);
  await PolicyHandlerFactoryInstance.waitForDeployment();

  return {
    PolicyHandlerFactoryInstance,
  };
};

export const deployPolicyHandlerAndArtifacts = async (
  deploySigner: SignerWithAddress,
) => {
  const artifacts = await deployArtifacts(deploySigner);

  const PolicyHandlerFactory = new PolicyHandler__factory(deploySigner);
  const adminUser = deploySigner.address;
  const PolicyHandlerInstance = await PolicyHandlerFactory.deploy(adminUser);
  await PolicyHandlerInstance.waitForDeployment();

  return {
    PolicyHandlerInstance,
    ...artifacts,
  };
};
