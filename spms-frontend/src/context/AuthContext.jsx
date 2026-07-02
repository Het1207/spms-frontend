import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

// ─── Demo credentials ──────────────────────────────────────────────────────────
const DEMO_USERS = {
  'admin@spms.edu':    { password: 'Admin@123',   role: 'Admin',   userId: 1, fullName: 'Admin User',       profilePicturePath: 'https://ui-avatars.com/api/?name=Admin+User&background=6366f1&color=fff&size=128' },
  'faculty1@spms.edu': { password: 'Faculty@123', role: 'Faculty', userId: 2, fullName: 'Dr. Priya Sharma', profilePicturePath: 'https://ui-avatars.com/api/?name=Priya+Sharma&background=8b5cf6&color=fff&size=128' },
  'faculty2@spms.edu': { password: 'Faculty@123', role: 'Faculty', userId: 3, fullName: 'Prof. Rahul Verma',profilePicturePath: 'https://ui-avatars.com/api/?name=Rahul+Verma&background=7c3aed&color=fff&size=128' },
  'student1@spms.edu': { password: 'Student@123', role: 'Student', userId: 4, fullName: 'Arjun Mehta',      profilePicturePath: 'https://ui-avatars.com/api/?name=Arjun+Mehta&background=0ea5e9&color=fff&size=128' },
  'student2@spms.edu': { password: 'Student@123', role: 'Student', userId: 5, fullName: 'Sneha Patel',      profilePicturePath: 'https://ui-avatars.com/api/?name=Sneha+Patel&background=06b6d4&color=fff&size=128' },
  'student3@spms.edu': { password: 'Student@123', role: 'Student', userId: 6, fullName: 'Rohan Das',        profilePicturePath: 'https://ui-avatars.com/api/?name=Rohan+Das&background=14b8a6&color=fff&size=128' },
};

// ─── Simple JWT-like mock token encode/decode ──────────────────────────────────
const encodeToken = (payload) => btoa(JSON.stringify(payload));
const decodeToken = (token) => { try { return JSON.parse(atob(token)); } catch { return null; } };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('spms_token');
    if (token) {
      const decoded = decodeToken(token);
      if (decoded && decoded.exp > Date.now()) {
        setUser(decoded);
      } else {
        localStorage.removeItem('spms_token');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password, rememberMe = false) => {
    const useMock = import.meta.env.VITE_USE_MOCK === 'true';
    if (useMock) {
      const found = DEMO_USERS[email.toLowerCase()];
      if (!found || found.password !== password) {
        throw new Error('Invalid email or password.');
      }
      const payload = {
        userId: found.userId,
        fullName: found.fullName,
        email: email.toLowerCase(),
        role: found.role,
        profilePicturePath: found.profilePicturePath,
        exp: Date.now() + (rememberMe ? 7 * 24 * 60 * 60 * 1000 : 8 * 60 * 60 * 1000),
      };
      const token = encodeToken(payload);
      localStorage.setItem('spms_token', token);
      setUser(payload);
      return payload;
    } else {
      // Real API
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) throw new Error('Invalid credentials');
      const data = await res.json();
      localStorage.setItem('spms_token', data.token);
      const decoded = decodeToken(data.token);
      setUser(decoded);
      return decoded;
    }
  };

  const logout = () => {
    localStorage.removeItem('spms_token');
    setUser(null);
  };

  const updateProfile = (updates) => {
    setUser((prev) => {
      const updated = { ...prev, ...updates };
      const token = encodeToken(updated);
      localStorage.setItem('spms_token', token);
      return updated;
    });
  };

  const isAuthenticated = !!user;
  const role = user?.role ?? null;

  return (
    <AuthContext.Provider value={{ user, role, loading, isAuthenticated, login, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
