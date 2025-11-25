# ADHD拯救计划 🧠

一个帮助ADHD用户管理任务和理清思路的智能Web应用。通过AI分析帮助用户优先处理重要任务，战胜拖延和混乱。

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen.svg)

## ✨ 功能特性

- 🎯 **智能任务分析** - AI评估任务的重要性和紧急性
- 📊 **优先级排序** - 自动生成推荐的执行顺序
- 💡 **个性化建议** - 提供延后/委托建议和时间管理技巧
- 🔄 **反馈循环** - 不满意可以提供反馈重新分析
- ✅ **行动清单** - 生成可交互的待办清单
- 📥 **导出功能** - 导出为文本文件
- 🎨 **精美UI** - 现代化设计，流畅动画
- 📱 **响应式** - 完美适配各种设备

## 🚀 快速开始

### 本地运行

1. **克隆仓库**
   ```bash
   git clone https://github.com/your-username/ADHD_planner.git
   cd ADHD_planner
   ```

2. **安装依赖**
   ```bash
   npm install
   ```

3. **配置环境变量**
   ```bash
   cp .env.example .env
   # 编辑 .env 文件，填入您的 API 密钥
   ```

4. **启动服务器**
   ```bash
   npm start
   ```

5. **访问应用**
   
   打开浏览器访问 `http://localhost:3000`

### 一键部署

#### 部署到 Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-username/ADHD_planner)

点击按钮后，记得在 Vercel 中配置环境变量：
- `AI_PROVIDER`
- `OPENAI_API_KEY` 或 `GEMINI_API_KEY`

## 📖 使用说明

### 1. 输入任务
在首页输入您想做的任务（最多5个）

### 2. AI分析
点击"开始分析"，AI会评估每个任务的：
- 重要性评分（1-10）
- 紧急性评分（1-10）
- 推荐执行顺序
- 延后/委托建议

### 3. 确认方案
- 满意：点击"接受方案"生成清单
- 不满意：点击"需要调整"并提供反馈

### 4. 执行清单
按照AI建议的顺序完成任务，点击复选框标记完成

## 🔧 配置选项

### AI 提供商

支持多种AI服务：

- **OpenAI GPT-4/3.5** - 最强大，需要API密钥
- **Google Gemini** - 有免费配额
- **Ollama** - 本地运行，完全免费
- **Mock** - 模拟AI，用于测试

在 `config.js` 中切换：

```javascript
const AI_CONFIG = {
    provider: 'production', // 生产环境
    // provider: 'openai',  // 开发测试
    // provider: 'mock',    // 本地测试
};
```

### 环境变量

| 变量 | 说明 | 必需 |
|------|------|------|
| `AI_PROVIDER` | AI服务提供商 | ✅ |
| `OPENAI_API_KEY` | OpenAI API密钥 | 如使用OpenAI |
| `GEMINI_API_KEY` | Gemini API密钥 | 如使用Gemini |
| `PORT` | 服务器端口 | ❌ (默认3000) |
| `ALLOWED_ORIGINS` | CORS允许域名 | 生产环境推荐 |

## 📁 项目结构

```
ADHD_planner/
├── index.html          # 主页面
├── style.css           # 样式文件
├── config.js           # AI配置
├── ai-service.js       # AI服务集成
├── app.js              # 前端逻辑
├── server.js           # 后端服务器
├── package.json        # 依赖配置
├── .env.example        # 环境变量模板
├── .gitignore          # Git忽略文件
├── README.md           # 本文件
└── DEPLOYMENT.md       # 部署指南
```

## 🔒 安全性

- ✅ API密钥存储在服务器端
- ✅ 速率限制（20次/15分钟）
- ✅ 输入验证和清理
- ✅ CORS保护
- ✅ HTTPS支持

**重要：** 生产环境必须使用后端服务器，不要在前端暴露API密钥！

## 📚 文档

- [部署指南](DEPLOYMENT.md) - 详细的部署说明
- [API文档](#) - API接口说明（待补充）

## 🛠️ 技术栈

### 前端
- HTML5 + CSS3
- Vanilla JavaScript
- 现代化UI设计

### 后端
- Node.js + Express
- OpenAI/Gemini API
- 速率限制和安全防护

## � 成本

### API成本
- **GPT-3.5-turbo**: ~$0.002/次分析
- **GPT-4**: ~$0.05/次分析
- **Gemini**: 免费配额

### 服务器成本
- **Vercel**: 免费
- **Railway**: $5/月起
- **VPS**: $5/月起

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 🙏 致谢

- OpenAI GPT-4
- Google Gemini
- 所有贡献者

## 📞 联系方式

如有问题或建议，请：
- 提交 [Issue](https://github.com/your-username/ADHD_planner/issues)
- 发送邮件至：your-email@example.com

---

**用AI的力量，战胜拖延和混乱！** 💪

Made with ❤️ for ADHD community
