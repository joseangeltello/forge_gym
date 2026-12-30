import api from '@/services/api';

export function registerAccount(payload) {
  return api.post('/auth/register', payload);
}

export function loginAccount(payload) {
  return api.post('/auth/login', payload);
}

export function fetchSession() {
  return api.get('/auth/me');
}

export function logoutAccount() {
  return api.post('/auth/logout');
}
