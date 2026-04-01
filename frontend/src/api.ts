// 把下面的地址换成你Render给你的后端地址
export const API_BASE_URL = 'https://ai-e3ky.onrender.com';

export const chatApi = async (question: string, surface: string, bottom: string) => {
  const response = await fetch(`${API_BASE_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, surface, bottom }),
  });
  return response.json();
};
