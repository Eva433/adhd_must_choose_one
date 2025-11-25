// ===== ADHD拯救计划 - 后端服务器 =====
// 这个服务器保护您的API密钥，并提供AI分析接口

const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// ===== 中间件配置 =====
app.use(express.json());
app.use(express.static('.')); // 提供静态文件（HTML/CSS/JS）

// CORS配置（生产环境请限制为您的域名）
app.use(cors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || '*'
}));

// 速率限制（防止滥用）
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15分钟
    max: 20, // 每个IP最多20次请求
    message: '请求过于频繁，请稍后再试'
});
app.use('/api/', limiter);

// ===== AI配置 =====
const AI_PROVIDER = process.env.AI_PROVIDER || 'openai';
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const SYSTEM_PROMPT = `你是一个专业的任务管理助手，帮助ADHD用户理清思路和优先级。
请分析用户提供的任务列表，并提供：
1. 每个任务的重要性评分(1-10)和紧急性评分(1-10)
2. 推荐的执行顺序
3. 哪些任务可以延后或委托
4. 实用的时间管理建议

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
    "executionOrder": [{"task": "任务1"}, {"task": "任务2"}],
    "recommendations": {
        "postpone": ["可延后的任务"],
        "delegate": ["可委托的任务"],
        "tips": ["建议1", "建议2", "建议3"]
    }
}`;

// ===== AI分析函数 =====

/**
 * 使用OpenAI分析任务
 */
async function analyzeWithOpenAI(tasks, feedback = '') {
    if (!OPENAI_API_KEY) {
        throw new Error('未配置OpenAI API密钥');
    }

    const userMessage = buildUserMessage(tasks, feedback);

    const baseURL = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
    const modelName = process.env.OPENAI_MODEL_NAME || 'gpt-4';

    const response = await fetchWithRetry(`${baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${OPENAI_API_KEY}`
        },
        body: JSON.stringify({
            model: modelName,
            messages: [
                { role: 'system', content: SYSTEM_PROMPT },
                { role: 'user', content: userMessage }
            ],
            max_tokens: 1000,
            temperature: 0.7
        })
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'OpenAI API请求失败');
    }

    const data = await response.json();
    return JSON.parse(data.choices[0].message.content);
}

/**
 * 使用Google Gemini分析任务
 */
async function analyzeWithGemini(tasks, feedback = '') {
    if (!GEMINI_API_KEY) {
        throw new Error('未配置Gemini API密钥');
    }

    const userMessage = buildUserMessage(tasks, feedback);
    const fullPrompt = `${SYSTEM_PROMPT}\n\n${userMessage}`;

    const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: fullPrompt
                    }]
                }],
                generationConfig: {
                    temperature: 0.7,
                    maxOutputTokens: 1000
                }
            })
        }
    );

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Gemini API请求失败');
    }

    const data = await response.json();
    const text = data.candidates[0].content.parts[0].text;

    // 提取JSON
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
        throw new Error('无法解析Gemini返回的JSON');
    }

    return JSON.parse(jsonMatch[0]);
}

/**
 * 构建用户消息
 */
function buildUserMessage(tasks, feedback) {
    let message = `请分析以下任务列表：\n\n`;
    tasks.forEach((task, index) => {
        message += `${index + 1}. ${task}\n`;
    });

    if (feedback) {
        message += `\n用户反馈：${feedback}\n请根据反馈重新调整分析结果。`;
    }

    return message;
}

/**
 * 标准化返回结果
 */
function normalizeResult(result) {
    return {
        priority: result.priority || [],
        executionOrder: result.executionOrder || [],
        recommendations: {
            postpone: result.recommendations?.postpone || [],
            delegate: result.recommendations?.delegate || [],
            tips: result.recommendations?.tips || []
        }
    };
}

// ===== API路由 =====

/**
 * 健康检查
 */
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        provider: AI_PROVIDER,
        timestamp: new Date().toISOString()
    });
});

/**
 * 分析任务
 * POST /api/analyze
 * Body: { tasks: string[], feedback?: string }
 */
app.post('/api/analyze', async (req, res) => {
    try {
        const { tasks, feedback } = req.body;

        // 验证输入
        if (!tasks || !Array.isArray(tasks) || tasks.length === 0) {
            return res.status(400).json({
                error: '请提供至少一个任务'
            });
        }

        if (tasks.length > 10) {
            return res.status(400).json({
                error: '任务数量不能超过10个'
            });
        }

        // 验证任务长度
        for (const task of tasks) {
            if (typeof task !== 'string' || task.trim().length === 0) {
                return res.status(400).json({
                    error: '任务内容不能为空'
                });
            }
            if (task.length > 200) {
                return res.status(400).json({
                    error: '单个任务长度不能超过200字符'
                });
            }
        }

        // 调用AI分析
        let result;
        if (AI_PROVIDER === 'openai') {
            result = await analyzeWithOpenAI(tasks, feedback);
        } else if (AI_PROVIDER === 'gemini') {
            result = await analyzeWithGemini(tasks, feedback);
        } else {
            return res.status(500).json({
                error: '未配置有效的AI提供商'
            });
        }

        // 返回标准化结果
        res.json(normalizeResult(result));

    } catch (error) {
        console.error('AI分析错误:', error);
        res.status(500).json({
            error: 'AI分析失败，请稍后重试',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// ===== 错误处理 =====
app.use((err, req, res, next) => {
    console.error('服务器错误:', err);
    res.status(500).json({
        error: '服务器内部错误'
    });
});

// ===== 启动服务器 =====
/**
 * 带重试机制的 Fetch
 */
async function fetchWithRetry(url, options, retries = 3, backoff = 1000) {
    try {
        const response = await fetch(url, options);

        // 如果是 429 (Too Many Requests) 或 5xx (Server Error)，尝试重试
        if ((response.status === 429 || response.status >= 500) && retries > 0) {
            console.log(`请求失败 (${response.status})，${backoff}ms 后重试... 剩余次数: ${retries}`);
            await new Promise(resolve => setTimeout(resolve, backoff));
            return fetchWithRetry(url, options, retries - 1, backoff * 2);
        }

        return response;
    } catch (error) {
        if (retries > 0) {
            console.log(`网络错误，${backoff}ms 后重试... 剩余次数: ${retries}`);
            await new Promise(resolve => setTimeout(resolve, backoff));
            return fetchWithRetry(url, options, retries - 1, backoff * 2);
        }
        throw error;
    }
}

// ... (keep analyzeWithOpenAI but use fetchWithRetry) ...

// ===== 启动服务器 =====
// Vercel 需要导出 app，但在本地运行时需要监听端口
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`
    ╔════════════════════════════════════════╗
    ║   ADHD拯救计划 - 服务器已启动          ║
    ╚════════════════════════════════════════╝
    
    🌐 服务器地址: http://localhost:${PORT}
    🤖 AI提供商: ${AI_PROVIDER}
    📊 速率限制: 20次/15分钟
    ⏰ 启动时间: ${new Date().toLocaleString('zh-CN')}
    
    ${!OPENAI_API_KEY && !GEMINI_API_KEY ? '⚠️  警告: 未检测到AI API密钥，请检查.env配置' : '✅ AI服务已就绪'}
        `);
    });
}

module.exports = app;
