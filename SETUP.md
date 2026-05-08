# 云平台使用量监控应用 - 环境配置指南

本文档详细说明如何配置数据库、认证系统和云平台OAuth授权。

## 目录

1. [环境变量配置](#1-环境变量配置)
2. [Neon PostgreSQL数据库设置](#2-neon-postgresql数据库设置)
3. [NextAuth认证配置](#3-nextauth认证配置)
4. [云平台OAuth授权配置](#4-云平台oauth授权配置)
5. [Vercel部署配置](#5-vercel部署配置)

---

## 1. 环境变量配置

在项目根目录创建 `.env.local` 文件：

```bash
# ===========================================
# 数据库配置 (Neon PostgreSQL)
# ===========================================
DATABASE_URL="postgresql://user:password@ep-xxx-xxx-xxx-123456.us-east-2.aws.neon.tech/neondb?sslmode=require"
DIRECT_URL="postgresql://user:password@ep-xxx-xxx-xxx-123456.us-east-2.aws.neon.tech/neondb?sslmode=require"

# ===========================================
# NextAuth 配置
# ===========================================
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-super-secret-key-at-least-32-characters"

# GitHub OAuth
GITHUB_ID="your-github-oauth-app-client-id"
GITHUB_SECRET="your-github-oauth-app-client-secret"

# Google OAuth
GOOGLE_ID="your-google-oauth-client-id"
GOOGLE_SECRET="your-google-oauth-client-secret"

# 邮件服务 (可选，用于邮箱验证)
EMAIL_SERVER_HOST="smtp.gmail.com"
EMAIL_SERVER_PORT="587"
EMAIL_SERVER_USER="your-email@gmail.com"
EMAIL_SERVER_PASSWORD="your-app-password"
EMAIL_FROM="noreply@yourdomain.com"

# ===========================================
# 云平台 API 令牌 (手动配置时使用)
# ===========================================
# Cloudflare
CLOUDFLARE_API_TOKEN="your-cloudflare-api-token"
CLOUDFLARE_ACCOUNT_ID="your-cloudflare-account-id"

# Vercel
VERCEL_API_TOKEN="your-vercel-api-token"
VERCEL_TEAM_ID="your-vercel-team-id"

# Netlify
NETLIFY_ACCESS_TOKEN="your-netlify-access-token"

# ===========================================
# 应用配置
# ===========================================
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

---

## 2. Neon PostgreSQL数据库设置

### 2.1 创建Neon项目

1. 访问 [Neon Console](https://console.neon.tech)
2. 注册并登录账号
3. 点击 "Create Project"
4. 填写项目信息：
   - **Project Name**: `cloud-monitor`
   - **Region**: 选择离您最近的区域（如 `US East`）
   - **Database Name**: `neondb`
   - **Username**: 记录下来
   - **Password**: 记录下来（点击 "Generate" 会自动生成）

### 2.2 获取连接字符串

在项目详情页，找到 **Connection Details**：

```bash
# 标准连接字符串
postgresql://username:password@ep-xxx-xxx-xxx-123456.us-east-2.aws.neon.tech/neondb?sslmode=require

# 池化连接字符串 (推荐用于Serverless)
postgresql://username:password@ep-xxx-xxx-xxx-123456.us-east-2.aws.neon.tech/neondb?sslmode=require&connection_limit=1
```

### 2.3 初始化数据库

运行 Prisma 迁移：

```bash
npx prisma db push
```

这将自动创建所有数据库表。

---

## 3. NextAuth认证配置

### 3.1 GitHub OAuth 应用创建

1. 访问 [GitHub Developer Settings](https://github.com/settings/developers)
2. 点击 "New OAuth App"
3. 填写信息：
   - **Application Name**: `Cloud Monitor`
   - **Homepage URL**: `http://localhost:3000`
   - **Authorization callback URL**: `http://localhost:3000/api/auth/callback/github`
4. 点击 "Register application"
5. 复制 **Client ID** 和 **Client Secret**

### 3.2 Google OAuth 应用创建

1. 访问 [Google Cloud Console](https://console.cloud.google.com)
2. 创建新项目或选择现有项目
3. 启用 **Google+ API**
4. 进入 **Credentials** → **OAuth consent screen**
5. 填写应用信息：
   - **App name**: `Cloud Monitor`
   - **User support email**: 您的邮箱
   - **Developer contact**: 您的邮箱
6. 创建 **OAuth 2.0 Client ID**：
   - **Application type**: Web application
   - **Authorized JavaScript origins**: `http://localhost:3000`
   - **Authorized redirect URIs**: `http://localhost:3000/api/auth/callback/google`
7. 复制 **Client ID** 和 **Client Secret**

### 3.3 邮箱认证配置 (可选)

推荐使用 Gmail 的 App Password：

1. 访问 [Gmail Security Settings](https://myaccount.google.com/security)
2. 启用 **2-Step Verification**
3. 进入 **App passwords**
4. 选择应用为 "Mail"，设备为 "Other (Custom name)"
5. 生成密码并复制

---

## 4. 云平台OAuth授权配置

### 4.1 Cloudflare OAuth 配置

Cloudflare **不支持直接的OAuth授权**获取使用数据，但您可以：

#### 方式一：API Token（推荐）

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com)
2. 进入 **Profile** → **API Tokens**
3. 点击 **Create Token**
4. 选择 **Create Custom Token**
5. 配置权限：
   - **Account**:
     - `Workers Scripts:Edit` (读取Workers分析)
     - `Account Settings:Read`
   - **Zone**:
     - `Zone:Read`
     - `DNS:Read`
6. 添加账户资源（选择您的账户）
7. 创建并复制Token

#### 方式二：Account ID

1. 登录 Cloudflare Dashboard
2. 在任意域名右侧点击 **Overview**
3. 右侧栏底部找到 **Account ID**

```bash
# 在 .env.local 中配置
CLOUDFLARE_API_TOKEN="your-api-token"
CLOUDFLARE_ACCOUNT_ID="your-account-id"
```

### 4.2 Vercel OAuth 配置

Vercel **支持OAuth授权**：

1. 访问 [Vercel Account Settings](https://vercel.com/account/tokens)
2. 进入 **OAuth Applications** 或直接使用 **Tokens**
3. 创建新的 Token 或 OAuth App：
   - **Name**: `Cloud Monitor`
   - **Redirect URL**: `http://localhost:3000/api/auth/callback/vercel` (需要自定义实现)

#### API Token 方式（简单）：

```bash
# 在 .env.local 中配置
VERCEL_API_TOKEN="your-vercel-token"
VERCEL_TEAM_ID="your-team-id"  # 可选，在团队中使用
```

获取Token：
1. 在 Vercel Settings → Tokens
2. 点击 "Create"
3. 填写名称和范围
4. 复制Token

### 4.3 Netlify OAuth 配置

Netlify **支持OAuth授权**：

#### OAuth Access Token（推荐）：

1. 登录 [Netlify](https://app.netlify.com)
2. 进入 **User Settings** → **OAuth**
3. 点击 **Add personal access token**
4. 填写描述（如 "Cloud Monitor"）
5. 创建并复制Token

```bash
# 在 .env.local 中配置
NETLIFY_ACCESS_TOKEN="your-netlify-access-token"
```

---

## 5. Vercel部署配置

### 5.1 Vercel项目创建

1. 安装 Vercel CLI：
```bash
npm install -g vercel
```

2. 登录 Vercel：
```bash
vercel login
```

3. 在项目目录部署：
```bash
vercel
```

4. 配置生产环境：
```bash
vercel --prod
```

### 5.2 环境变量配置

在 Vercel Dashboard 中配置所有环境变量：

1. 进入项目 → **Settings** → **Environment Variables**
2. 添加所有 `.env.local` 中的变量（除了 `NEXTAUTH_URL`，Vercel自动设置）
3. 重新部署

### 5.3 数据库连接

Neon支持直接连接，无需额外配置。确保 `DATABASE_URL` 包含 `?sslmode=require`。

### 5.4 自定义域名（可选）

1. 进入项目 → **Settings** → **Domains**
2. 添加您的域名
3. 配置DNS记录

---

## 6. 本地开发启动

配置完成后，按以下步骤启动：

```bash
# 1. 进入项目目录
cd cloud-monitor

# 2. 安装依赖
npm install

# 3. 初始化数据库
npx prisma db push

# 4. 生成Prisma Client
npx prisma generate

# 5. 启动开发服务器
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000)

---

## 7. 故障排除

### 数据库连接失败

- 检查 `DATABASE_URL` 是否正确
- 确保包含 `?sslmode=require`
- 检查 Neon 控制台是否允许您的IP

### OAuth登录失败

- 确认 callback URL 完全匹配
- 检查 Client ID 和 Secret 是否正确
- 确保 OAuth 应用已启用

### 云平台数据获取失败

- 验证 API Token 是否有效
- 检查 Token 权限是否足够
- 查看 Vercel 函数日志获取详细错误

### Prisma 迁移问题

```bash
# 重置数据库
npx prisma db push --force-reset

# 重新生成
npx prisma generate
```

---

## 8. 安全建议

1. **绝不**将 `.env.local` 提交到版本控制
2. 定期轮换 API Token
3. 使用强密码和OAuth而非简单密码
4. 限制数据库连接数的池化连接
5. 在 Vercel 中启用 **Vercel Firewall**
6. 定期检查 Neon 的使用量异常

---

## 9. 扩展：实现云平台原生OAuth

如果您希望实现云平台的原生OAuth授权流程（如Vercel/Netlify的OAuth），需要添加以下路由：

```typescript
// src/app/api/auth/callback/vercel/route.ts
import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get("code")

  if (!code) {
    return NextResponse.json({ error: "No code provided" }, { status: 400 })
  }

  // 交换 code 获取 access token
  const tokenResponse = await fetch("https://api.vercel.com/v1/oauth/access_token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: process.env.VERCEL_CLIENT_ID,
      client_secret: process.env.VERCEL_CLIENT_SECRET,
      code,
    }),
  })

  const tokenData = await tokenResponse.json()

  // 保存到数据库
  // ...

  return NextResponse.redirect("/settings/api-keys?success=true")
}
```

如需实现完整的OAuth流程，请告知我，我可以为您添加详细的实现代码。

---

## 获取帮助

如果遇到问题：
1. 查看 [NextAuth文档](https://next-auth.js.org)
2. 查看 [Prisma文档](https://prisma.io/docs)
3. 查看 [Neon文档](https://neon.tech/docs)
4. 检查各云平台的API文档

祝您配置顺利！🚀
