import React, { createContext, useState, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const login = async (voter_id, auth_pin) => {
    try {
      const res = await axios.post('http://localhost:8000/api/login', { voter_id, auth_pin });
      setUser({ ...res.data, role: 'voter' });
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const adminLogin = async (username, password) => {
    try {
      const res = await axios.post('http://localhost:8000/api/admin/login', { username, password });
      setUser({ ...res.data, role: 'admin' });
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, adminLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
