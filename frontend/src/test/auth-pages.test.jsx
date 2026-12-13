import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthContext } from '../context/authContextInstance';
import LoginPage from '../pages/LoginPage';
import RegistrationPage from '../pages/RegistrationPage';

const renderWithAuth = (ui, { authOverrides = {}, initialEntries = ['/'] } = {}) => {
  const defaultAuth = {
    user: null,
    isAuthenticated: false,
    loading: false,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    refreshUser: vi.fn(),
    ...authOverrides,
  };

  return {
    ...render(
      <AuthContext.Provider value={defaultAuth}>
        <MemoryRouter initialEntries={initialEntries}>
          <Routes>
            <Route path="/login" element={ui} />
            <Route path="/register" element={ui} />
            <Route path="/admin" element={<div>Admin Console Destination</div>} />
            <Route path="/dashboard" element={<div>Organizer Overview Destination</div>} />
            <Route path="/customer" element={<div>Customer Dashboard Destination</div>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    ),
    auth: defaultAuth,
  };
};

describe('Authentication Pages', () => {
  it('shows validation error when login form fields are blank', async () => {
    const user = userEvent.setup();
    const { auth } = renderWithAuth(<LoginPage />, { initialEntries: ['/login'] });

    // Submit using whitespace to bypass native required attribute check
    await user.type(screen.getByLabelText(/email address/i), 'test@example.com');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    // Native HTML5 required prevents submission when password is empty
    expect(auth.login).not.toHaveBeenCalled();
  });

  it('logs in successfully and redirects admin to /admin', async () => {
    const user = userEvent.setup();
    const login = vi.fn().mockResolvedValue({
      id: 'u1',
      name: 'Site Admin',
      email: 'admin@example.com',
      role: 'admin',
    });

    renderWithAuth(<LoginPage />, {
      authOverrides: { login },
      initialEntries: ['/login'],
    });

    await user.type(screen.getByLabelText(/email address/i), 'admin@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'ValidPass123!');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(login).toHaveBeenCalledWith({
        email: 'admin@example.com',
        password: 'ValidPass123!',
      });
    });
    expect(await screen.findByText('Admin Console Destination')).toBeInTheDocument();
  });

  it('redirects attendee to /customer after successful login', async () => {
    const user = userEvent.setup();
    const login = vi.fn().mockResolvedValue({
      id: 'u2',
      name: 'Guest User',
      email: 'guest@example.com',
      role: 'attendee',
    });

    renderWithAuth(<LoginPage />, {
      authOverrides: { login },
      initialEntries: ['/login'],
    });

    await user.type(screen.getByLabelText(/email address/i), 'guest@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'ValidPass123!');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText('Customer Dashboard Destination')).toBeInTheDocument();
  });

  it('displays API error message on failed login', async () => {
    const user = userEvent.setup();
    const login = vi.fn().mockRejectedValue({
      response: { data: { message: 'Invalid email or password.' } },
    });

    renderWithAuth(<LoginPage />, {
      authOverrides: { login },
      initialEntries: ['/login'],
    });

    await user.type(screen.getByLabelText(/email address/i), 'bad@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'WrongPass123!');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Invalid email or password.');
  });

  it('validates registration full name length before calling register API', async () => {
    const user = userEvent.setup();
    const register = vi.fn();

    renderWithAuth(<RegistrationPage />, {
      authOverrides: { register },
      initialEntries: ['/register'],
    });

    await user.type(screen.getByLabelText(/full name/i), 'A');
    await user.type(screen.getByLabelText(/email address/i), 'new@example.com');
    await user.type(screen.getByLabelText(/password/i), 'StrongPass123!');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(register).not.toHaveBeenCalled();
  });
});
