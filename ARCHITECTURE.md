```mermaid
graph TD
    subgraph 用户端
        A[用户浏览器]
    end

    subgraph 前端部署 (Vercel)
        B(Vercel 部署的前端)
    end

    subgraph 后端服务
        C{Node.js 后端服务}
    end

    subgraph 外部服务
        D{{DeepSeek API}}
    end

    A -- 访问 --> B
    B -- API 请求 (HTTP/HTTPS) --> C
    C -- AI 请求 (HTTP/HTTPS) --> D
    D -- AI 响应 --> C
    C -- API 响应 (HTTP/HTTPS) --> B
```