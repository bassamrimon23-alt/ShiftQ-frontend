import { create } from 'zustand';
import { authService } from '../api/authService';
import { session } from '../api/session';

export const useAuthStore = create((set) => ({
  status: 'loading', // 'loading' | 'authenticated' | 'unauthenticated'
  user: null,        // { id, name, email, role, companyId }
  deviceTrusted: false,

  // بيتنادى مرة واحدة أول ما التطبيق يفتح
  async init() {
    try {
      const data = await authService.refresh();
      session.token = data.accessToken;
      set({ status: 'authenticated', user: data.user, deviceTrusted: data.deviceTrusted });
    } catch {
      session.token = null;
      set({ status: 'unauthenticated', user: null });
    }
  },

  async login(credentials) {
    const data = await authService.login(credentials); // لو فشل بيرمي AppError
    session.token = data.accessToken;
    set({ status: 'authenticated', user: data.user, deviceTrusted: data.deviceTrusted });
  },

  async logout() {
    try {
      await authService.logout();
    } catch {
      /* حتى لو فشل، نخرّج المستخدم محليًا */
    }
    session.token = null;
    set({ status: 'unauthenticated', user: null });
  },
}));

// لو الـ refresh فشل في أي مكان: logout محلي
session.onUnauthorized = () => {
  session.token = null;
  useAuthStore.setState({ status: 'unauthenticated', user: null });
};
