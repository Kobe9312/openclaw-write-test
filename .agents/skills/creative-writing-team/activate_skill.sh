#!/bin/bash

# 创作团队技能激活脚本
# 作者: 林悦创作团队

echo "🎭 启动创作团队技能 - Creative Writing Team"
echo "=========================================="

# 检查技能目录
if [ ! -d "/home/mamba/.openclaw/workspace/skills/creative-writing-team" ]; then
    echo "❌ 技能目录不存在，请先安装技能"
    exit 1
fi

echo "✅ 技能目录检查通过"

# 显示技能信息
echo ""
echo "📋 技能信息:"
echo "   名称: creative-writing-team"
echo "   描述: 专业创作团队 - 小说、剧本、公众号内容创作多Agent协作系统"
echo "   版本: 1.0.0"
echo ""

# 显示团队配置
echo "👥 创作团队角色:"
echo "   1. 创意策划师 - 概念构思、主题定位"
echo "   2. 故事架构师 - 情节设计、角色塑造"
echo "   3. 内容创作者 - 正文写作、场景描写"
echo "   4. 风格编辑师 - 文风统一、语言润色"
echo "   5. 市场适配师 - 平台适配、SEO优化"
echo "   6. 人性化优化师 - AI痕迹检测、自然语言优化"
echo ""

# 显示支持内容类型
echo "📚 支持内容类型:"
echo "   📖 小说创作 - 长篇/短篇/连载/网络小说"
echo "   🎬 剧本创作 - 电影/电视/话剧/短视频脚本"
echo "   📱 公众号内容 - 深度文章/热点评论/生活随笔"
echo ""

# 显示使用方式
echo "🚀 使用方式:"
echo "   1. 准备创作需求文件 (参考 templates/creation_request_template.yaml)"
echo "   2. 运行: openclaw agent --skill creative-writing-team --input 创作需求.yaml"
echo "   3. 团队将按流程协作完成创作"
echo ""

echo "🎉 创作团队技能已准备就绪！"
echo "💡 提示: 开始你的创作之旅吧！"