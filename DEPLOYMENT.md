# 🚀 ADHD拯救计划 - 生产环境部署指南

## 📋 目录
1. [本地开发测试](#本地开发测试)
2. [部署到云服务](#部署到云服务)
3. [环境变量配置](#环境变量配置)
4. [安全建议](#安全建议)

---

## 🏠 本地开发测试

### 1. 安装依赖

```bash
cd ADHD_planner
npm install
```

### 2. 配置环境变量

复制环境变量模板：
```bash
cp .env.example .env
```

编辑 `.env` 文件，填入您的API密钥：
```env
PORT=3000
AI_PROVIDER=openai
OPENAI_API_KEY=sk-your-actual-api-key-here
NODE_ENV=development
```

### 3. 启动服务器

```bash
# 生产模式
npm start

# 或开发模式（自动重启）
npm run dev
```

### 4. 访问应用

打开浏览器访问：`http://localhost:3000`

---

## ☁️ 部署到云服务

### 选项A：部署到 Vercel（推荐，最简单）

Vercel 非常适合部署这类应用，免费且简单。

#### 步骤：

1. **安装 Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **登录 Vercel**
   ```bash
   vercel login
   ```

3. **部署**
   ```bash
   vercel
   ```

4. **配置环境变量**
   
   在 Vercel Dashboard 中：
   - 进入项目设置 → Environment Variables
   - 添加以下变量：
     - `AI_PROVIDER` = `openai`
     - `OPENAI_API_KEY` = `sk-your-key`
     - `NODE_ENV` = `production`
     - `ALLOWED_ORIGINS` = `https://your-domain.vercel.app`

5. **重新部署**
   ```bash
   vercel --prod
   ```

#### Vercel配置文件

创建 `vercel.json`：
```json
{
  "version": 2,
  "builds": [
    {
      "src": "server.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "server.js"
    }
  ]
}
```

---

### 选项B：部署到 Railway

Railway 也是一个优秀的选择，支持自动部署。

#### 步骤：

1. **访问** [railway.app](https://railway.app)

2. **连接 GitHub 仓库**
   - 点击 "New Project"
   - 选择 "Deploy from GitHub repo"
   - 选择您的仓库

3. **配置环境变量**
   
   在 Railway 项目中添加：
   - `AI_PROVIDER`
   - `OPENAI_API_KEY`
   - `NODE_ENV`
   - `ALLOWED_ORIGINS`

4. **自动部署**
   
   Railway 会自动检测 `package.json` 并部署

---

### 选项C：部署到传统VPS（如 DigitalOcean, AWS EC2）

#### 步骤：

1. **连接到服务器**
   ```bash
   ssh user@your-server-ip
   ```

2. **安装 Node.js**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

3. **克隆代码**
   ```bash
   git clone https://github.com/your-username/ADHD_planner.git
   cd ADHD_planner
   ```

4. **安装依赖**
   ```bash
   npm install --production
   ```

5. **配置环境变量**
   ```bash
   nano .env
   # 填入您的配置
   ```

6. **使用 PM2 运行（推荐）**
   ```bash
   # 安装 PM2
   sudo npm install -g pm2
   
   # 启动应用
   pm2 start server.js --name adhd-planner
   
   # 设置开机自启
   pm2 startup
   pm2 save
   ```

7. **配置 Nginx 反向代理**
   ```nginx
   server {
       listen 80;
       server_name yourdomain.com;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

8. **配置 SSL（Let's Encrypt）**
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d yourdomain.com
   ```

---

## 🔐 环境变量配置

### 必需变量

| 变量名 | 说明 | 示例 |
|--------|------|------|
| `AI_PROVIDER` | AI服务提供商 | `openai` 或 `gemini` |
| `OPENAI_API_KEY` | OpenAI API密钥 | `sk-proj-...` |
| `GEMINI_API_KEY` | Gemini API密钥（如使用Gemini） | `AIza...` |

### 可选变量

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| `PORT` | 服务器端口 | `3000` |
| `NODE_ENV` | 运行环境 | `production` |
| `ALLOWED_ORIGINS` | 允许的CORS域名 | `*` |

---

## 🔒 安全建议

### 1. 保护 API 密钥

✅ **正确做法：**
- 使用 `.env` 文件存储密钥
- 将 `.env` 添加到 `.gitignore`
- 在云平台的环境变量中配置

❌ **错误做法：**
- 直接写在代码中
- 提交到 Git 仓库
- 在前端暴露

### 2. 限制请求频率

服务器已内置速率限制：
- 15分钟内最多20次请求
- 可在 `server.js` 中调整

### 3. 配置 CORS

生产环境必须设置 `ALLOWED_ORIGINS`：
```env
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

### 4. 输入验证

服务器已实现：
- 任务数量限制（最多10个）
- 任务长度限制（最多200字符）
- 类型验证

### 5. HTTPS

生产环境必须使用 HTTPS：
- Vercel/Railway 自动提供
- VPS 需要配置 SSL 证书（Let's Encrypt）

---

## 📊 监控和日志

### 使用 PM2 监控（VPS部署）

```bash
# 查看日志
pm2 logs adhd-planner

# 查看状态
pm2 status

# 重启应用
pm2 restart adhd-planner
```

### 错误追踪

考虑集成错误追踪服务：
- [Sentry](https://sentry.io)
- [LogRocket](https://logrocket.com)

---

## 💰 成本估算

### OpenAI API 成本

- **GPT-4**: ~$0.03/1K tokens（输入）+ $0.06/1K tokens（输出）
- **GPT-3.5-turbo**: ~$0.0015/1K tokens（输入）+ $0.002/1K tokens（输出）

**估算**：
- 每次分析约 500 tokens
- GPT-3.5: 约 $0.002/次
- GPT-4: 约 $0.05/次

### 服务器成本

- **Vercel**: 免费（Hobby计划）
- **Railway**: $5/月起
- **DigitalOcean**: $5/月起

---

## 🧪 测试部署

部署后测试清单：

- [ ] 访问首页正常显示
- [ ] 输入任务并点击"开始分析"
- [ ] AI分析返回正确结果
- [ ] 接受方案后生成清单
- [ ] 导出功能正常
- [ ] 移动端显示正常
- [ ] HTTPS 证书有效

---

## 🆘 故障排查

### 问题：服务器启动失败

**检查：**
```bash
# 查看端口是否被占用
lsof -i :3000

# 检查环境变量
echo $OPENAI_API_KEY
```

### 问题：AI分析失败

**检查：**
1. API密钥是否正确
2. 账户余额是否充足
3. 网络连接是否正常
4. 查看服务器日志

### 问题：CORS错误

**解决：**
在 `.env` 中正确配置 `ALLOWED_ORIGINS`

---

## 📚 相关资源

- [OpenAI API 文档](https://platform.openai.com/docs)
- [Google Gemini API 文档](https://ai.google.dev/docs)
- [Express.js 文档](https://expressjs.com/)
- [Vercel 文档](https://vercel.com/docs)
- [PM2 文档](https://pm2.keymetrics.io/)

---

## 🎉 完成！

恭喜！您的ADHD拯救计划现在已经可以安全地部署到生产环境了。

如有问题，请查看日志或提交 Issue。

**祝您的网站运行顺利！** 🚀
