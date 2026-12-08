import {
  ExecVariablesStruct,
  ExecVarsMetadataStruct,
  InitParamsStruct,
  PolicyHandler,
} from '@guardian-network/policy-contracts';
import { Signer } from 'ethers';
import { decodeEvaluationResultFromTx } from '../helpers';
import { IPolicyClient } from '../interfaces';

export abstract class AbstractPolicyClient implements IPolicyClient {
  constructor(
    protected adminSigner: Signer,
    protected policyHandlerInstance: PolicyHandler,
  ) {}

  protected get signer() {
    return this.adminSigner;
  }

  // note: restricted use, only in child classes
  protected setSigner(adminSigner: Signer): void {
    this.adminSigner = adminSigner;
    this.policyHandlerInstance = this.policyHandlerInstance.connect(
      this.signer,
    );
  }

  async initialize(policyConfig: InitParamsStruct): Promise<void> {
    const tx = await this.policyHandlerInstance.set(policyConfig);
    await tx.wait();
  }

  async reset(policyConfig: InitParamsStruct): Promise<void> {
    const tx = await this.policyHandlerInstance.reset(policyConfig);
    await tx.wait();
  }

  async evaluate(variables: ExecVariablesStruct[]): Promise<boolean> {
    const tx = await this.policyHandlerInstance.evaluate(variables);
    await tx.wait();

    const isActionPermitted = await decodeEvaluationResultFromTx(tx);
    return isActionPermitted;
  }

  async evaluateDryRun(variables: ExecVariablesStruct[]): Promise<boolean> {
    const isActionPermitted =
      await this.policyHandlerInstance.evaluate.staticCall(variables);

    return isActionPermitted;
  }

  async getVariablesListDecoded(): Promise<ExecVarsMetadataStruct[]> {
    const response =
      await this.policyHandlerInstance.getVariablesListDecoded.staticCall();

    const result = response.map((item) => ({
      nodeId: item.nodeId,
      nodeIndex: item.nodeIndex,
      artifactAddress: item.artifactAddress,
      descriptions: item.descriptions,
      injections: item.injections,
    }));

    return result;
  }

  async getPolicyAddress(): Promise<string> {
    return this.policyHandlerInstance.getAddress();
  }
}
