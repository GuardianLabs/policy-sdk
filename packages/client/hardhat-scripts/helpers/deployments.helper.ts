import hre from 'hardhat';
import { PolicyHandlerFactoryDeployer } from '../../ignition';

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
