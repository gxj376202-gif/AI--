const normalizeBaseUrl = (value: string) => value.replace(/\/+$/, '');

const envBaseUrl = 'https://ai-production-47d6.up.railway.app';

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
