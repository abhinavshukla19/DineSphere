// JWT Session and Token Management Service

const TOKEN_KEY = 'dinesphere_jwt_token';
const USER_KEY = 'dinesphere_user';

export const AuthService = {
  /**
   * Save authentication token
   */
  setToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
  },

  /**
   * Retrieve authentication token
   */
  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },

  /**
   * Remove authentication token
   */
  clearToken(): void {
    localStorage.removeItem(TOKEN_KEY);
  },

  /**
   * Save user info
   */
  setUser(user: any): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  /**
   * Retrieve user info
   */
  getUser(): any | null {
    const userStr = localStorage.getItem(USER_KEY);
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  },

  /**
   * Clear user session details
   */
  clearSession(): void {
    this.clearToken();
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem('dinesphere_role');
  },

  /**
   * Check if token exists
   */
  isAuthenticated(): boolean {
    return !!this.getToken();
  }
};
