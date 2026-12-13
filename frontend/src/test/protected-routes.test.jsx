import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import { AuthContext } from '../context/authContextInstance';

const renderProtected = ({ user = null, allowedRoles, initialPath = '/admin' }) =>
  render(
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        loading: false,
      }}
    >
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="/login" element={<div>Login Redirect Target</div>} />
          <Route path="/unauthorized" element={<div>Unauthorized Access Page</div>} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={allowedRoles}>
                <div>Admin Secret Content</div>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['organizer']}>
                <div>Organizer Dashboard Content</div>
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer"
            element={
              <ProtectedRoute allowedRoles={['attendee']}>
                <div>Customer Dashboard Content</div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );

describe('ProtectedRoute & Role Access', () => {
  it('redirects unauthenticated users to /login', () => {
    renderProtected({ user: null, allowedRoles: ['admin'], initialPath: '/admin' });
    expect(screen.getByText('Login Redirect Target')).toBeInTheDocument();
  });

  it('blocks attendees from accessing admin-only pages', () => {
    renderProtected({
      user: { id: '1', name: 'Guest', role: 'attendee' },
      allowedRoles: ['admin'],
      initialPath: '/admin',
    });
    expect(screen.getByText('Unauthorized Access Page')).toBeInTheDocument();
  });

  it('blocks organizers from accessing admin-only pages', () => {
    renderProtected({
      user: { id: '2', name: 'Host', role: 'organizer' },
      allowedRoles: ['admin'],
      initialPath: '/admin',
    });
    expect(screen.getByText('Unauthorized Access Page')).toBeInTheDocument();
  });

  it('allows authorized roles to access their respective dashboards', () => {
    const { unmount } = renderProtected({
      user: { id: '3', name: 'Admin', role: 'admin' },
      allowedRoles: ['admin'],
      initialPath: '/admin',
    });
    expect(screen.getByText('Admin Secret Content')).toBeInTheDocument();
    unmount();

    const { unmount: unmountOrg } = renderProtected({
      user: { id: '4', name: 'Organizer', role: 'organizer' },
      allowedRoles: ['organizer'],
      initialPath: '/dashboard',
    });
    expect(screen.getByText('Organizer Dashboard Content')).toBeInTheDocument();
    unmountOrg();

    renderProtected({
      user: { id: '5', name: 'Attendee', role: 'attendee' },
      allowedRoles: ['attendee'],
      initialPath: '/customer',
    });
    expect(screen.getByText('Customer Dashboard Content')).toBeInTheDocument();
  });
});
