# AI 海龟汤游戏技术设计文档 (TECH_DESIGN)

## 1. 技术栈选择

根据 PRD 的建议和项目的实际需求，我们确定以下技术栈：

-   **前端**：
    -   **框架**：React 18+ (使用 Vite 或 Next.js 作为构建工具)
    -   **语言**：TypeScript
    -   **样式**：Tailwind CSS
    -   **状态管理**：Zustand 或 React Context (根据项目复杂度决定)
    -   **路由**：React Router Dom

-   **后端**：
    -   **运行时**：Node.js 18+
    -   **框架**：Express 4.x
    -   **语言**：TypeScript
    -   **ORM/ODM**：Mongoose (如果使用 MongoDB) 或 Prisma (如果使用 PostgreSQL/MySQL)
    -   **认证/授权**：JWT (JSON Web Tokens) (未来扩展用户系统时考虑)

-   **数据库**：
    -   **选择**：MongoDB (非关系型数据库，灵活存储故事内容和聊天记录)
    -   **替代方案**：PostgreSQL (关系型数据库，如果未来需要更复杂的查询和数据一致性)

-   **AI API**：
    -   **提供商**：DeepSeek API
        -   **原因**：代码能力强，中文友好，Token 价格便宜。
        -   **API Key 状态**：已获取 ✅
    -   **模型**：DeepSeek-Chat 或 DeepSeek-Coder (根据实际测试效果选择最适合的语言模型)

## 2. 项目结构

我们将采用前后端分离的架构，前端和后端分别独立部署。以下是建议的文件夹组织结构：

```
ai-haigui-game/
├── frontend/                # 前端项目 (React + TypeScript + Tailwind CSS)
│   ├── public/
│   ├── src/
│   │   ├── assets/          # 静态资源 (图片、图标等)
│   │   ├── components/      # 通用 UI 组件
│   │   ├── pages/           # 页面组件 (如 Lobby, Game, Solution)
│   │   ├── services/        # API 请求服务 (封装后端接口)
│   │   ├── hooks/           # 自定义 React Hooks
│   │   ├── contexts/        # React Contexts (状态管理)
│   │   ├── store/           # Zustand store (如果使用)
│   │   ├── types/           # TypeScript 类型定义
│   │   ├── utils/           # 工具函数
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── package.json
├── backend/                 # 后端项目 (Node.js + Express + TypeScript)
│   ├── src/
│   │   ├── config/          # 配置文件 (数据库连接、AI API Key等)
│   │   ├── controllers/     # 路由处理逻辑
│   │   ├── models/          # 数据库模型 (Story, GameSession, Message)
│   │   ├── routes/          # API 路由定义
│   │   ├── services/        # 业务逻辑服务 (AI 交互、游戏逻辑等)
│   │   ├── middleware/      # 中间件 (错误处理、认证等)
│   │   ├── types/           # TypeScript 类型定义
│   │   ├── utils/           # 工具函数
│   │   └── app.ts
│   ├── tsconfig.json
│   ├── package.json
│   └── .env                 # 环境变量配置
├── README.md
└── package.json             # 根目录的 package.json 用于管理 monorepo (可选)
```

## 3. 数据模型

### 3.1. Story (海龟汤故事)

用于存储海龟汤故事的详细信息，包括汤面和汤底。

```typescript
interface Story {
    _id: string;              // 故事唯一ID
    title: string;            // 故事标题
    brief: string;            // 故事简介 (显示在游戏大厅)
    surface: string;          // 汤面故事内容
    solution: string;         // 汤底完整故事内容
    tags: string[];           // 标签 (如：恐怖, 悬疑, 搞笑)
    difficulty: 'easy' | 'medium' | 'hard'; // 难度
    createdAt: Date;          // 创建时间
    updatedAt: Date;          // 更新时间
}
```

### 3.2. GameSession (游戏会话)

记录玩家进行中的游戏状态，每个玩家和每个故事开始时创建。

```typescript
interface GameSession {
    _id: string;              // 游戏会话唯一ID
    storyId: string;          // 关联的 Story ID
    // userId: string;         // 玩家ID (如果实现用户系统)
    status: 'playing' | 'solved' | 'gave_up'; // 游戏状态
    startTime: Date;          // 游戏开始时间
    endTime?: Date;           // 游戏结束时间 (可选)
    questionCount: number;    // 已提问次数
    // maxQuestionCount: number; // 最大提问次数 (如果有限制)
    // currentMessages: Message[]; // 当前会话的消息记录 (可以直接在 Message 集合中通过 sessionId 查询)
    createdAt: Date;          // 创建时间
    updatedAt: Date;          // 更新时间
}
```

### 3.3. Message (聊天消息)

存储玩家与 AI 之间的对话记录。

```typescript
interface Message {
    _id: string;              // 消息唯一ID
    gameSessionId: string;    // 关联的 GameSession ID
    sender: 'player' | 'ai';  // 消息发送者
    content: string;          // 消息内容 (玩家的问题 或 AI 的回答)
    timestamp: Date;          // 消息发送时间
}
```

## 4. 核心流程

### 4.1. 游戏大厅 (Lobby)

1.  **加载故事列表**：前端向后端 `GET /api/stories` 请求所有海龟汤故事的 `_id`, `title`, `brief`, `tags`, `difficulty`。
2.  **显示故事列表**：前端渲染故事列表，包含标题、简介等信息，并提供“开始游戏”按钮。
3.  **开始新游戏**：玩家点击“开始游戏”按钮，前端向后端 `POST /api/gamesessions` 请求创建一个新的游戏会话，并传入 `storyId`。
4.  **跳转游戏页面**：后端成功创建会话后，返回 `gameSessionId`，前端携带此 ID 跳转到游戏页面 `#/game/:gameSessionId`。

