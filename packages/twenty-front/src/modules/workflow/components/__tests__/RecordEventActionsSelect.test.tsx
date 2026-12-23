import { RecordEventActionsSelect } from '@/workflow/components/RecordEventActionsSelect';
import { i18n } from '@lingui/core';
import { I18nProvider } from '@lingui/react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider as JotaiProvider } from 'jotai';

const ALL_ACTIONS = ['created', 'updated', 'deleted', 'restored', 'destroyed'];

const renderSelect = async (actions: string[]) => {
  const user = userEvent.setup();
  const onChange = jest.fn();

  render(
    <JotaiProvider>
      <I18nProvider i18n={i18n}>
        <RecordEventActionsSelect
          actions={actions}
          includeDestroyed
          includeWildcard
          readonly={false}
          onChange={onChange}
        />
      </I18nProvider>
    </JotaiProvider>,
  );

  await user.click(screen.getByLabelText('Events'));

  return { user, onChange };
};

describe('RecordEventActionsSelect @custom', () => {
  it('should keep the other events when one is unticked from All events', async () => {
    const { user, onChange } = await renderSelect(['*']);

    await user.click(await screen.findByRole('button', { name: 'Updated' }));

    expect(onChange).toHaveBeenLastCalledWith(
      ALL_ACTIONS.filter((action) => action !== 'updated'),
    );
  });

  it('should replace the ticked events with All events', async () => {
    const { user, onChange } = await renderSelect(['created', 'deleted']);

    await user.click(await screen.findByRole('button', { name: 'All events' }));

    expect(onChange).toHaveBeenLastCalledWith(['*']);
  });

  it('should show All events as ticked when every event is ticked', async () => {
    await renderSelect(ALL_ACTIONS);

    expect(
      await screen.findByRole('button', { name: 'All events' }),
    ).toHaveAttribute('aria-pressed', 'true');
  });
});
