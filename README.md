# 藏途・西藏文化与旅行智能助手

藏途是一个面向西藏文化、历史、旅行与非物质文化遗产的全栈智能应用。

## 主要功能

- **智能体对话 (Agent)**
  基于 Genkit 的图式工作流，自动拆解用户需求 (查询、回复、通知)，调用内置的 `DatabaseSearcher` (向量检索) 和 `ReplyTyper` (人格化回复)，支持流式输出。
- **知识库 (RAG)**
  内置西藏文化、节日、非遗等结构化数据，同时支持通过本地 Ollama 嵌入模型 (`nomic-embed-text-v2-moe`) 对文档进行向量化检索。
- **用户与权限**
  基于 JWT 的注册 / 登录 / 资料管理，支持头像上传与裁剪 (Sharp)。
- **攻略与资源库**
  提供按分类筛选的旅行攻略、节日、艺术、人物故事等内容，前端通过卡片和轮播展示。
- **会话管理**
  历史对话持久化 (JSONL)，支持新建、删除、切换会话，并自动生成会话标题。

## 技术栈

### 后端 (`backend/`)

- **运行时** ：Node.js
- **语言**：TypeScript
- **框架**：Express 5
- **AI 编排**：Genkit (含 `@genkit-ai/compat-oai`、`genkitx-graph`)
- **数据库**：JSONL 文件 (用户、会话、RAG 向量)
- **向量嵌入** ：Ollama(`nomic-embed-text-v2-moe:latest`)
- **图像处理**：Sharp
- **认证** ：JWT(`jsonwebtoken`)
- **其他**：dotenv、cors、uuid

### 前端 (`frontend/`)

- **框架**：Svelte 5 (运行态)
- **构建工具**：Vite 8 + Rolldown
- **语言**：TypeScript
- **样式**：Tailwind CSS 4 + shadcn-svelte (Maia 风格)
- **路由**：`svelte-spa-router`
- **UI 组件**：bits-ui、vaul-svelte (抽屉)、embla-carousel (轮播)
- **Markdown 渲染**：marked
- **图标**：Remixicon

## 快速开始

### 前置条件

- Node.js ≥ 20
- npm ≥ 10
- Ollama 本地运行，用于向量嵌入

### 1. 克隆仓库

```bash
git clone <repository-url>
cd .
```

### 2. 安装依赖

```bash
cd backend
npm install

cd frontend
npm install
```

### 3. 配置环境变量

在 `backend/` 目录下创建 `.env` 文件 (参考 `example.env`)：

```env
MOD = "deepseek-chat"
URL = "https://api.deepseek.com/v1"
KEY = ""
```

> 如果你使用其他 OpenAI 兼容接口，修改 `URL` 和 `KEY` 即可。

### 4. 准备 RAG 知识库

后端依赖 `backend/rag.jsonl` 存放向量化数据。若没有此文件，可运行：

```bash
cd backend
npm run build
npx tsx src/rag.ts
```

该脚本会读取 `backend/tibet.jsonl` (示例文档) 并调用本地 Ollama 生成向量。\
**注意**：确保 Ollama 已运行，且已拉取 `nomic-embed-text-v2-moe:latest`。

### 5. 启动服务

```bash
cd backend
npm run start

cd frontend
npm run dev
```

访问 `http://localhost:5173` 即可使用。

## 主要 API 端点

| 路径                    | 方法      | 描述                         |
| ----------------------- | --------- | ---------------------------- |
| `/authorize/register`   | POST      | 用户注册                     |
| `/authorize/login`      | POST      | 用户登录                     |
| `/authorize/profile`    | GET / PUT | 获取 / 更新用户资料 (需认证) |
| `/agent/create`         | GET       | 创建新会话 (需认证)          |
| `/agent/chat`           | POST      | 发送消息 (支持 SSE 流式)     |
| `/agent/chat/temporary` | POST      | 临时对话 (无需登录)          |
| `/library`              | GET       | 获取知识库分类列表           |
| `/guide/tabs`           | GET       | 获取攻略标签页               |
| `/guide`                | GET       | 获取攻略条目 (可过滤 tab)    |

> 详细请求 / 响应格式可查看前端 `interface/*.ts` 或后端路由代码。

## 智能体工作流说明

智能体基于 Genkit 的图式执行器，流程如下：

1. **RequirementExtractor**：分析用户输入，生成有序任务列表 (`todoList`)，每个任务指定执行器 (`DatabaseSearcher` 或 `ReplyTyper`)。
2. **Router**：按优先级调度未完成任务，若全部完成则进入 `Terminator`。
3. **Executor**：调用具体执行器，并更新状态 (知识库检索结果、回复内容)。
4. **Terminator**：生成会话标题，返回最终回复和引用来源。

执行器扩展：可在请求中传入 `extraExecutors`，实现自定义功能。

## 前端主题与定制

- 使用 Tailwind CSS 4 + shadcn-svelte 的 “Maia” 风格，支持明暗主题 (通过 `mode-watcher` 自动切换)。
- 颜色变量定义在 `frontend/src/app.css`，可全局调整。
- 组件均位于 `frontend/src/lib/components/ui/`，遵循 shadcn-svelte 规范。

## 构建与部署

### 后端生产构建

```bash
cd backend
npm run build
```

### 前端生产构建

```bash
cd frontend
npm run build
```

## 贡献与许可

本项目为个人学习与兴趣项目，欢迎提交 Issue 或 Pull Request。

## 致谢

- [Genkit](https://github.com/firebase/genkit) 提供 AI 工作流引擎
- [shadcn-svelte](https://shadcn-svelte.com/) 提供高质量 UI 组件
- [Remixicon](https://remixicon.com/) 图标库
