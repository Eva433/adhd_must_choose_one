# 🚀 快速参考 - ADHD拯救计划

## 📦 项目文件清单

```
✅ index.html          - 主页面
✅ style.css           - 样式文件  
✅ config.js           - AI配置（前端）
✅ ai-service.js       - AI服务集成（前端）
✅ app.js              - 应用逻辑（前端）
✅ server.js           - 后端服务器 ⭐
✅ package.json        - 依赖配置
✅ .env.example        - 环境变量模板
✅ .gitignore          - Git忽略文件
✅ vercel.json         - Vercel部署配置
✅ start.sh            - 快速启动脚本
✅ README.md           - 项目说明
✅ DEPLOYMENT.md       - 部署指南
```

## ⚡ 快速命令

### 本地开发
```bash
# 1. 安装依赖
npm install

# 2. 配置环境变量
cp .env.example .env
# 编辑 .env 文件

# 3. 启动服务器
npm start

# 或使用快速启动脚本
./start.sh
```

### 部署到 Vercel
```bash
# 安装 Vercel CLI
npm install -g vercel

# 登录
vercel login

# 部署
vercel

# 生产部署
vercel --prod
```

## 🔑 必需的环境变量

在 `.env` 文件或云平台中配置：

```env
# 必需
AI_PROVIDER=openai              # 或 gemini
OPENAI_API_KEY=sk-proj-xxx      # 您的API密钥

# 可选
PORT=3000                       # 服务器端口
NODE_ENV=production             # 运行环境
ALLOWED_ORIGINS=https://your-domain.com  # CORS设置
```

## 🎯 工作流程

### 用户使用流程
```
输入任务 → AI分析 → 确认/调整 → 生成清单 → 完成任务
```

### 技术架构
```
前端 (HTML/CSS/JS) 
    ↓ 
后端 (Express Server) 
    ↓ 
AI API (OpenAI/Gemini)
```

## 🔒 安全检查清单

部署前确认：

- [ ] `.env` 文件已添加到 `.gitignore`
- [ ] API密钥未硬编码在代码中
- [ ] `config.js` 中 `provider` 设为 `'production'`
- [ ] 生产环境配置了 `ALLOWED_ORIGINS`
- [ ] 使用 HTTPS
- [ ] 测试速率限制是否生效

## 📊 API端点

### 后端API

**POST** `/api/analyze`

请求体：
```json
{
  "tasks": ["任务1", "任务2", "任务3"],
  "feedback": "可选的用户反馈"
}
```

响应：
```json
{
  "priority": [...],
  "executionOrder": [...],
  "recommendations": {...}
}
```

**GET** `/api/health`

健康检查端点

## 💡 常见问题

### Q: 如何切换AI提供商？

A: 修改 `.env` 中的 `AI_PROVIDER`：
```env
AI_PROVIDER=openai   # 或 gemini
```

### Q: 如何在本地测试？

A: 使用模拟AI：
```javascript
// config.js
provider: 'mock'  // 无需API密钥
```

### Q: 部署后AI不工作？

A: 检查：
1. 环境变量是否正确配置
2. API密钥是否有效
3. 账户余额是否充足
4. 查看服务器日志

### Q: 如何限制使用量？

A: 在 `server.js` 中调整速率限制：
```javascript
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20  // 修改这个数字
});
```

## 🎨 自定义

### 修改AI提示词

编辑 `config.js` 中的 `systemPrompt`

### 修改样式

编辑 `style.css` 中的 CSS变量：
```css
:root {
    --primary-gradient: ...;
    --background-dark: ...;
}
```

### 修改任务限制

在 `server.js` 中：
```javascript
if (tasks.length > 10) {  // 修改这里
    return res.status(400).json({...});
}
```

## 📞 获取帮助

- 查看 [README.md](README.md)
- 查看 [DEPLOYMENT.md](DEPLOYMENT.md)
- 提交 Issue
- 查看服务器日志

---

**记住：生产环境必须使用后端服务器保护API密钥！** 🔒
