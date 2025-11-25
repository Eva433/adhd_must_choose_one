// ===== AI Service Integration =====
// 这个文件包含与各种AI服务集成的函数

class AIService {
    constructor(config) {
        this.config = config;
    }

    /**
     * 分析任务列表
     * @param {Array<string>} tasks - 任务列表
     * @param {string} feedback - 用户反馈（可选）
     * @returns {Promise<Object>} 分析结果
     */
    async analyzeTasks(tasks, feedback = '') {
        const provider = this.config.provider;

        try {
            switch (provider) {
                case 'production':
                    return await this.analyzeWithProduction(tasks, feedback);
                case 'openai':
                    return await this.analyzeWithOpenAI(tasks, feedback);
                case 'gemini':
                    return await this.analyzeWithGemini(tasks, feedback);
                case 'ollama':
                    return await this.analyzeWithOllama(tasks, feedback);
                case 'mock':
                default:
                    return await this.analyzeWithMock(tasks, feedback);
            }
        } catch (error) {
            console.error('AI分析错误:', error);
            throw new Error(`AI分析失败: ${error.message}`);
        }
    }

    /**
     * 使用生产环境后端API分析（推荐）
     */
    async analyzeWithProduction(tasks, feedback) {
        const { endpoint } = this.config.production;

        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                tasks,
                feedback
            })
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(error.error || `服务器错误: ${response.status}`);
        }

        const result = await response.json();
        return this.normalizeResult(result);
    }


    /**
     * 使用OpenAI API分析
     */
    async analyzeWithOpenAI(tasks, feedback) {
        const { apiKey, model, endpoint, maxTokens, temperature } = this.config.openai;

        if (!apiKey) {
            throw new Error('请在config.js中配置OpenAI API密钥');
        }

        const userMessage = this.buildUserMessage(tasks, feedback);

        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: model,
                messages: [
                    { role: 'system', content: this.config.systemPrompt },
                    { role: 'user', content: userMessage }
                ],
                max_tokens: maxTokens,
                temperature: temperature,
                response_format: { type: 'json_object' }
            })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error?.message || 'OpenAI API请求失败');
        }

        const data = await response.json();
        const result = JSON.parse(data.choices[0].message.content);
        return this.normalizeResult(result);
    }

    /**
     * 使用Google Gemini API分析
     */
    async analyzeWithGemini(tasks, feedback) {
        const { apiKey, model, endpoint } = this.config.gemini;

        if (!apiKey) {
            throw new Error('请在config.js中配置Gemini API密钥');
        }

        const userMessage = this.buildUserMessage(tasks, feedback);
        const fullPrompt = `${this.config.systemPrompt}\n\n${userMessage}`;

        const response = await fetch(`${endpoint}?key=${apiKey}`, {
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
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error?.message || 'Gemini API请求失败');
        }

        const data = await response.json();
        const text = data.candidates[0].content.parts[0].text;

        // 提取JSON（Gemini可能返回带markdown的内容）
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
            throw new Error('无法解析Gemini返回的JSON');
        }

        const result = JSON.parse(jsonMatch[0]);
        return this.normalizeResult(result);
    }

    /**
     * 使用Ollama本地模型分析
     */
    async analyzeWithOllama(tasks, feedback) {
        const { endpoint, model, temperature } = this.config.ollama;

        const userMessage = this.buildUserMessage(tasks, feedback);
        const fullPrompt = `${this.config.systemPrompt}\n\n${userMessage}`;

        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: model,
                prompt: fullPrompt,
                stream: false,
                options: {
                    temperature: temperature
                }
            })
        });

        if (!response.ok) {
            throw new Error('Ollama API请求失败，请确保Ollama正在运行');
        }

        const data = await response.json();

        // 提取JSON
        const jsonMatch = data.response.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
            throw new Error('无法解析Ollama返回的JSON');
        }

        const result = JSON.parse(jsonMatch[0]);
        return this.normalizeResult(result);
    }

    /**
     * 模拟AI分析（用于测试）
     */
    async analyzeWithMock(tasks, feedback) {
        // 模拟网络延迟
        await new Promise(resolve => setTimeout(resolve, 2000));

        // 生成模拟分析结果
        const priority = tasks.map((task, index) => ({
            task,
            importance: Math.floor(Math.random() * 3) + 8, // 8-10
            urgency: Math.floor(Math.random() * 3) + 7, // 7-9
            reason: this.getRandomReason()
        })).sort((a, b) => (b.importance + b.urgency) - (a.importance + a.urgency));

        const executionOrder = priority.slice(0, Math.max(3, tasks.length - 1));
        const postpone = priority.slice(-Math.floor(tasks.length / 3)).map(item => item.task);

        return {
            priority,
            executionOrder,
            recommendations: {
                postpone: postpone.length > 0 ? postpone : [],
                delegate: [],
                tips: [
                    '建议先完成高优先级且耗时短的任务，快速获得成就感',
                    '将大任务分解成更小的可执行步骤',
                    '设置25分钟专注时间，使用番茄工作法'
                ]
            }
        };
    }

    /**
     * 构建用户消息
     */
    buildUserMessage(tasks, feedback) {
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
    normalizeResult(result) {
        // 确保返回的数据格式正确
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

    /**
     * 获取随机原因（用于模拟）
     */
    getRandomReason() {
        const reasons = [
            '对长期目标有重要影响',
            '紧急且重要，需要优先处理',
            '完成后能解锁其他任务',
            '时间敏感，有明确截止日期',
            '影响他人或团队进度',
            '能快速完成，提升成就感'
        ];
        return reasons[Math.floor(Math.random() * reasons.length)];
    }
}

// 导出AI服务实例
const aiService = new AIService(AI_CONFIG);
