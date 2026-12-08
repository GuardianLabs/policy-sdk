import {
  ExecVariablesStruct,
  ExecVarsMetadataStruct,
  InitParamsStruct,
  PolicyHandler,
} from '@guardian-network/policy-contracts';
import { Signer, TransactionRequest } from 'ethers';
import { FeeDataEip1559 } from '../types';

export interface IFeeProvider {
  getFeeData(): Promise<FeeDataEip1559>;
}

export interface IBalanceValidator {
  validateSenderBalance: (
    signer: Signer,
    tx: TransactionRequest,
  ) => Promise<void>;
}

export interface IAdminAccessValidator {
  validateAdminAccess(
    adminAddress: string,
    policyHandlerInstance: PolicyHandler,
  ): Promise<void>;
}

export type IValidator = IAdminAccessValidator & IBalanceValidator;

// matches IPolicyHandler of solidity 'packages/contracts/contracts/sdk/Interfaces.sol' but uses different method names
export interface IPolicyClient {
  initialize: (policyConfig: InitParamsStruct) => Promise<void>;
  reset: (policyConfig: InitParamsStruct) => Promise<void>;
  evaluate: (variables: ExecVariablesStruct[]) => Promise<boolean>;
  evaluateDryRun: (variables: ExecVariablesStruct[]) => Promise<boolean>;
  getPolicyAddress: () => Promise<string>;
  getVariablesListDecoded: () => Promise<ExecVarsMetadataStruct[]>;
}
