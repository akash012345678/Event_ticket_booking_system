import { createContext, useState } from 'react';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const setAuthUser = (userData) => {
    setUser(userData);
  };

  const clearAuthUser = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        setAuthUser,
        clearAuthUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
