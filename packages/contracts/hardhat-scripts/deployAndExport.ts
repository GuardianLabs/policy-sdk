import { deployInstances } from './helpers';
import { exportAllAtAnyNetwork } from './tools';

const main = async () => {
  await deployInstances();
  await exportAllAtAnyNetwork();
};

main().catch(console.error);
