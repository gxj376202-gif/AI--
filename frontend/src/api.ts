const normalizeBaseUrl = (value: string) => value.replace(/\/+$/, '');

const envBaseUrl =
  typeof import.meta !== 'undefined' &&
  typeof import.meta.env !== 'undefined' &&
  typeof import.meta.env.VITE_API_BASE_URL === 'string'
    ? import.meta.env.VITE_API_BASE_URL
    : '';

export const API_BASE_URL = envBaseUrl ? normalizeBaseUrl(envBaseUrl) : '';

export const chatApi = async (question: string, surface: string, bottom: string) => {
  const url = API_BASE_URL ? `${API_BASE_URL}/api/chat` : '/api/chat';

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, surface, bottom }),
  });
  if (!response.ok) {
    throw new Error(`API请求失败: ${response.status}`);
  }
  return response.json();
};
