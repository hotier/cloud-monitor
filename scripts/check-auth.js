#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔍 Cloud Monitor - Auth.js 配置检查工具\n');

let hasErrors = false;

function checkFile(filePath, description) {
  console.log(`📄 检查 ${description}: ${filePath}`);
  if (fs.existsSync(filePath)) {
    console.log('   ✅ 文件存在\n');
    return true;
  } else {
    console.log('   ❌ 文件不存在\n');
    hasErrors = true;
    return false;
  }
}

function checkEnvVar(varName, description) {
  console.log(`🔑 检查 ${description}: ${varName}`);
  const value = process.env[varName];
  if (value) {
    console.log(`   ✅ 已配置\n`);
    return true;
  } else {
    console.log(`   ⚠️  未配置\n`);
    return false;
  }
}

console.log('=== 1. 检查关键文件 ===\n');
checkFile('./src/lib/auth.ts', 'Auth.js 配置文件');
checkFile('./src/middleware.ts', '认证中间件');
checkFile('./src/app/api/auth/[...nextauth]/route.ts', 'Auth.js API 路由');
checkFile('./prisma/schema.prisma', 'Prisma Schema');

console.log('=== 2. 检查环境变量 ===\n');
console.log('💡 请确保在 .env.local 中配置以下变量：\n');
console.log('必需:');
console.log('  AUTH_SECRET=<32位随机密钥>');
console.log('  DATABASE_URL=<PostgreSQL连接字符串>');
console.log('\nOAuth (至少配置一个):');
console.log('  AUTH_GITHUB_ID=<GitHub OAuth Client ID>');
console.log('  AUTH_GITHUB_SECRET=<GitHub OAuth Client Secret>');
console.log('  AUTH_GOOGLE_ID=<Google OAuth Client ID>');
console.log('  AUTH_GOOGLE_SECRET=<Google OAuth Client Secret>');

console.log('\n=== 3. 快速配置指南 ===\n');
console.log('1️⃣  生成 AUTH_SECRET:');
console.log('   node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"');
console.log('\n2️⃣  创建 OAuth 应用:');
console.log('   - GitHub: https://github.com/settings/developers');
console.log('   - Google: https://console.cloud.google.com');
console.log('\n3️⃣  启动应用:');
console.log('   npm install');
console.log('   npx prisma db push');
console.log('   npm run dev');
console.log('\n');

console.log('=== 4. 故障排除 ===\n');
console.log('❌ AUTH_SECRET 缺失:');
console.log('   运行: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"');
console.log('   将输出添加到 .env.local\n');

console.log('❌ 数据库连接失败:');
console.log('   1. 检查 Neon Console 中的连接字符串');
console.log('   2. 确保包含 ?sslmode=require');
console.log('   3. 运行: npx prisma db push\n');

console.log('❌ OAuth 登录失败:');
console.log('   1. 检查 callback URL 是否正确');
console.log('   2. 确认 Client ID 和 Secret 正确');
console.log('   3. 确认 OAuth 应用已启用\n');

if (!hasErrors) {
  console.log('✅ 配置文件检查完成！');
  console.log('\n💡 下一步:');
  console.log('1. 配置环境变量');
  console.log('2. 运行 npm install');
  console.log('3. 运行 npx prisma db push');
  console.log('4. 运行 npm run dev');
  console.log('5. 访问 http://localhost:3000/auth/signin\n');
}

process.exit(hasErrors ? 1 : 0);
