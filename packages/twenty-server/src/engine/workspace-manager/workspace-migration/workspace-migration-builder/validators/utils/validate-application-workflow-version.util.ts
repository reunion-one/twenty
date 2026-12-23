import { msg } from '@lingui/core/macro';
import { APPLICATION_WORKFLOW_TRIGGER_TYPES } from 'twenty-shared/application';
import { isDefined } from 'twenty-shared/utils';
import {
  buildWorkflowGraph,
  getWorkflowTriggerLimitError,
  validateWorkflowGraph,
  validateWorkflowExecutionPaths,
  validateWorkflowVariableReferences,
} from 'twenty-shared/workflow';

import { CoreWorkflowMetadataExceptionCode } from 'src/engine/core-modules/workflow/exceptions/core-workflow-metadata.exception';
import { type UniversalFlatWorkflowVersion } from 'src/engine/workspace-manager/workspace-migration/universal-flat-entity/types/universal-flat-workflow-version.type';
import { type FlatEntityValidationError } from 'src/engine/workspace-manager/workspace-migration/workspace-migration-builder/builders/types/failed-flat-entity-validation.type';

export const validateApplicationWorkflowVersion = ({
  version,
}: {
  version: UniversalFlatWorkflowVersion;
}): FlatEntityValidationError[] => {
  if (!version.isSystemSideEffect) {
    return [];
  }

  const triggers = version.triggers ?? [];
  const [trigger] = triggers;
  const steps = version.steps ?? [];
  const messages: string[] = [];

  const limitError = getWorkflowTriggerLimitError(triggers);
  if (isDefined(limitError)) {
    messages.push(limitError);
  }

  if (
    !isDefined(trigger) ||
    triggers.some(
      ({ type }) => !APPLICATION_WORKFLOW_TRIGGER_TYPES.includes(type),
    )
  ) {
    messages.push(
      `Application workflows require at least one trigger of type ${APPLICATION_WORKFLOW_TRIGGER_TYPES.join(', ')}`,
    );
  } else {
    const identities = [
      version.universalIdentifier,
      ...triggers.map(
        (trigger) =>
          trigger.id ??
          ('universalIdentifier' in trigger
            ? trigger.universalIdentifier
            : undefined),
      ),

      ...steps.map((step) => step.id),
    ].filter(isDefined);
    if (new Set(identities).size !== identities.length) {
      messages.push(
        'Version, trigger and steps must have distinct universal identifiers',
      );
    }
    if (
      triggers.length > 1 &&
      triggers.some(
        ({ id, nextStepIds }) =>
          !isDefined(id) ||
          JSON.stringify(nextStepIds) !== JSON.stringify(trigger.nextStepIds),
      )
    ) {
      messages.push('Workflow trigger lists need ids and shared nextStepIds');
    }

    const content = { trigger, triggers, steps };
    const graph = buildWorkflowGraph(content);
    messages.push(
      ...[
        ...validateWorkflowGraph({ workflow: content, graph }),
        ...validateWorkflowExecutionPaths({ workflow: content, graph }),
        ...validateWorkflowVariableReferences({
          workflow: content,
          graph,
          stepsById: new Map(steps.map((step) => [step.id, step])),
        }),
      ]
        .filter((issue) => issue.severity === 'error')
        .map((issue) => issue.message),
    );
  }

  return messages.map((message) => ({
    code: CoreWorkflowMetadataExceptionCode.INVALID_WORKFLOW_VERSION_DEFINITION,
    message,
    userFriendlyMessage: msg`The application workflow definition is invalid.`,
  }));
};
