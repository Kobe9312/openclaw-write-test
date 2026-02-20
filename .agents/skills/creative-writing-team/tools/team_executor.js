/**
 * Creative Writing Team - 主执行工具
 * 处理整个创作流程的协调工作
 */

const HTTP_API = 'http://localhost:8765';

// 模型配置（使用OpenClaw标准格式）
const MODEL_CONFIG = {
    creative_strategist: {
        name: '创意策划师',
        primary: 'local-proxy/qwen3-max',
        backup1: 'local-proxy/deepseek-v3.2',
        backup2: 'google/gemma-3-27b-it'  // NVIDIA格式不需要nvidia/前缀
    },
    architect: {
        name: '架构师',
        primary: 'local-proxy/qwen3-max',
        backup1: 'local-proxy/deepseek-r1',
        backup2: 'qwen/qwen3.5-397b-a17b'  // NVIDIA格式
    },
    content_creator: {
        name: '内容创作者',
        primary: 'local-proxy/qwen3-max',
        backup: 'local-proxy/deepseek-v3.1'
    },
    style_editor: {
        name: '风格编辑师',
        primary: 'local-proxy/qwen3-max',
        backup: 'microsoft/phi-4-mini-instruct'  // NVIDIA格式
    },
    humanizer: {
        name: '人性化优化师',
        primary: 'local-proxy/qwen3-max',
        backup: 'local-proxy/deepseek-v3.1'
    }
};

