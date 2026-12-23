import { CoreAgentRecordTriggerForm } from '@/object-core/agents/components/CoreAgentRecordTriggerForm';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type DatabaseEventTriggerSettings } from 'twenty-shared/application';
import { getJestMetadataAndApolloMocksWrapper } from '~/testing/jest/getJestMetadataAndApolloMocksWrapper';

jest.mock(
  '@/object-core/agents/components/CoreAgentTriggerConditionInput',
  () => ({ CoreAgentTriggerConditionInput: () => <div>Condition</div> }),
);

const renderForm = (
  eventName: DatabaseEventTriggerSettings['eventName'],
  {
    updatedFields,
    onTriggerUpdate = jest.fn(),
  }: { updatedFields?: string[]; onTriggerUpdate?: jest.Mock } = {},
) => (
  <CoreAgentRecordTriggerForm
    trigger={{
      id: 'trigger-id',
      type: 'DATABASE_EVENT',
      isActive: true,
      instructions: null,
      settings: { eventName, updatedFields },
    }}
    onTriggerUpdate={onTriggerUpdate}
    isReadOnly={false}
  />
);

describe('CoreAgentRecordTriggerForm @custom', () => {
  it('should show one Fields input after the events change', () => {
    const { rerender } = render(renderForm(['person.created']), {
      wrapper: getJestMetadataAndApolloMocksWrapper({ apolloMocks: [] }),
    });

    expect(screen.queryByText('Fields (Optional)')).not.toBeInTheDocument();

    rerender(renderForm(['person.updated']));
    rerender(renderForm(['person.updated', 'person.deleted']));
    expect(screen.getAllByText('Fields (Optional)')).toHaveLength(1);

    rerender(renderForm(['person.deleted']));
    expect(screen.queryByText('Fields (Optional)')).not.toBeInTheDocument();
    expect(screen.getAllByText('Condition')).toHaveLength(1);
  });

  it('should save one event as a string and several as a list', async () => {
    const user = userEvent.setup();
    const onTriggerUpdate = jest.fn();

    render(renderForm('person.created', { onTriggerUpdate }), {
      wrapper: getJestMetadataAndApolloMocksWrapper({ apolloMocks: [] }),
    });

    await user.click(screen.getByLabelText('Events'));
    await user.click(await screen.findByRole('button', { name: 'Updated' }));
    expect(onTriggerUpdate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        settings: expect.objectContaining({
          eventName: ['person.updated', 'person.created'],
        }),
      }),
    );

    await user.click(screen.getByRole('button', { name: 'Created' }));
    expect(onTriggerUpdate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        settings: expect.objectContaining({ eventName: 'person.updated' }),
      }),
    );
  });

  it('should say that new records start a run when fields are watched', () => {
    const { rerender } = render(
      renderForm(['person.created', 'person.updated'], {
        updatedFields: ['city'],
      }),
      { wrapper: getJestMetadataAndApolloMocksWrapper({ apolloMocks: [] }) },
    );

    expect(
      screen.getByText('Every new record also starts a run.'),
    ).toBeInTheDocument();

    rerender(renderForm('person.updated', { updatedFields: ['city'] }));
    expect(
      screen.queryByText('Every new record also starts a run.'),
    ).not.toBeInTheDocument();
  });
});
