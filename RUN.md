# 运行说明

## 自动安装依赖（PowerShell）

由于环境变量问题，请使用完整路径执行 npm 命令：

```powershell
# 进入项目目录
cd d:\My_code\stats\cloud-monitor

# 安装依赖
& "C:\Program Files\nodejs\npm" install

# 启动开发服务器
& "C:\Program Files\nodejs\npm" run dev

# 构建生产版本
& "C:\Program Files\nodejs\npm" run build
```

## 使用 npx

```powershell
# 进入项目目录
cd d:\My_code\stats\cloud-monitor

# 使用 npx 安装依赖
npx npm install

# 启动开发服务器
npx next dev
```

## 手动方式

1. 打开 PowerShell
2. 运行以下命令设置 PATH：
```powershell
$env:PATH += ";C:\Program Files\nodejs"
```

3. 然后就可以正常使用 npm 命令了

## 验证安装

```powershell
# 检查 Node.js 版本
node -v

# 检查 npm 版本
npm -v
```

如果显示版本号，说明环境配置正确。

## 访问应用

启动开发服务器后，打开浏览器访问：
- 本地开发: http://localhost:3000
- 生产构建: http://localhost:3000 (运行 npm start)
