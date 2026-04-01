import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// 加载环境变量
dotenv.config();

type TDeepSeekChatCompletionResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
};

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '127.0.0.1';

const getHostFromArgv = () => {
  const idx = process.argv.indexOf('--host');
  if (idx >= 0) {
    const value = process.argv[idx + 1];
    if (typeof value === 'string' && value.length > 0) return value;
  }
  return undefined;
};

const getClientIp = (req: Request) => {
  const forwardedFor = req.headers['x-forwarded-for'];
  return (
    (typeof forwardedFor === 'string' ? forwardedFor.split(',')[0]?.trim() : undefined) ||
    req.socket.remoteAddress ||
    'unknown'
  );
};

const asyncHandler =
  (handler: (req: Request, res: Response, next: NextFunction) => unknown | Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };

// 中间件
app.use(cors());
app.use(express.json());
app.use((req, _res, next) => {
  const time = new Date().toISOString();
  const ip = getClientIp(req);

  console.log(`[${time}] ${req.method} ${req.originalUrl} ip=${ip}`);
  next();
});

// 健康检查接口
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

app.get('/api', (req, res) => {
  res.json({
    name: 'AI海龟汤游戏后端',
    author: '我',
    apis: ['POST /api/chat 对话接口']
  });
});

// AI 对话接口
app.post(
  '/api/chat',
  asyncHandler(async (req, res) => {
    const { question, story, surface: bodySurface, bottom: bodyBottom } = req.body as {
      question?: unknown;
      story?: unknown;
      surface?: unknown;
      bottom?: unknown;
    };

    // 验证请求数据
    if (!question || (!story && !(bodySurface || bodyBottom))) {
      return res.status(400).json({
        error: '缺少必要参数',
        message: '请提供 question 和 story'
      });
    }

    const apiKey = process.env.DEEPSEEK_API_KEY;

    if (!apiKey) {
      throw new Error('SERVER_CONFIG_ERROR');
    }

    const parsedQuestion = String(question);
    const parsedStory = story as { surface?: unknown; bottom?: unknown } | undefined;
    const surface =
      (parsedStory && typeof parsedStory.surface === 'string' ? parsedStory.surface : undefined) ??
      (typeof bodySurface === 'string' ? bodySurface : '');
    const bottom =
      (parsedStory && typeof parsedStory.bottom === 'string' ? parsedStory.bottom : undefined) ??
      (typeof bodyBottom === 'string' ? bodyBottom : '');

    const prompt = `你是严格的海龟汤主持人。
规则：
1. 只允许回答三个字以内：是、否、无关
2. 绝对不能加标点、不能解释、不能补充
3. 绝对不能透露汤底
4. 只按汤底判断，不额外推理
5. 不管玩家问什么，只输出三个字以内答案

汤面：${surface}
汤底：${bottom}
玩家问题：${parsedQuestion}
请回答：`;

    // 调用 DeepSeek API
    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0,
        max_tokens: 3
      })
    });

    if (!response.ok) {
      const errorText = await response.text();

      if (response.status === 429) {
        return res.status(429).json({ code: 429, msg: '请求太频繁，请稍后再试' });
      }

      void errorText;
      throw new Error('UPSTREAM_ERROR');
    }

    const data = (await response.json()) as TDeepSeekChatCompletionResponse;
    const result = data.choices?.[0]?.message?.content ?? '';

    // AI 返回后，过滤答案
    let answer = result.trim();

    // 只允许三种答案
    if (!['是', '否', '无关'].includes(answer)) {
      answer = '无关';
    }

    res.json({ answer });
  })
);

app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
  const time = new Date().toISOString();
  const ip = getClientIp(req);
  console.error(`[${time}] ERROR ${req.method} ${req.originalUrl} ip=${ip}`);
  void err;

  if (res.headersSent) return;
  res.status(500).json({ code: 500, msg: '服务异常' });
});

// 启动服务器
const host = getHostFromArgv() ?? HOST;
app.listen(Number(PORT), host, () => {
  console.log(`🚀 后端服务器运行在 http://${host}:${PORT}`);
  console.log(`📡 健康检查: http://${host}:${PORT}/api/health`);
  console.log(`💬 AI 对话接口: http://${host}:${PORT}/api/chat`);
});
