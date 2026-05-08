# Auth.js v5 (NextAuth) 完整配置指南

本文档详细说明如何配置 Auth.js v5（NextAuth v5）认证系统。

## 目录

1. [环境变量配置](#1-环境变量配置)
2. [OAuth应用创建](#2-oauth应用创建)
3. [数据库配置](#3-数据库配置)
4. [启动应用](#4-启动应用)

---

## 1. 环境变量配置

创建 `.env.local` 文件：

```bash
# ===========================================
# Auth.js 配置 (必需)
# ===========================================
AUTH_SECRET="your-auth-secret-key-at-least-32-characters-long"

# 基础URL
NEXTAUTH_URL="http://localhost:3000"

# ===========================================
# OAuth Providers (GitHub & Google)
# ===========================================
# GitHub OAuth
AUTH_GITHUB_ID="your-github-oauth-app-client-id"
AUTH_GITHUB_SECRET="your-github-oauth-app-client-secret"

# Google OAuth  
AUTH_GOOGLE_ID="your-google-oauth-client-id"
AUTH_GOOGLE_SECRET="your-google-oauth-client-secret"

# ===========================================
# 数据库配置 (Neon PostgreSQL)
# ===========================================
DATABASE_URL="postgresql://user:password@ep-xxx-xxx-xxx-123456.us-east-2.aws.neon.tech/neondb?sslmode=require"

# ===========================================
# 云平台 API Token (可选)
# ===========================================
CLOUDFLARE_API_TOKEN="your-cloudflare-api-token"
VERCEL_API_TOKEN="your-vercel-api-token"
NETLIFY_ACCESS_TOKEN="your-netlify-access-token"
```

### 生成 AUTH_SECRET

```bash
# 方法1: 使用 Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# 方法2: 使用 OpenSSL
openssl rand -base64 32

# 方法3: 使用随机字符串生成器
# 访问 https://generate-secret.vercel.app/32
```

---

## 2. OAuth应用创建

### 2.1 GitHub OAuth

1. 访问 [GitHub Developer Settings](https://github.com/settings/developers)
2. 点击 **New OAuth App**
3. 填写信息：
   - **Application Name**: `Cloud Monitor`
   - **Homepage URL**: `http://localhost:3000`
   - **Authorization callback URL**: 
     ```
     http://localhost:3000/api/auth/callback/github
     ```
4. 点击 **Register application**
5. 复制 **Client ID** 和 **Client Secret**

### 2.2 Google OAuth

1. 访问 [Google Cloud Console](https://console.cloud.google.com)
2. 创建新项目或选择现有项目
3. 启用 **Google+ API** (如果未启用)
4. 进入 **Credentials** → **OAuth consent screen**
5. 填写应用信息：
   - **App name**: `Cloud Monitor`
   - **User support email**: 您的邮箱
   - **Developer contact**: 您的邮箱
6. 点击 **Save and Continue**
7. 进入 **Credentials** → **Create Credentials** → **OAuth client ID**
8. 选择 **Web application**
9. 配置：
   - **Name**: `Cloud Monitor`
   - **Authorized JavaScript origins**: `http://localhost:3000`
   - **Authorized redirect URIs**: 
     ```
     http://localhost:3000/api/auth/callback/google
     ```
10. 点击 **Create**
11. 复制 **Client ID** 和 **Client Secret**

---

## 3. 数据库配置

### 3.1 Neon PostgreSQL

1. 访问 [Neon Console](https://console.neon.tech)
2. 创建项目，复制连接字符串

### 3.2 初始化数据库

```bash
# 安装依赖
npm install

# 推送数据库 schema
npx prisma db push

# 生成 Prisma Client
npx prisma generate
```

这将自动创建所有必需的表：
- `User` - 用户信息
- `Account` - OAuth 账户
- `Session` - 会话信息
- `VerificationToken` - 邮箱验证 Token
- `PlatformConnection` - 云平台连接
- `UsageData` - 使用量数据
- `Alert` - 告警配置
- `CostData` - 成本数据

---

## 4. 启动应用

```bash
# 启动开发服务器
npm run dev
```

访问 **http://localhost:3000/auth/signin**

---

## Auth.js v5 新特性

### 4.1 简化的配置

```typescript
// src/lib/auth.ts
import NextAuth from "next-auth"
import GitHub from "next-auth/providers/github"

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [GitHub],
})
```

### 4.2 新的导出方式

```typescript
// API Route
import { handlers } from "@/lib/auth"
export const { GET, POST } = handlers

// Server Component
import { auth } from "@/lib/auth"
const session = await auth()

// Middleware
import { auth } from "@/lib/auth"
export default auth((req) => {
  // 保护路由
})
```

### 4.3 改进的 Middleware

```typescript
// src/middleware.ts
import { auth } from "@/lib/auth"

export default auth((req) => {
  const isLoggedIn = !!req.auth
  const { pathname } = req.nextUrl

  if (pathname.startsWith("/auth") && isLoggedIn) {
    return Response.redirect(new URL("/", req.url))
  }

  if (!isLoggedIn && pathname !== "/auth/signin") {
    return Response.redirect(new URL("/auth/signin", req.url))
  }
})

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}
```

### 4.4 Credentials Provider

```typescript
Credentials({
  credentials: {
    email: { label: "Email", type: "email" },
    password: { label: "Password", type: "password" },
  },
  async authorize(credentials) {
    // 验证逻辑
  },
})
```

---

## 常见问题

### Q: Auth.js v5 需要 AUTH_SECRET 吗？
**A:** 是的，必须设置。运行以下命令生成：
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Q: OAuth callback URL 是什么格式？
**A:** 格式为：
```
http://localhost:3000/api/auth/callback/{provider}
```
例如：
- GitHub: `http://localhost:3000/api/auth/callback/github`
- Google: `http://localhost:3000/api/auth/callback/google`

### Q: 如何测试认证是否正常工作？
1. 启动应用：`npm run dev`
2. 访问 `/auth/signin`
3. 点击 GitHub 或 Google 登录按钮
4. 如果跳转到平台登录页面并成功返回，说明配置正确

### Q: 数据库连接失败怎么办？
1. 确认 `DATABASE_URL` 正确
2. 确保包含 `?sslmode=require`
3. 检查 Neon 控制台的连接状态

### Q: 如何在生产环境配置？
**A:** 在 Vercel 环境变量中添加：
- `AUTH_SECRET`
- `AUTH_GITHUB_ID`
- `AUTH_GITHUB_SECRET`
- `AUTH_GOOGLE_ID`
- `AUTH_GOOGLE_SECRET`
- `DATABASE_URL`

---

## 安全建议

1. **绝不**将 `.env.local` 提交到 Git
2. **使用强密码**：至少 12 位，包含大小写字母、数字、特殊字符
3. **定期轮换** OAuth Client Secrets
4. **启用 HTTPS**：生产环境必须使用 HTTPS
5. **限制回调域名**：在 OAuth 应用设置中限制授权回调域名

---

## 下一步

配置完成后，您可以选择：
1. 配置云平台 API Token（查看 [SETUP.md](SETUP.md)）
2. 开始使用应用
3. 部署到 Vercel（查看 [SETUP.md](SETUP.md)）

如有任何问题，请检查：
- [Auth.js 官方文档](https://authjs.dev)
- [NextAuth.js GitHub](https://github.com/nextauthjs/next-auth)
