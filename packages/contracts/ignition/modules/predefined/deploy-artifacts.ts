import { buildModule } from '@nomicfoundation/hardhat-ignition/modules';
import {
  extractContractName,
  isArtifactDefinition,
  scanDirectory,
} from '../../tools';
import { IgnitionModuleResultType, IgnitionModuleType } from '../../types';

const ARTIFACTS_PATH = 'contracts/sdk/core-artifacts/';
const MODULE_ID = 'ArtifactsPredefined';

const artifactsModule: IgnitionModuleType = buildModule(MODULE_ID, (m) => {
  const deployments: IgnitionModuleResultType = {};

  const scannedAtPath = scanDirectory(ARTIFACTS_PATH);
  // pick only core-artifacts
  const contractImplementationsList =
    scannedAtPath.filter(isArtifactDefinition);

  for (const implementation of contractImplementationsList) {
    // artifact contract name (eg: DestinationNotBlacklisted)
    const artifactName = extractContractName(implementation);

    if (!artifactName) {
      throw new Error(
        `Cannot extract name from the contract implementation: ${implementation}`,
      );
    }
    // note: skipping mocked artifacts
    if (artifactName.includes('Mock')) {
      continue;
    }

    const instance = m.contract(artifactName); // deployment >>>

    // use normalized artifact name
    // deployments[toCamelCase(artifactName)] = instance;
    deployments[artifactName] = instance;
  }

  // return as raw deployments
  return deployments;
});

export default artifactsModule;
