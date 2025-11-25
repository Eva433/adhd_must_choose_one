# 🔑 API Key 配置完整指南

## 📋 目录
1. [获取 Gemini API Key](#获取-gemini-api-key)
2. [获取 OpenAI API Key](#获取-openai-api-key)
3. [配置到项目](#配置到项目)
4. [验证配置](#验证配置)

---

## 🤖 获取 Gemini API Key

### 步骤1: 访问 Google AI Studio

打开浏览器访问：**https://makersuite.google.com/app/apikey**

或者访问：**https://aistudio.google.com/app/apikey**

### 步骤2: 登录 Google 账号

使用您的 Google 账号登录

### 步骤3: 创建 API Key

1. 点击 **"Create API Key"** 或 **"Get API Key"** 按钮
2. 选择一个 Google Cloud 项目（如果没有，会自动创建）
3. 复制生成的 API Key

**API Key 格式示例：**
```
AIzaSyDXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

### 优点
- ✅ **免费配额**：每天 60 次请求（免费层）
- ✅ **快速响应**
- ✅ **支持中文**

---

## 🧠 获取 OpenAI API Key

### 步骤1: 访问 OpenAI Platform

打开浏览器访问：**https://platform.openai.com/**

### 步骤2: 注册/登录账号

1. 如果没有账号，点击 **Sign up** 注册
2. 已有账号直接 **Sign in** 登录

### 步骤3: 创建 API Key

1. 登录后，点击右上角头像
2. 选择 **"View API keys"** 或直接访问：**https://platform.openai.com/api-keys**
3. 点击 **"Create new secret key"**
4. 给密钥起个名字（如：ADHD_Planner）
5. 复制生成的 API Key（**只显示一次，请立即保存！**）

**API Key 格式示例：**
```
sk-proj-XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

### 注意事项
- ⚠️ **需要充值**：OpenAI API 是付费的，需要添加支付方式
- 💰 **成本**：GPT-3.5-turbo 约 $0.002/次，GPT-4 约 $0.05/次
- 🔒 **保密**：API Key 只显示一次，务必保存好

---

## ⚙️ 配置到项目

### 方式1: 使用 .env 文件（生产环境推荐）

#### 步骤1: 创建 .env 文件

在项目根目录下：

```bash
cp .env.example .env
```

#### 步骤2: 编辑 .env 文件

打开 `.env` 文件，根据您选择的 AI 服务填入：

**使用 Gemini：**
```env
# AI 提供商
AI_PROVIDER=gemini

# Gemini API Key
GEMINI_API_KEY=AIzaSyDXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX

# 其他配置
PORT=3000
NODE_ENV=production
ALLOWED_ORIGINS=*
```

**使用 OpenAI：**
```env
# AI 提供商
AI_PROVIDER=openai

# OpenAI API Key
OPENAI_API_KEY=sk-proj-XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX

# 其他配置
PORT=3000
NODE_ENV=production
ALLOWED_ORIGINS=*
```

#### 步骤3: 保存文件

保存 `.env` 文件（**不要提交到 Git！**）

---

### 方式2: 直接在 config.js 配置（仅用于本地测试）

⚠️ **警告：这种方式不安全，仅用于本地测试，不要用于生产环境！**

打开 `config.js` 文件：

**使用 Gemini：**
```javascript
const AI_CONFIG = {
    provider: 'gemini',  // 改为 gemini
    
    gemini: {
        apiKey: 'AIzaSyDXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',  // 填入您的 API Key
        model: 'gemini-pro',
        endpoint: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent'
    },
};
```

**使用 OpenAI：**
```javascript
const AI_CONFIG = {
    provider: 'openai',  // 改为 openai
    
    openai: {
        apiKey: 'sk-proj-XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',  // 填入您的 API Key
        model: 'gpt-3.5-turbo',  // 或 'gpt-4'
        endpoint: 'https://api.openai.com/v1/chat/completions',
        maxTokens: 1000,
        temperature: 0.7
    },
};
```

---

## ✅ 验证配置

### 本地测试

1. **启动服务器**
   ```bash
   npm start
   ```

2. **打开浏览器**
   
   访问 `http://localhost:3000`

3. **测试 AI 分析**
   
   - 输入几个任务
   - 点击"开始分析"
   - 如果返回结果，说明配置成功！

### 检查日志

启动服务器时会显示：

```
╔════════════════════════════════════════╗
║   ADHD拯救计划 - 服务器已启动          ║
╚════════════════════════════════════════╝

🌐 服务器地址: http://localhost:3000
🤖 AI提供商: gemini (或 openai)
📊 速率限制: 20次/15分钟
⏰ 启动时间: 2025-11-25 16:51:42

✅ AI服务已就绪
```

如果看到 `✅ AI服务已就绪`，说明 API Key 配置正确！

---

## 🔍 常见问题

### Q1: API Key 无效怎么办？

**检查：**
1. API Key 是否完整复制（没有多余空格）
2. API Key 是否已激活
3. OpenAI 账户是否有余额
4. Gemini API 是否在正确的 Google Cloud 项目中

### Q2: 如何切换 AI 提供商？

修改 `.env` 文件中的 `AI_PROVIDER`：

```env
# 使用 Gemini
AI_PROVIDER=gemini

# 或使用 OpenAI
AI_PROVIDER=openai
```

然后重启服务器：
```bash
npm start
```

### Q3: 生产环境如何配置？

**绝对不要在代码中硬编码 API Key！**

正确做法：

1. **Vercel/Railway 等云平台**
   
   在平台的环境变量设置中添加：
   - `AI_PROVIDER`
   - `GEMINI_API_KEY` 或 `OPENAI_API_KEY`

2. **VPS 服务器**
   
   在服务器上创建 `.env` 文件并配置

### Q4: 如何保护 API Key？

✅ **正确做法：**
- 使用 `.env` 文件
- 添加到 `.gitignore`
- 使用后端服务器（已实现）
- 设置速率限制（已实现）

❌ **错误做法：**
- 写在前端代码中
- 提交到 Git
- 分享给他人

### Q5: Gemini 和 OpenAI 哪个更好？

**Gemini 优势：**
- ✅ 免费配额（每天 60 次）
- ✅ 无需信用卡
- ✅ 快速开始

**OpenAI 优势：**
- ✅ 更强大（GPT-4）
- ✅ 更稳定
- ✅ 更多功能

**建议：**
- 测试阶段：使用 **Gemini**（免费）
- 生产环境：根据预算选择

---

## 📊 API 配额和成本

### Gemini API

**免费层：**
- 60 次请求/分钟
- 1,500 次请求/天
- 1,000,000 tokens/分钟

**付费层：**
- 更高配额
- 详见：https://ai.google.dev/pricing

### OpenAI API

**定价（2024年）：**

| 模型 | 输入 | 输出 |
|------|------|------|
| GPT-3.5-turbo | $0.0015/1K tokens | $0.002/1K tokens |
| GPT-4 | $0.03/1K tokens | $0.06/1K tokens |

**估算：**
- 每次分析约 500 tokens
- GPT-3.5: 约 **$0.002/次**
- GPT-4: 约 **$0.05/次**

---

## 🚀 快速开始命令

```bash
# 1. 复制环境变量模板
cp .env.example .env

# 2. 编辑 .env 文件（填入 API Key）
nano .env
# 或
code .env

# 3. 安装依赖
npm install

# 4. 启动服务器
npm start

# 5. 访问应用
# 打开浏览器访问 http://localhost:3000
```

---

## 📞 需要帮助？

如果遇到问题：

1. 检查 API Key 是否正确
2. 查看服务器日志
3. 确认网络连接
4. 检查账户余额/配额

---

**配置完成后，您就可以使用真实的 AI 服务了！** 🎉
