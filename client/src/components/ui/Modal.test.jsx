import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Modal from './Modal.jsx';

describe('Modal', () => {
  it('renders nothing when closed', () => {
    render(
      <Modal open={false} onClose={() => {}} title="Add product">
        body
      </Modal>
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders a labelled dialog when open', () => {
    render(
      <Modal open onClose={() => {}} title="Add product">
        body
      </Modal>
    );
    const dialog = screen.getByRole('dialog', { name: 'Add product' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByText('body')).toBeInTheDocument();
  });

  it('closes on Escape', async () => {
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="Add product">
        body
      </Modal>
    );
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalled();
  });

  it('closes from the close button', async () => {
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="Add product">
        body
      </Modal>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Close dialog' }));
    expect(onClose).toHaveBeenCalled();
  });

  it('closes when a footer action (Cancel) is pressed', async () => {
    const onClose = vi.fn();
    render(
      <Modal
        open
        onClose={onClose}
        title="Add product"
        footer={
          <button type="button" onClick={onClose}>
            Cancel
          </button>
        }
      >
        body
      </Modal>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('keeps focus in the field while the parent re-renders', async () => {
    const { rerender } = render(
      <Modal open onClose={() => {}} title="Add product">
        <input aria-label="Product name" />
      </Modal>
    );
    await userEvent.click(screen.getByRole('textbox', { name: 'Product name' }));
    // A new onClose identity is what an inline arrow in a page produces on every keystroke.
    rerender(
      <Modal open onClose={() => {}} title="Add product">
        <input aria-label="Product name" />
      </Modal>
    );
    expect(screen.getByRole('textbox', { name: 'Product name' })).toHaveFocus();
  });

  it('unmounts as soon as the parent closes it', async () => {
    function Harness() {
      const [open, setOpen] = React.useState(true);
      return (
        <Modal open={open} onClose={() => setOpen(false)} title="Tools">
          body
        </Modal>
      );
    }
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Close dialog' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('locks background scrolling while open', () => {
    const { unmount } = render(
      <Modal open onClose={() => {}} title="Add product">
        body
      </Modal>
    );
    expect(document.body.style.overflow).toBe('hidden');
    unmount();
    expect(document.body.style.overflow).not.toBe('hidden');
  });
});
