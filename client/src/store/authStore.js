import { create } from 'zustand';

const savedUser = localStorage.getItem('safi-user');
export const useAuthStore = create((set) => ({
  user: savedUser ? JSON.parse(savedUser) : null,
  token: localStorage.getItem('safi-token'),
  setSession: ({ user, token }) => {
    localStorage.setItem('safi-token', token);
    localStorage.setItem('safi-user', JSON.stringify(user));
    set({ user, token });
  },
  clearSession: () => {
    localStorage.removeItem('safi-token');
    localStorage.removeItem('safi-user');
    set({ user: null, token: null });
  }
}));
