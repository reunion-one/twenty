import { Injectable } from '@nestjs/common';

import { isDefined } from 'twenty-shared/utils';

import { type WorkspaceAuthContext } from 'src/engine/core-modules/auth/types/workspace-auth-context.type';
import { getAuthContextApplication } from 'src/engine/core-modules/auth/utils/get-auth-context-application.util';
import { CoreWorkflowAccessService } from 'src/engine/core-modules/workflow/services/core-workflow-access.service';
import { CoreWorkflowTriggerService } from 'src/engine/core-modules/workflow/services/core-workflow-trigger.service';
import { findFlatEntityByUniversalIdentifier } from 'src/engine/metadata-modules/flat-entity/utils/find-flat-entity-by-universal-identifier.util';
import { WorkspaceCacheService } from 'src/engine/workspace-cache/services/workspace-cache.service';
import { CoreWorkflowRunnerService } from 'src/modules/workflow/workflow-runner/services/core-workflow-runner.service';
import {
  WorkflowTriggerException,
  WorkflowTriggerExceptionCode,
} from 'src/modules/workflow/workflow-trigger/exceptions/workflow-trigger.exception';
import { buildWorkflowRunTriggerContext } from 'src/modules/workflow/workflow-trigger/utils/build-workflow-run-trigger-context.util';

@Injectable()
export class CoreWorkflowVersionRunService {
  constructor(
    private readonly coreWorkflowRunnerService: CoreWorkflowRunnerService,
    private readonly coreWorkflowAccessService: CoreWorkflowAccessService,
    private readonly coreWorkflowTriggerService: CoreWorkflowTriggerService,
    private readonly workspaceCacheService: WorkspaceCacheService,
  ) {}

  async runByUniversalIdentifier({
    authContext,
    workflowUniversalIdentifier,
    payload,
  }: {
    authContext: WorkspaceAuthContext;
    workflowUniversalIdentifier: string;
    payload?: object | null;
  }): Promise<{ workflowRunId: string }> {
    const workspaceId = authContext.workspace.id;
    const { flatWorkflowMaps } =
      await this.workspaceCacheService.getOrRecompute(workspaceId, [
        'flatWorkflowMaps',
      ]);
    const workflow = findFlatEntityByUniversalIdentifier({
      flatEntityMaps: flatWorkflowMaps,
      universalIdentifier: workflowUniversalIdentifier,
    });

    if (!isDefined(workflow)) {
      throw new WorkflowTriggerException(
        `Workflow ${workflowUniversalIdentifier} not found in workspace ${workspaceId}`,
        WorkflowTriggerExceptionCode.NOT_FOUND,
      );
    }

    const version =
      await this.coreWorkflowTriggerService.findActiveVersionOrThrow(
        workspaceId,
        workflow,
      );

    return this.run({
      authContext,
      coreWorkflowVersionId: version.id,
      payload,
    });
  }

  async run({
    authContext,
    coreWorkflowVersionId,
    workflowRunId,
    triggerId,
    payload,
  }: {
    authContext: WorkspaceAuthContext;
    coreWorkflowVersionId: string;
    workflowRunId?: string;
    triggerId?: string;
    payload?: object | null;
  }): Promise<{ workflowRunId: string }> {
    const { workspace } = authContext;

    await this.coreWorkflowAccessService.assertCoreWorkflowVersionsAreAccessibleOrThrow(
      {
        workspaceId: workspace.id,
        coreWorkflowVersionIds: [coreWorkflowVersionId],
      },
    );

    await this.coreWorkflowAccessService.assertCoreWorkflowVersionsAreStartableByApplicationOrThrow(
      {
        workspaceId: workspace.id,
        workspaceCustomApplicationId: workspace.workspaceCustomApplicationId,
        callerApplication: getAuthContextApplication(authContext),
        coreWorkflowVersionIds: [coreWorkflowVersionId],
      },
    );

    const { payload: triggerPayload, createdBy } =
      buildWorkflowRunTriggerContext({
        authContext,
        payload,
      });

    return this.coreWorkflowRunnerService.run({
      workspaceId: workspace.id,
      coreWorkflowVersionId,
      workflowRunId,
      ...(isDefined(triggerId) && { triggerId }),
      payload: triggerPayload,
      source: createdBy,
    });
  }
}
