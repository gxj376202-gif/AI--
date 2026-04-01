// frontend/src/utils/api.ts

import type { TStory } from '../types'; // 导入 TStory 类型
import { API_BASE_URL } from '../api';

export type Story = TStory;

let isLoading = false;
const listeners: Array<(loading: boolean) => void> = [];
export const onLoadingChange = (listener: (loading: boolean) => void) => {
  listeners.push(listener);
  return () => {
    const idx = listeners.indexOf(listener);
    if (idx >= 0) listeners.splice(idx, 1);
  };
};
export const getLoading = () => isLoading;

const setLoading = (value: boolean) => {
  isLoading = value;
  listeners.forEach((fn) => {
    try {
      fn(isLoading);
    } catch {
      void 0;
    }
  });
};

const showToast = (message: string) => {
  try {
    if (typeof document === 'undefined') return;
    const existing = document.getElementById('ai-toast');
    existing?.remove();

    const el = document.createElement('div');
    el.id = 'ai-toast';
    el.className =
      'fixed left-1/2 top-6 -translate-x-1/2 z-[9999] max-w-[90vw] rounded-lg border border-amber-400/20 bg-slate-900/90 px-4 py-2 text-sm text-amber-200 shadow-xl backdrop-blur';
    el.textContent = message;

    document.body.appendChild(el);
    window.setTimeout(() => {
      try {
        el.remove();
      } catch {
        void 0;
      }
    }, 2500);
  } catch {
    void 0;
  }
};

const fetchWithTimeoutAndRetry = async (
  url: string,
  init: RequestInit,
  timeoutMs = 10000,
  retries = 2,
  backoffMs = 500
): Promise<Response> => {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { ...init, signal: controller.signal });
      clearTimeout(timer);
      if (res.ok) return res;
      if (res.status === 429 || (res.status >= 500 && res.status < 600)) {
        if (attempt < retries) {
          await new Promise((r) => setTimeout(r, backoffMs * Math.pow(2, attempt)));
          continue;
        }
      }
      return res;
    } catch (err) {
      clearTimeout(timer);
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw new Error('TIMEOUT');
      }
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, backoffMs * Math.pow(2, attempt)));
        continue;
      }
      throw err;
    }
  }
  return new Response(null, { status: 500 });
};

/**
 * 调用本地后端请求 AI 回答
 * @param question 玩家的问题
 * @param story 当前故事的汤面和汤底
 * @returns Promise<string> AI 的回答 ('是', '否', '无关')
 */
export const askAI = async (
  question: string,
  story: Story
): Promise<string> => {
  const apiUrl = `${API_BASE_URL}/api/chat`;

  try {
    setLoading(true);
    const response = await fetchWithTimeoutAndRetry(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        question,
        story,
      }),
    });

    if (!response.ok) {
      showToast('AI 服务暂时不可用');
      return 'AI 服务暂时不可用';
    }

    const data: unknown = await response.json();
    const answer = (data as { answer?: unknown }).answer;

    if (typeof answer !== 'string') {
      showToast('AI 服务暂时不可用');
      return 'AI 服务暂时不可用';
    }

    return answer;
  } catch (error) {
    if (error instanceof Error && error.message === 'TIMEOUT') {
      showToast('网络异常，请重试');
      return '网络异常，请重试';
    }
    showToast('网络异常，请重试');
    return '网络异常，请重试';
  }
  finally {
    setLoading(false);
  }
};
