---
title: Transformer 原理
englishTitle: Transformer Internals
description: 从注意力、FFN、位置编码到自回归生成，逐层拆开 Transformer 的计算过程。
emblem: ⌁
cover: /covers/series-deep-learning.svg
icon: layers
order: 4
---

## 学习路线

1. **宏观负载与架构演化（第 1–2 篇）**：先从矩阵乘法与显存访存视角理解为什么 Transformer 是 AI Infra 的核心负载，再厘清从原始 Encoder-Decoder 到现代 Decoder-only 架构的演化脉络。
2. **核心计算组件（第 3–6 篇）**：逐个拆开 Self-Attention（与 MQA/GQA/KV 共享）、SwiGLU FFN、绝对位置编码到 RoPE，以及 Pre-Norm / RMSNorm 与残差流稳定性。
3. **组装与推理生成（第 7–8 篇）**：把各组件拼成完整的 Decoder Block，最后沿 Prefill 与 Decode 两阶段推导自回归采样与 KV Cache 的计算和访存账本。
