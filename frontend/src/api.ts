const normalizeBaseUrl = (value: string) => value.replace(/\/+$/, '');

const envBaseUrl =
  typeof import.meta !== 'undefined' &&
  typeof import.meta.env !== 'undefined' &&
  typeof import.meta.env.VITE_API_BASE_URL === 'string'
    ? import.meta.env.VITE_API_BASE_URL
    : '';

export const API_BASE_URL = envBaseUrl ? normalizeBaseUrl(envBaseUrl) : '';

export const chatApi = async (question: string, surface: string, bottom: string) => {
  const response = await fetch(`${API_BASE_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, surface, bottom }),
  });
  return response.json();
};
