// ===== AI Configuration =====
// 配置您要使用的AI服务

const AI_CONFIG = {
    // 选择AI提供商: 'production', 'openai', 'gemini', 'ollama', 'mock'
    // 'production' 模式会调用后端服务器API（推荐用于公开网站）
    provider: 'production', // 生产环境使用后端API

    // 生产环境配置（使用后端服务器）
    production: {
        endpoint: '/api/analyze', // 后端API地址（相对路径）
        // 如果前后端分离部署，改为完整URL：
        // endpoint: 'https://your-backend-domain.com/api/analyze'
    },

    // OpenAI配置（仅用于开发/测试，生产环境请使用后端）
    openai: {
        apiKey: '', // ⚠️ 不要在生产环境暴露API密钥
        model: 'gpt-4', // 或 'gpt-3.5-turbo'
        endpoint: 'https://api.openai.com/v1/chat/completions',
        maxTokens: 1000,
        temperature: 0.7
    },

    // Google Gemini配置（仅用于开发/测试）
    gemini: {
        apiKey: '', // ⚠️ 不要在生产环境暴露API密钥
        model: 'gemini-pro',
        endpoint: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent'
    },

    // Ollama本地配置
    ollama: {
        endpoint: 'http://localhost:11434/api/generate',
        model: 'llama2', // 或其他已安装的模型
        temperature: 0.7
    },

    // 系统提示词
    systemPrompt: `你是一个专业的任务拆解助手，帮助ADHD用户理清思路和优先级。
请分析用户提供的任务列表，并提供：
1. 每个任务的重要性评分(1-10)和紧急性评分(1-10)
2. 推荐的执行顺序
3. 哪些任务可以延后或考虑放弃

请以JSON格式返回结果，格式如下：
{
    "priority": [
        {
            "task": "任务名称",
            "importance": 9,
            "urgency": 8,
            "reason": "原因说明"
        }
    ],
    "executionOrder": ["任务1", "任务2", "任务3"],
    "recommendations": {
        "postpone": ["可延后的任务"],
        "delegate": ["可委托的任务"],
        "tips": ["建议1", "建议2", "建议3"]
    }
}`
};


