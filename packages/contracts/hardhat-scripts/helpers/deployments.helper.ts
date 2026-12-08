import { Contract } from 'ethers';
import hre from 'hardhat';
import {
  ArtifactsModuleDeployer,
  PolicyHandlerFactoryDeployer,
} from '../../ignition';

// type ArtifactsDeployModule1 = {
//   value: string
// }

// const records: { typeName: string, address: string, objectValue: any }[] = [
//   { typeName: 'PolicyHandlerFactoryDeployer1', address: '0x1013DaE4157501b7E02F3fcDDFcB7013e6Ea93Cf', objectValue: {<...params>}},
//   { typeName: 'MyType1', address: '0xdeb1c44C1888477f9fe08e82487FEf3CB469BDA0', objectValue: {<...params>}},
//   { typeName: 'ArtifactsDeployModule1', address: '0x1013DaE4157501b7E02F3fcDDFcB7013e6Ea93Cf', objectValue: {<...params>}},
// ];

export const deployPolicyFactory = async (
  defaultSender: string,
  deploymentId: string,
) => {
  const { policyFactory } = await hre.ignition.deploy(
    PolicyHandlerFactoryDeployer,
    {
      defaultSender,
      deploymentId,
    },
  );

  return { policyHandlerFactory: policyFactory };
};

export const deployCoreArtifacts = async (
  defaultSender: string,
  deploymentId: string,
) => {
  const deployments = await hre.ignition.deploy(ArtifactsModuleDeployer, {
    defaultSender,
    deploymentId,
  });

  const deploymentResult: { name: string; value: Contract }[] = [];

  for (const name of Object.keys(deployments)) {
    const instance = deployments[name];
    deploymentResult.push({ name, value: instance });
    // const stringified = `\n${name}: ${await instance.getAddress()}`;
    // console.log(stringified);
    // deploymentsStringified.push(stringified);
  }

  return { deploymentResult };
};
