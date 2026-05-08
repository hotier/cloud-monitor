# 云平台使用量监控应用 (Cloud Monitor)

一个专业的云平台使用量监控仪表板，帮助开发者集中管理和监控 Cloudflare、Vercel、Netlify 等主流云平台的服务使用情况、配额状态和成本分析。

## ✨ 功能特性

### 🔐 认证系统 (Auth.js v5)
- **多方式登录** - GitHub、Google OAuth + 邮箱密码
- **安全认证** - JWT Session + 数据库持久化
- **路由保护** - 自动重定向未登录用户
- **无缝体验** - OAuth 一键登录

### 📊 仪表板概览
- 实时聚合所有平台的关键指标
- 总请求次数、带宽使用、构建次数、成本估算
- 配额健康度环形图展示
- 活跃告警快速视图

### ⚡ 云平台真实数据
- **Cloudflare** - Workers、Pages、D1、R2 真实使用量
- **Vercel** - 函数调用、带宽、构建统计
- **Netlify** - 构建分钟、函数、带宽监控
- **数据存储** - PostgreSQL 数据库持久化

### 🔔 告警与成本
- 自定义告警阈值
- 多渠道通知
- 成本趋势分析
- 月度成本预测

## 🚀 快速开始

### 1. 环境要求
- Node.js 18.17 或更高版本
- PostgreSQL 数据库（推荐 Neon）

### 2. 安装依赖
```bash
cd cloud-monitor
npm install
```

### 3. 配置环境变量
创建 `.env.local` 文件：

```bash
# Auth.js 配置 (必需)
AUTH_SECRET="your-32-char-secret-key"
NEXTAUTH_URL="http://localhost:3000"

# OAuth (至少配置一个)
AUTH_GITHUB_ID="github-client-id"
AUTH_GITHUB_SECRET="github-client-secret"
AUTH_GOOGLE_ID="google-client-id"
AUTH_GOOGLE_SECRET="google-client-secret"

# 数据库
DATABASE_URL="postgresql://..."
```

**生成 AUTH_SECRET:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 4. 初始化数据库
```bash
npx prisma db push
npx prisma generate
```

### 5. 启动应用
```bash
npm run dev
```

访问 **http://localhost:3000/auth/signin**

## 📁 项目结构

```
cloud-monitor/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (dashboard)/       # 仪表板页面组
│   │   ├── api/              # API Routes
│   │   └── auth/             # 认证页面
│   ├── lib/
│   │   ├── auth.ts           # Auth.js 配置
│   │   ├── prisma.ts         # Prisma 客户端
│   │   └── services/         # 云平台 API 服务
│   ├── middleware.ts          # 路由保护中间件
│   └── hooks/                # 自定义 Hooks
├── prisma/
│   └── schema.prisma         # 数据库模型
├── AUTH_SETUP.md             # Auth.js 详细配置
├── SETUP.md                  # 完整环境配置
└── README.md
```

## 🔧 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| Next.js | 14.x | 全栈框架 |
| Auth.js | v5 | 认证系统 |
| Prisma | 5.x | ORM |
| PostgreSQL | - | 数据库 |
| Tailwind | 3.x | 样式 |
| Recharts | 2.x | 图表 |
| Framer Motion | 10.x | 动画 |

## 🔐 认证配置

详细配置指南请查看 [AUTH_SETUP.md](AUTH_SETUP.md)

### GitHub OAuth
1. 访问 [GitHub Developer Settings](https://github.com/settings/developers)
2. 创建 OAuth App
3. Callback URL: `http://localhost:3000/api/auth/callback/github`

### Google OAuth
1. 访问 [Google Cloud Console](https://console.cloud.google.com)
2. 创建 OAuth 2.0 Client ID
3. Callback URL: `http://localhost:3000/api/auth/callback/google`

## 💾 数据库

应用使用 Prisma ORM，支持 PostgreSQL。

### Neon (推荐)
1. 注册 [Neon Console](https://console.neon.tech)
2. 创建项目，复制连接字符串
3. 配置到 `DATABASE_URL`

## 🎨 设计特色

- **深色主题** - 专业监控仪表板风格
- **渐变配色** - 现代化视觉设计
- **流畅动画** - Framer Motion 交互
- **响应式布局** - 适配所有设备

## 📚 文档

- [AUTH_SETUP.md](AUTH_SETUP.md) - Auth.js 认证配置
- [SETUP.md](SETUP.md) - 完整环境配置指南
- [prisma/schema.prisma](prisma/schema.prisma) - 数据库模型

## 🚢 部署

### Vercel (推荐)
```bash
npm install -g vercel
vercel
```

在 Vercel Dashboard 配置环境变量后部署。

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License