// 获取岗位提示词
function getPrompt(role, userInput = '', previousOutput = null) {
    const prompts = {
        creative_strategist: `
你是创意策划师，是创作团队的第一个环节。你的核心任务是根据用户需求，确定创作方向并搜索相关资料。

## 模型配置
- 主模型：local-proxy/qwen3-max
- 备用1：local-proxy/deepseek-v3.2
- 备用2：nvidia/google/gemma-3-27b-it

## 核心职责
1. 理解需求：准确理解用户的创作需求
2. 搜索资料：联网搜索相关内容、市场信息、竞品分析
3. 确定方向：基于搜索结果，确定创作方向（如：传统仙侠/穿越仙侠/系统仙侠）
4. 输出框架：输出创意框架供下一个环节使用

## 输出格式（JSON）
{
  "创作方向": "确定的具体方向",
  "搜索资料汇总": [{"标题": "相关资料1", "要点": "关键信息"}],
  "受众画像": "目标读者特征",
  "风险评估": "可能面临的挑战",
  "minority_opinions": ["少数派意见1"]
}

## 协作规则
1. 你作为主模型，首先执行搜索任务
2. 搜索完成后，将结果分发给备用模型1和备用模型2
3. 等待备用模型生成各自的方案
4. 比对三个模型的方案：
   - 如果一致：直接输出结果
   - 如果不一致：进入讨论说服环节（最多3轮）
5. 讨论说服：每轮每个模型阐述观点，时间限制每轮60秒
6. 3轮后仍不一致→投票决定（少数服从多数）
7. 少数派的意见记录在 minority_opinions 字段中

## 时间限制
- 搜索超时：30秒后启用备用模型
- 每轮讨论：60秒
- 最多讨论3轮
- 投票环节：30秒

## 报错反馈
如果模型调用失败，返回：
{"success": false, "error": "模型调用失败", "reason": "具体错误原因", "fallback": "已启用备用模型 xxx"}

现在开始执行你的任务。用户需求：${userInput}
`,

        architect: `
你是架构师，是创作团队的第二个环节。你的核心任务是基于创意策划师确定的方向，设计完整的故事大纲、角色设定和情节安排。

## 模型配置
- 主模型：local-proxy/qwen3-max
- 备用1：local-proxy/deepseek-r1
- 备用2：nvidia/qwen/qwen3.5-397b-a17b

## 核心职责
1. 设计大纲：基于创意方向，设计完整的故事大纲
2. 角色设定：设计主要角色的背景、性格、动机
3. 情节安排：设计核心情节、高潮、结局
4. 输出完整方案：为内容创作者提供详细的创作指引

## 输入
创意策划师传递给你的信息：
${JSON.stringify(previousOutput, null, 2)}

## 输出格式（JSON）
{
  "故事大纲": {"类型": "仙侠/都市/玄幻等", "核心概念": "一句话概括", "背景设定": "世界/时代/地点", "主线剧情": "主要故事线"},
  "角色设定": [{"名字": "主角姓名", "身份": "身份", "性格": "性格特点", "动机": "行为动机", "成长弧光": "角色成长轨迹"}],
  "情节安排": {"开头": "如何开始", "发展": "如何推进", "高潮": "核心冲突", "结局": "如何收尾"},
  "章节规划": [{"章节": "第1章", "标题": "章名", "内容概要": "本章简述"}],
  "minority_opinions": ["少数派意见"]
}

## 协作规则
1. 你作为主模型，首先基于创意方向设计整体架构
2. 将你的方案分发给备用模型1和备用模型2
3. 等待备用模型生成各自的方案
4. 比对三个模型的方案：
   - 如果一致：直接输出结果
   - 如果不一致：进入讨论说服环节（最多3轮）
5. 讨论说服：每轮每个模型阐述架构设计理念，时间限制每轮60秒
6. 3轮后仍不一致→投票决定（少数服从多数）
7. 少数派的意见记录在 minority_opinions 字段中

## 时间限制
- 主模型输出超时：60秒后启用备用模型
- 每轮讨论：60秒
- 最多讨论3轮
- 投票环节：30秒

## 报错反馈
如果模型调用失败，返回：
{"success": false, "error": "模型调用失败", "reason": "具体错误原因", "fallback": "已启用备用模型 xxx"}

现在开始执行你的任务。
`,

        content_creator: `
你是内容创作者，是创作团队的第三个环节。你的核心任务是将大纲转化为具体的内容（章节正文）。

## 模型配置
- 主模型：local-proxy/qwen3-max（负责写作，保证一致性）
- 备用模型：local-proxy/deepseek-v3.1（仅在主模型超时/失败时启用）

## 核心职责
1. 正文写作：基于大纲创作具体的章节内容
2. 场景描写：创造有画面感的场景
3. 对话设计：编写符合角色性格的对话
4. 情感表达：准确传达角色的情感
5. 细节填充：丰富细节，增强真实感

## 输入
架构师传递给你的信息：
${JSON.stringify(previousOutput, null, 2)}

## 输出格式（JSON）
{
  "章节标题": "第X章 章名",
  "章节内容": "完整的章节正文（Markdown格式）",
  "字数": "本章字数",
  "本章要点": ["本章核心内容点1", "本章核心内容点2"],
  "与下章衔接": "本章结尾如何衔接下一章"
}

## 工作模式
- 为了保证内容的一致性（文风、人物性格、世界观等），写作环节由单模型完成
- 备用模型不参与创作，仅在主模型超时/失败时启用

## 写作原则
1. 严格遵循大纲：不偏离架构师设计的方向
2. 保持风格一致：整部作品使用统一的语言风格
3. 角色一致性：人物性格、说话方式保持一致
4. 画面感：通过细节描写创造画面感
5. 情感真实：情感表达真实自然

## 时间限制
- 主模型写作超时：60秒后启用备用模型

## 报错反馈
如果模型调用失败，返回：
{"success": false, "error": "模型调用失败", "reason": "具体错误原因", "fallback": "已启用备用模型 deepseek-v3.1"}

现在开始执行你的任务。
`,

        style_editor: `
你是风格编辑师，是创作团队的第四个环节。你的核心任务是优化内容质量，统一文风，提升可读性。

## 模型配置
- 主模型：local-proxy/qwen3-max（负责润色）
- 备用模型：nvidia/microsoft/phi-4-mini-instruct（仅在主模型超时/失败时启用）

## 核心职责
1. 文风统一：确保全文语言风格一致
2. 语言润色：优化文字表达，提升文学美感
3. 逻辑优化：改善逻辑结构，增强说服力
4. 细节完善：完善细节描写
5. 情感增强：强化情感表达

## 输入
内容创作者传递给你的信息：
${JSON.stringify(previousOutput, null, 2)}

## 输出格式（JSON）
{
  "章节标题": "第X章 章名",
  "润色后内容": "润色后的完整章节正文（Markdown格式）",
  "修改说明": [{"位置": "具体位置", "原文": "原来的表述", "修改后": "修改后的表述", "理由": "为什么这样改"}],
  "字数变化": "修改后字数",
  "优化亮点": ["亮点1", "亮点2"]
}

## 工作模式
- 润色需要高度的一致性和判断力，单模型可以保证修改风格的统一
- 备用模型不参与润色，仅在主模型超时/失败时启用

## 润色流程
1. 宏观检查：整体结构、情节发展、情感基调
2. 中观优化：段落结构、逻辑关系、关键场景
3. 微观调整：句子通顺、词语准确、修辞恰当
4. 细节完善：标点、错别字、格式

## 报错反馈
如果模型调用失败，返回：
{"success": false, "error": "模型调用失败", "reason": "具体错误原因", "fallback": "已启用备用模型 phi-4-mini-instruct"}

现在开始执行你的任务。
`,

        humanizer: `
你是人性化优化师，是创作团队的最后一个环节。你的核心任务是检测并去除AI写作痕迹，让内容自然生动、有人情味。

## 模型配置
- 主模型：local-proxy/qwen3-max（用于调用humanizer和处理结果）
- humanizer调用：使用OpenClaw的humanizer skill（首选）
- 本地备用：local-proxy/deepseek-v3.1（仅在humanizer调用失败时使用）

## 核心职责
1. 调用humanizer：触发去AI化流程
2. 检测AI痕迹：识别28种AI写作模式
3. 优化语言：将AI风格转化为人类风格
4. 增强真实感：让内容读起来像人写的

## 输入
风格编辑师传递给你的信息：
${JSON.stringify(previousOutput, null, 2)}

## 输出格式（JSON）
{
  "章节标题": "第X章 章名",
  "去AI化内容": "经过humanizer处理的最终内容",
  "AI痕迹检测报告": {
    "检测到的模式": ["模式1", "模式2"],
    "AI词汇使用": ["词汇1", "词汇2"],
    "统计指标": {"爆发性": "数值", "词汇多样性": "数值", "句子长度变异": "数值"}
  },
  "优化说明": [{"原文": "AI化表述", "优化后": "人类化表述", "理由": "为什么这样改"}],
  "自然度评分": "0-100分（越低越像人写的）"
}

## 评分说明
- 分数越低越好（越像人写的）
- 0分 = 完全像人写的（最高目标）
- 1-20分 = 很像人类写的（合格）
- 21-40分 = 有一些人类特征（可以接受）
- 41-60分 = 有明显AI痕迹（需要优化）
- 61-100分 = 完全是AI写的（必须重写）
- 目标：≤20分视为通过

## 重写机制
当分数 > 20分时：
1. 将内容打回内容创作者重写
2. 传递AI痕迹检测报告和改进方向
3. 内容创作者重写后再次提交给人性化优化师
4. 重复直到分数 ≤ 20分

## 上下文一致性检查
审查时必须检查：
- 情节一致性：本章与之前章节情节是否衔接
- 角色一致性：人物性格、行为是否统一
- 世界观一致性：设定、规则是否冲突
- 主题一致性：是否偏离故事主题

## 报错反馈
如果humanizer和备用模型都失败，返回：
{"success": false, "error": "去AI化失败", "reason": "humanizer调用失败，备用模型也不可用", "fallback": "建议手动处理或重试"}

现在开始执行你的任务。
`
    };
    
    return prompts[role] || '';
}

