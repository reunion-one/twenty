import { isNonEmptyString } from '@sniptt/guards';
import {
  type WorkflowTriggerManifest,
  type WorkflowManifest,
  type WorkflowStepManifest,
} from 'twenty-shared/application';
import { isDefined, isNonEmptyArray } from 'twenty-shared/utils';

import { WORKFLOW_CHANGED_IN_BUILDER_REASON } from 'src/engine/core-modules/application/application-manifest/constants/workflow-changed-in-builder-reason.constant';
import { fromWorkflowActionToWorkflowStepManifest } from 'src/engine/core-modules/application/application-manifest/converters/from-workflow-action-to-workflow-step-manifest.util';
import { fromWorkflowManifestToUniversalFlatWorkflowOrThrow } from 'src/engine/core-modules/application/application-manifest/converters/from-workflow-manifest-to-universal-flat-workflow-or-throw.util';
import { fromWorkflowTriggerToWorkflowTriggerManifest } from 'src/engine/core-modules/application/application-manifest/converters/from-workflow-trigger-to-workflow-trigger-manifest.util';
import { type WorkflowManifestReferences } from 'src/engine/core-modules/application/application-manifest/types/workflow-manifest-references.type';
import { isSameWorkflowVersionDefinition } from 'src/engine/core-modules/application/application-manifest/utils/is-same-workflow-version-definition.util';
import { type FlatWorkflow } from 'src/engine/metadata-modules/flat-workflow/types/flat-workflow.type';
import { type FlatWorkflowVersion } from 'src/engine/metadata-modules/flat-workflow-version/types/flat-workflow-version.type';

const isReproducedBySyncOrThrow = ({
  manifest,
  flatWorkflow,
  flatWorkflowVersion,
  references,
}: {
  manifest: WorkflowManifest;
  flatWorkflow: Pick<FlatWorkflow, 'applicationUniversalIdentifier'>;
  flatWorkflowVersion: Pick<
    FlatWorkflowVersion,
    'updatedAt' | 'triggers' | 'steps'
  >;
  references: WorkflowManifestReferences;
}): boolean => {
  const reproducedVersion = fromWorkflowManifestToUniversalFlatWorkflowOrThrow({
    manifest,
    applicationUniversalIdentifier: flatWorkflow.applicationUniversalIdentifier,
    now: flatWorkflowVersion.updatedAt,
    ...references,
  }).flatUniversalWorkflowVersion;

  return isSameWorkflowVersionDefinition({
    left: {
      triggers: reproducedVersion?.triggers ?? null,
      steps: reproducedVersion?.steps ?? null,
    },
    right: flatWorkflowVersion,
  });
};

export const fromFlatWorkflowToWorkflowManifest = ({
  flatWorkflow,
  flatWorkflowVersion,
  references,
  unreproducibleReason = WORKFLOW_CHANGED_IN_BUILDER_REASON,
}: {
  flatWorkflow: FlatWorkflow;
  flatWorkflowVersion: FlatWorkflowVersion;
  references: WorkflowManifestReferences;
  unreproducibleReason?: string;
}): { manifest: WorkflowManifest } | { reason: string } => {
  const { triggers, steps } = flatWorkflowVersion;
  const [trigger] = triggers ?? [];

  if (!isNonEmptyString(flatWorkflow.name)) {
    return { reason: 'workflow without a name' };
  }

  if (!triggers?.length || !isDefined(trigger)) {
    return { reason: 'workflow without a trigger' };
  }

  if (!isNonEmptyArray(steps)) {
    return { reason: 'workflow without steps' };
  }

  const triggerManifests: WorkflowTriggerManifest[] = [];

  for (const definition of triggers) {
    const conversion = fromWorkflowTriggerToWorkflowTriggerManifest({
      trigger: definition,
      references,
    });

    if ('reason' in conversion) {
      return conversion;
    }

    triggerManifests.push({
      ...conversion.manifest,
      ...(isDefined(definition.id) && { universalIdentifier: definition.id }),
    });
  }

  const stepManifests: WorkflowStepManifest[] = [];

  for (const action of steps) {
    const stepConversion = fromWorkflowActionToWorkflowStepManifest({
      action,
      references,
    });

    if ('reason' in stepConversion) {
      return stepConversion;
    }

    stepManifests.push(stepConversion.manifest);
  }

  const manifest: WorkflowManifest = {
    universalIdentifier: flatWorkflow.universalIdentifier,
    name: flatWorkflow.name,
    version: {
      ...(triggers.length === 1 && !isDefined(trigger.id)
        ? { trigger: triggerManifests[0] }
        : { triggers: triggerManifests }),
      steps: stepManifests,
    },
  };

  try {
    if (
      !isReproducedBySyncOrThrow({
        manifest,
        flatWorkflow,
        flatWorkflowVersion,
        references,
      })
    ) {
      return { reason: unreproducibleReason };
    }
  } catch (error) {
    return {
      reason: `workflow that is not a valid application workflow: ${
        error instanceof Error ? error.message : String(error)
      }`,
    };
  }

  return { manifest };
};
