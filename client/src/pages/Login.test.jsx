import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { axe } from 'jest-axe';

const { loginMock } = vi.hoisted(() => ({ loginMock: vi.fn() }));

vi.mock('../context/AuthContext.jsx', () => ({ useAuth: () => ({ login: loginMock }) }));

const { default: Login } = await import('./Login.jsx');

const renderLogin = () =>
  render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<p>dashboard-screen</p>} />
        <Route path="/onboarding" element={<p>onboarding-screen</p>} />
        <Route path="/register" element={<p>register-screen</p>} />
      </Routes>
    </MemoryRouter>
  );

describe('Login page', () => {
  beforeEach(() => {
    loginMock.mockReset();
  });

  it('renders labelled email and password fields', () => {
    renderLogin();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: /welcome back/i })).toBeInTheDocument();
  });

  it('autofills the demo credentials', async () => {
    renderLogin();
    await userEvent.click(screen.getByRole('button', { name: 'Autofill' }));
    expect(screen.getByLabelText('Email')).toHaveValue('demo@marketmate.ai');
    expect(screen.getByLabelText('Password')).toHaveValue('Demo@1234');
  });

  it('submits the typed credentials', async () => {
    loginMock.mockResolvedValue({ business: { id: 'b1' } });
    renderLogin();
    await userEvent.type(screen.getByLabelText('Email'), 'owner@cafe.test');
    await userEvent.type(screen.getByLabelText('Password'), 'secret123');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => expect(loginMock).toHaveBeenCalledWith({ email: 'owner@cafe.test', password: 'secret123' }));
    expect(await screen.findByText('dashboard-screen')).toBeInTheDocument();
  });

  it('sends a new owner to onboarding', async () => {
    loginMock.mockResolvedValue({ business: null });
    renderLogin();
    await userEvent.type(screen.getByLabelText('Email'), 'new@cafe.test');
    await userEvent.type(screen.getByLabelText('Password'), 'secret123');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));
    expect(await screen.findByText('onboarding-screen')).toBeInTheDocument();
  });

  it('shows a rejected sign-in inside an alert', async () => {
    loginMock.mockRejectedValue(new Error('Email or password is incorrect.'));
    renderLogin();
    await userEvent.type(screen.getByLabelText('Email'), 'owner@cafe.test');
    await userEvent.type(screen.getByLabelText('Password'), 'wrong');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Email or password is incorrect.');
  });

  it('has a link to registration', () => {
    renderLogin();
    expect(screen.getByRole('link', { name: /create an account/i })).toHaveAttribute('href', '/register');
  });

  it('has no accessibility violations', async () => {
    const { container } = renderLogin();
    expect(await axe(container)).toHaveNoViolations();
  });
});
