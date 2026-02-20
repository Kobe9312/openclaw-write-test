---
name: creative_writing_team
description: "专业创作团队 - 多Agent协作的内容创作系统，支持小说、剧本、公众号"
user-invocable: true
command-dispatch: tool
command-tool: creative_writing_team
metadata: {"openclaw": {"always": true}}
---

# Creative Writing Team 创作团队

## 概述

专业的多Agent协作创作系统，通过5个岗位的协作流程，创作高质量的小说、剧本或公众号内容。

## 工作流程

```
用户需求 → 创意策划师(3模型) → 架构师(3模型) → 内容创作者(单模型) → 风格编辑师(单模型) → 人性化优化师 → 输出
```

## 5个岗位

| 岗位 | 协作方式 | 主模型 | 备用模型 |
|------|----------|--------|----------|
| 创意策划师 | 3模型讨论 | local-proxy/qwen3-max | deepseek-v3.2, gemma-3-27b-it |
| 架构师 | 3模型讨论 | local-proxy/qwen3-max | deepseek-r1, qwen3.5-397b |
| 内容创作者 | 单模型 | local-proxy/qwen3-max | deepseek-v3.1 |
| 风格编辑师 | 单模型 | local-proxy/qwen3-max | phi-4-mini-instruct |
| 人性化优化师 | 调用humanizer | local-proxy/qwen3-max | deepseek-v3.1 |

## 协作机制

### 3模型讨论（创意策划师、架构师）

1. **主模型**执行核心任务
2. **分发**结果给2个备用模型
3. **比对结果**：
   - 一致 → 传递到下一流程
   - 不一致 → 讨论说服（最多3轮）
4. **投票**：少数服从多数，少数派意见记录

### 单模型（内容创作者、风格编辑师）

- 主模型执行任务
- 备用模型待命
- 超时时启用备用

## 人性化优化

- 调用humanizer skill检测AI痕迹
- **评分**：0-100分（越低越好）
- **目标**：≤20分视为通过
- **重写**：分数>20 → 打回内容创作者重写
- **一致性检查**：情节/角色/世界观/主题一致性

## 工具使用

```javascript
// 调用创作团队
creative_writing_team({
    user_input: "帮我写一篇仙侠小说",
    content_type: "小说",
    target_length: "中篇"
})
```

## 参数说明

- `user_input`: 用户的创作需求
- `content_type`: 内容类型（小说/剧本/公众号）
- `target_length`: 目标长度（短篇/中篇/长篇）

## 输出

创作完成后，自动输出到本地作品管理应用（creative-writing-output）

## 模型配置

NAS地址: http://192.168.1.161:8317
API Key: MaMba931217
