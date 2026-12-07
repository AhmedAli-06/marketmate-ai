import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { Checkbox, Field, Input, Segmented, Select, Textarea } from './Fields.jsx';

describe('Field', () => {
  it('associates the label with the control', () => {
    render(<Field label="Business name">{(id) => <Input id={id} />}</Field>);
    expect(screen.getByLabelText('Business name')).toBeInTheDocument();
  });

  it('announces an error instead of the helper text', () => {
    render(
      <Field label="Price" helper="In rupees" error="Price cannot be negative">
        {(id, aria) => <Input id={id} {...aria} />}
      </Field>
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Price cannot be negative');
    expect(screen.queryByText('In rupees')).not.toBeInTheDocument();
  });

  it('marks an invalid control and links it to the message', () => {
    render(
      <Field label="Price" error="Price cannot be negative">
        {(id, aria) => <Input id={id} {...aria} />}
      </Field>
    );
    const input = screen.getByLabelText('Price');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input.getAttribute('aria-describedby')).toBe(screen.getByRole('alert').id);
  });

  it('shows the helper text when there is no error', () => {
    render(
      <Field label="Price" helper="In rupees">
        {(id, aria) => <Input id={id} {...aria} />}
      </Field>
    );
    expect(screen.getByText('In rupees')).toBeInTheDocument();
    expect(screen.getByLabelText('Price')).not.toHaveAttribute('aria-invalid');
  });
});

describe('Segmented', () => {
  it('marks the active option as pressed', async () => {
    const onChange = vi.fn();
    render(
      <Segmented ariaLabel="Platform" options={['instagram', 'facebook']} value="instagram" onChange={onChange} />
    );
    const group = screen.getByRole('group', { name: 'Platform' });
    expect(group).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'instagram' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'facebook' })).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(screen.getByRole('button', { name: 'facebook' }));
    expect(onChange).toHaveBeenCalledWith('facebook');
  });
});

describe('form controls', () => {
  it('renders a labelled checkbox that toggles', async () => {
    const onChange = vi.fn();
    render(<Checkbox label="Feature this product" checked={false} onChange={onChange} />);
    await userEvent.click(screen.getByLabelText('Feature this product'));
    expect(onChange).toHaveBeenCalled();
  });

  it('renders a textarea and a select with labels', () => {
    render(
      <div>
        <Field label="Notes">{(id) => <Textarea id={id} />}</Field>
        <Field label="Goal">
          {(id) => (
            <Select id={id} defaultValue="sales">
              <option value="sales">Sales</option>
              <option value="awareness">Awareness</option>
            </Select>
          )}
        </Field>
      </div>
    );
    expect(screen.getByLabelText('Notes').tagName).toBe('TEXTAREA');
    expect(screen.getByLabelText('Goal')).toHaveValue('sales');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <Field label="Business name" helper="Shown on posters">
        {(id) => <Input id={id} placeholder="MarketMate Cafe" />}
      </Field>
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
