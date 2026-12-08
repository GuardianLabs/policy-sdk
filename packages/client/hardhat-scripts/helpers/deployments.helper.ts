import hre from 'hardhat';
import { PolicyHandlerFactoryDeployer } from '../../ignition';

export const deployPolicyFactory = async (defaultSender: string) => {
  const { policyFactory } = await hre.ignition.deploy(
    PolicyHandlerFactoryDeployer,
    {
      defaultSender,
    },
  );

  return { policyHandlerFactory: policyFactory };
};
