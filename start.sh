#!/bin/bash

# ADHD拯救计划 - 快速启动脚本

echo "╔════════════════════════════════════════╗"
echo "║   ADHD拯救计划 - 快速启动              ║"
echo "╚════════════════════════════════════════╝"
echo ""

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo "❌ 未检测到 Node.js，请先安装 Node.js (https://nodejs.org/)"
    exit 1
fi

echo "✅ Node.js 版本: $(node -v)"
echo ""

# 检查是否已安装依赖
if [ ! -d "node_modules" ]; then
    echo "📦 正在安装依赖..."
    npm install
    echo ""
fi

# 检查 .env 文件
if [ ! -f ".env" ]; then
    echo "⚠️  未找到 .env 文件"
    echo "📝 正在创建 .env 文件..."
    cp .env.example .env
    echo ""
    echo "⚙️  请编辑 .env 文件并填入您的 API 密钥："
    echo "   - AI_PROVIDER (openai 或 gemini)"
    echo "   - OPENAI_API_KEY 或 GEMINI_API_KEY"
    echo ""
    read -p "是否现在编辑 .env 文件？(y/n) " -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        ${EDITOR:-nano} .env
    fi
fi

echo ""
echo "🚀 正在启动服务器..."
echo ""

npm start