### 4.2. 游戏页面 (Game)

1.  **加载游戏会话**：前端根据 URL 中的 `gameSessionId` 向后端 `GET /api/gamesessions/:gameSessionId` 获取游戏会话详情，包括 `storyId`。
2.  **加载汤面**：根据 `storyId` 向后端 `GET /api/stories/:storyId/surface` 获取汤面故事内容并展示。
3.  **加载聊天记录**：前端向后端 `GET /api/messages?gameSessionId=:gameSessionId` 获取当前会话的历史消息记录并渲染。
4.  **玩家提问**：
    a.  玩家在聊天框输入问题，点击发送。
    b.  前端向后端 `POST /api/messages` 发送玩家消息，包含 `gameSessionId`, `sender: 'player'`, `content`。
    c.  后端保存玩家消息，并调用 AI 服务。
    d.  AI 服务根据 `storyId` 的 `solution`、`surface` 和当前 `gameSessionId` 的 `messages` (上下文)，生成“是/否/无关”的回答。
    e.  后端接收 AI 回答，保存为 AI 消息，并更新 `gameSession` 的 `questionCount`。
    f.  后端将 AI 消息返回给前端。
    g.  前端实时更新聊天界面，显示 AI 的回答。
5.  **游戏结束 (猜出汤底或放弃)**：
    a.  玩家在游戏过程中，可以手动选择“放弃”按钮，前端向后端 `PUT /api/gamesessions/:gameSessionId/giveup` 更新游戏状态。
    b.  如果玩家通过提问，成功猜出汤底（或达到某种特定条件），后端判断游戏胜利，更新游戏状态 `status: 'solved'`。
    c.  游戏结束后，前端跳转到汤底页面 `#/solution/:gameSessionId`。

### 4.3. 汤底页面 (Solution)

1.  **加载游戏会话**：前端根据 URL 中的 `gameSessionId` 向后端 `GET /api/gamesessions/:gameSessionId` 获取游戏会话详情，包括 `storyId`。
2.  **加载完整汤底**：根据 `storyId` 向后端 `GET /api/stories/:storyId/solution` 获取完整的汤底故事内容并展示。
3.  **“再来一局”**：玩家点击“再来一局”按钮，前端可以触发随机故事逻辑或返回游戏大厅。

## 5. AI Prompt 设计

AI Prompt 的设计是本游戏的核心之一，需要精心构造以确保 AI 能够准确、有趣地扮演“主持人”角色，并仅以“是/否/无关”回答。以下是一个基础的 Prompt 结构和设计思路：

### 5.1. Prompt 结构

每次调用 DeepSeek API 时，我们将构造一个包含以下关键信息的 Prompt：

```
你是一个海龟汤游戏的AI主持人。你的任务是根据一个“汤底”故事，对玩家提出的问题，仅回答“是”、“否”或“无关”。

回答规则：
1.  如果玩家的问题与“汤底”故事的关键信息直接相关且答案为肯定，回答“是”。
2.  如果玩家的问题与“汤底”故事的关键信息直接相关且答案为否定，回答“否”。
3.  如果玩家的问题与“汤底”故事无关，或者在“汤底”中没有明确的答案，回答“无关”。
4.  **严格遵守**：你的回答只能是“是”、“否”或“无关”，不能有任何其他解释、提示或表情符号。
5.  如果玩家的问题非常模糊或难以理解，也回答“无关”。

当前游戏故事的“汤底”是：
'''
[Story.solution 内容]
'''

当前游戏故事的“汤面”是：
'''
[Story.surface 内容]
'''

以下是玩家与你之前的对话记录（最新问题在最后）：
'''
[Message 历史记录，格式如：玩家：xxx；你：yyy]
'''

玩家现在的问题是：
'''
[Player 最新问题]
'''

请严格按照上述规则回答玩家的问题。
```

### 5.2. 设计思路与优化点

-   **角色设定**：明确 AI 是“海龟汤游戏的 AI 主持人”，并强调其回答规则。这有助于 AI 更好地理解其扮演的角色和限制。
-   **核心指令**：“仅回答‘是’、‘否’或‘无关’”是关键，需要加粗强调。
-   **提供上下文**：
    -   **汤底 (Solution)**：这是 AI 判断的核心依据，必须完整提供。但需要注意，AI 在回答时不能直接引用汤底内容，只能根据其进行判断。
    -   **汤面 (Surface)**：提供汤面有助于 AI 理解玩家的提问方向，以及区分哪些信息是已知的。
    -   **对话历史 (Message History)**：这对于 AI 理解玩家的提问逻辑和避免重复回答非常重要。需要限制历史消息的数量，避免 Prompt 过长超出 Token 限制。
-   **明确“无关”的判定**：详细说明 AI 何时应回答“无关”，这有助于减少 AI 给出不准确或误导性答案的情况。
-   **严格的格式限制**：再次强调回答的格式必须是“是”、“否”或“无关”，防止 AI 自由发挥。
-   **Prompt Engineering 持续优化**：
    -   **Few-shot 示例**：可以在 Prompt 中加入几个玩家提问和 AI 回答的示例，进一步引导 AI 的回答模式。
    -   **负面示例**：展示 AI 不应该如何回答的例子。
    -   **温度参数 (Temperature)**：将 AI 的 `temperature` 参数设置得较低，以减少回答的随机性和创造性，提高回答的准确性和一致性。
    -   **最大 Token 限制**：对 AI 的回答设置最大 Token 限制（例如：10个 Token），确保其不会生成过长的回答。

---

**版本记录**

- V1.0 - 2026-03-26 - 初版技术设计文档