import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitForElementToBeRemoved } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ToastProvider, useToast } from './ToastContext.jsx';

function Trigger() {
  const toast = useToast();
  return (
    <div>
      <button type="button" onClick={() => toast.success('Campaign saved')}>
        save
      </button>
      <button type="button" onClick={() => toast.error('Could not save')}>
        fail
      </button>
    </div>
  );
}

const setup = () =>
  render(
    <ToastProvider>
      <Trigger />
    </ToastProvider>
  );

describe('ToastProvider', () => {
  it('shows a success toast inside a live region', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'save' }));
    expect(await screen.findByText('Campaign saved')).toBeInTheDocument();
  });

  it('announces errors assertively', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'fail' }));
    const toast = await screen.findByText('Could not save');
    expect(toast.closest('[role="alert"]')).not.toBeNull();
  });

  it('can be dismissed by hand', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'save' }));
    await screen.findByText('Campaign saved');
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }));
    await waitForElementToBeRemoved(() => screen.queryByText('Campaign saved'));
  });

  it('throws a helpful error when used outside the provider', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    function Orphan() {
      useToast();
      return null;
    }
    expect(() => render(<Orphan />)).toThrow(/ToastProvider/);
    spy.mockRestore();
  });
});