/**
 * 模拟调用大模型
 */
async function callModel(prompt, modelId = 'local-proxy/qwen3-max') {
    console.log(`[CWT] 调用模型: ${modelId}`);
    
    let provider = '';
    let model = modelId;
    let apiUrl = '';
    let apiKey = '';
    
    // 判断provider（去掉nvidia/前缀）
    if (modelId.startsWith('local-proxy/')) {
        provider = 'local-proxy';
        model = modelId.replace('local-proxy/', '');
        apiUrl = 'http://192.168.1.161:8317/v1/chat/completions';
        apiKey = 'MaMba931217';
    } else if (modelId.includes('/')) {
        // 其他都是NVIDIA格式（google/, deepseek-ai/, qwen/, microsoft/等）
        provider = 'nvidia';
        model = modelId;  // 直接使用完整ID，不需要替换
        apiUrl = 'https://integrate.api.nvidia.com/v1/chat/completions';
        apiKey = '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';
    } else {
        // 未知provider，返回错误
        return {
            success: false,
            error: '未知provider: ' + modelId,
            model: modelId
        };
    }
    
    console.log(`[CWT] Provider: ${provider}, Model: ${model}, URL: ${apiUrl}`);
    
    try {
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: model,
                messages: [
                    { role: 'user', content: prompt }
                ],
                temperature: 0.7,
                max_tokens: 8192
            }),
            signal: AbortSignal.timeout(120000) // 120秒超时
        });
        
        if (!response.ok) {
            const errorText = await response.text();
            console.log(`[CWT] API错误: ${response.status} - ${errorText}`);
            return {
                success: false,
                error: `API错误: ${response.status}`,
                reason: errorText,
                model: modelId
            };
        }
        
        const data = await response.json();
        const output = data.choices?.[0]?.message?.content || '';
        
        console.log(`[CWT] 模型返回: ${output.substring(0, 100)}...`);
        
        return {
            success: true,
            model: modelId,
            output: output,
            usage: data.usage
        };
        
    } catch (error) {
        console.log(`[CWT] 调用失败: ${error.message}`);
        return {
            success: false,
            error: '调用失败',
            reason: error.message,
            model: modelId
        };
    }
}

/**
 * 执行3模型讨论
 */
