import { buildModule } from '@nomicfoundation/hardhat-ignition/modules';
import { IgnitionModuleType } from '../../types';

const MODULE_ID = 'PolicyHandlerFactory';

const policyFactoryModule: IgnitionModuleType = buildModule(MODULE_ID, (m) => {
  const policyFactory = m.contract('PolicyHandlerFactory');

  return { policyFactory };
});

export default policyFactoryModule;