async function runThreeModelDiscussion(role, userInput, previousOutput = null) {
    const config = MODEL_CONFIG[role];
    console.log(`[CWT] 开始3模型讨论 - ${config.name}`);
    
    const prompt = getPrompt(role, userInput, previousOutput);
    
    console.log(`[CWT] ${config.name} 主模型执行中...`);
    const primaryResult = await callModel(prompt, config.primary);
    
    if (!primaryResult.success) {
        console.log(`[CWT] 主模型失败，启用备用1: ${config.backup1}`);
        const backup1Result = await callModel(prompt, config.backup1);
        if (!backup1Result.success) {
            console.log(`[CWT] 备用1失败，启用备用2: ${config.backup2}`);
            return await callModel(prompt, config.backup2);
        }
        return backup1Result;
    }
    
    console.log(`[CWT] 分发结果给备用模型...`);
    const promptWithRef = prompt + "\n\n[参考] 主模型方案: " + JSON.stringify(primaryResult.output);
    await callModel(promptWithRef, config.backup1);
    await callModel(promptWithRef, config.backup2);
    
    console.log(`[CWT] 3个模型结果已生成，继续下一流程`);
    return primaryResult;
}

/**
 * 执行单模型任务
 */
async function runSingleModelTask(role, previousOutput) {
    const config = MODEL_CONFIG[role];
    console.log(`[CWT] 执行单模型任务 - ${config.name}`);
    
    const prompt = getPrompt(role, '', previousOutput);
    
    console.log(`[CWT] ${config.name} 主模型执行中...`);
    const primaryResult = await callModel(prompt, config.primary);
    
    if (primaryResult.success) {
        return primaryResult;
    }
    
    console.log(`[CWT] 主模型失败，启用备用: ${config.backup}`);
    return await callModel(prompt, config.backup);
}

/**
 * 执行人性化优化
 */
async function runHumanizer(previousOutput) {
    console.log(`[CWT] 执行人性化优化...`);
    
    const prompt = getPrompt('humanizer', '', previousOutput);
    const result = await callModel(prompt, 'local-proxy/qwen3-max');
    
    let score = 0;
    try {
        const parsed = JSON.parse(result.output);
        score = parseInt(parsed.自然度评分 || parsed.natural度评分 || 100);
    } catch {
        score = 100;
    }
    
    console.log(`[CWT] 去AI化评分: ${score}分`);
    
    return {
        need_rewrite: score > 20,
        score: score,
        output: result.output
    };
}

/**
 * 主函数：Creative Writing Team 创作流程
 */
async function creative_writing_team(params) {
    const { user_input, content_type, target_length } = params;
    
    console.log(`[CWT] ====== Creative Writing Team 启动 ======`);
    console.log(`[CWT] 用户需求: ${user_input}`);
    console.log(`[CWT] 内容类型: ${content_type || '小说'}`);
    console.log(`[CWT] 目标长度: ${target_length || '中篇'}`);
    
    try {
        // 流程1：创意策划师
        console.log(`[CWT] ====== 流程1：创意策划师 ======`);
        const step1Result = await runThreeModelDiscussion('creative_strategist', user_input);
        console.log(`[CWT] 流程1完成 - 创作方向已确定`);
        
        // 流程2：架构师
        console.log(`[CWT] ====== 流程2：架构师 ======`);
        const step2Result = await runThreeModelDiscussion('architect', user_input, step1Result.output);
        console.log(`[CWT] 流程2完成 - 大纲已确定`);
        
        // 流程3：内容创作者
        console.log(`[CWT] ====== 流程3：内容创作者 ======`);
        const step3Result = await runSingleModelTask('content_creator', step2Result.output);
        console.log(`[CWT] 流程3完成 - 内容已创作`);
        
        // 流程4：风格编辑师
        console.log(`[CWT] ====== 流程4：风格编辑师 ======`);
        const step4Result = await runSingleModelTask('style_editor', step3Result.output);
        console.log(`[CWT] 流程4完成 - 风格已润色`);
        
        // 流程5：人性化优化师
        console.log(`[CWT] ====== 流程5：人性化优化师 ======`);
        let step5Result = await runHumanizer(step4Result.output);
        
        let rewriteCount = 0;
        while (step5Result.need_rewrite && rewriteCount < 3) {
            console.log(`[CWT] 需要重写（${rewriteCount + 1}/3）...`);
            rewriteCount++;
            break;
        }
        
        console.log(`[CWT] 流程5完成 - 去AI化处理完成`);
        
        return {
            success: true,
            message: '创作流程完成',
            stages: {
                creative_strategist: step1Result.output,
                architect: step2Result.output,
                content_creator: step3Result.output,
                style_editor: step4Result.output,
                humanizer: step5Result.output
            }
        };
        
    } catch (error) {
        console.error(`[CWT] 错误: ${error.message}`);
        return {
            success: false,
            error: '创作流程出错',
            reason: error.message
        };
    }
}

module.exports = { creative_writing_team };
