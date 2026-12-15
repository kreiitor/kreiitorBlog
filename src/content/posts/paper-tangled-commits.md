---
title: "代码纠缠（Commit Untangling）相关文献梳理"
description: "围绕复合提交拆分（commit untangling）梳理八篇代表论文：从 IDE 变更聚类、依赖图学习到合并 PR 数据集与编程 Agent 可运行拆分。"
pubDate: 2026-10-26
updatedDate: 2026-12-16
tags:
  - "论文阅读"
  - "软件工程"
  - "提交分解"
category: knowledge
cover: /covers/post-paper.svg
draft: true
---

开发者和编程 Agent 常把缺陷修复、功能新增、代码重构或格式调整混进同一个提交，形成**复合提交（composite / tangled commit）**。代码纠缠会拖慢代码评审、削弱 `git bisect` 定位回归的效力，并污染基于提交历史构建的软件工程数据集。围绕**代码变更去纠缠（commit untangling）**，八篇代表性工作串联出四代演进脉络。

## 研究脉络总览

| 论文 / 工具 | 发表情况 | 核心路线 | 关键特点 |
| --- | --- | --- | --- |
| EpiceaUntangler | SANER 2015 | IDE 细粒度事件聚类 | 记录编辑历史与静态信息，构建首批公开去纠缠数据集 |
| CoRA | ASE 2019 | 依赖分析 + 克隆检测 + PageRank | 面向评审场景拆分变更并自动生成子变更描述 |
| SmartCommit | ESEC/FSE 2021 | 异构关系图划分 + 人机交互 | 综合硬依赖、软依赖、重构与格式关系，支持提交前交互拆分 |
| UTANGO | ESEC/FSE 2022 | 图卷积网络（GCN）+ 监督聚类 | 在程序依赖图上做上下文感知表示学习并完成凝聚聚类 |
| HD-GNN | ASE 2024 | 层次图 + 实体引用图 + GNN | 显式捕捉常规静态分析易遗漏的隐含/间接依赖 |
| Atomizer | arXiv 2026 | LLM 多智能体协同（IO-CoT） | 面向开发意图的“分组器–审校器”迭代拆分 |
| Tangling Pull Requests | arXiv 2026 | 已合并 PR 数据集构造 | 利用 PR 内原子提交自动化构造规模达传统启发式 5.7 倍以上的数据集 |
| RucTangle & TangleEval | arXiv 2026 | Agent 补丁可运行拆分 | 要求拆分后的提交序列每一步都可编译、可运行并通过测试 |

## 一、早期探索：细粒度事件追踪与评审辅助

### 1. *Untangling Fine-Grained Code Changes*（SANER 2015）

发表于 SANER 2015（[DOI: 10.1109/SANER.2015.7081855](https://doi.org/10.1109/SANER.2015.7081855) / [arXiv:1502.06757](https://arxiv.org/abs/1502.06757)）。该工作针对版本库只留存提交快照、丢失开发过程顺序的问题，在 IDE 中采集了长达四个月的细粒度编辑事件，构建并公开了首个由开发者显式区分任务的去纠缠数据集，同时提出 **EpiceaUntangler**，利用时间邻近性与代码结构特征把零散变更聚为独立任务。

### 2. *CoRA: Decomposing and Describing Tangled Code Changes for Reviewer*（ASE 2019）

发表于 ASE 2019（[DOI: 10.1109/ASE.2019.00101](https://doi.org/10.1109/ASE.2019.00101)）。CoRA 从代码评审者的视角切入：先借助代码依赖分析与基于抽象语法树的相似代码检测把混合变更拆分为独立子块，再用基于 PageRank 的排序算法识别各子块中的关键改动，最后为每个子变更生成可读摘要，降低大型评审补丁的阅读负担。

## 二、图建模与依赖感知时代

### 3. *SmartCommit: A Graph-Based Interactive Assistant for Activity-Oriented Commits*（ESEC/FSE 2021）

发表于 ESEC/FSE 2021（[DOI: 10.1145/3468264.3468551](https://doi.org/10.1145/3468264.3468551)）。SmartCommit 针对开发者在本地暂存区准备提交的场景，把代码块之间的关联细分为**硬依赖、软依赖、重构关联与格式调整**四类边构造关系图，通过图划分给出“按活动组织”的原子提交建议，并允许开发者在交互界面中微调分组。

### 4. *UTANGO: Untangling Commits with Context-Aware, Graph-Based, Code Change Clustering Learning Model*（ESEC/FSE 2022）

发表于 ESEC/FSE 2022（[DOI: 10.1145/3540250.3549171](https://doi.org/10.1145/3540250.3549171)）。UTANGO 将去纠缠建模为监督聚类问题：在程序依赖图（PDG）与克隆检测结果之上，利用图卷积网络（GCN）学习融合上下文语义的变更节点嵌入，再驱动凝聚层次聚类算法按开发意图合并变更。

### 5. *Detect Hidden Dependency to Untangle Commits*（ASE 2024）

发表于 ASE 2024（[DOI: 10.1145/3691620.3694996](https://doi.org/10.1145/3691620.3694996)）。早期静态图方法容易遗漏跨函数间接调用、跨文件实体共享或相似代码块之间的隐性关联。该论文引入层次化实体引用图与异构有向图神经网络（**HD-GNN**），在全局上下文中捕捉隐含依赖，减少把强相关改动错分到不同子提交的情况。

## 三、大模型、PR 数据集与编程 Agent 时代

### 6. *Atomizer: An LLM-based Collaborative Multi-Agent Framework for Intent-Driven Commit Untangling*（2026）

发布于 [arXiv:2601.01233](https://arxiv.org/abs/2601.01233)。面对自然语言意图与高层设计动机难以仅靠静态依赖图刻画的问题，Atomizer 设计了由大语言模型驱动的多智能体协作框架：结合意图导向思维链（IO-CoT）推演改动动机，并由“分组器（grouper）”与“审校器（reviewer）”多轮迭代修正边界，完成意图驱动的复合提交拆解。

### 7. *Tangling Pull Requests: Curating a Commit Untangling Dataset from Merged PRs*（2026）

发布于 [arXiv:2607.26730](https://arxiv.org/abs/2607.26730)。高质量训练与评测数据长期受限于人工标注成本和旧式启发式规则偏差。该研究改从开源仓库已合并的 Pull Request 中挖掘天然的“分步提交序列”，将整份 PR 视作复合变更、分支内单次提交视作真值原子单元；经严格过滤后，理想 PR 比例从 9.5% 提升至 55%（Python 扩展集中达到 56.5%），整体数据集规模达到传统启发式数据集的 5.7 倍以上。

### 8. *Runnable Commit Untangling for Coding Agents*（2026）

发布于 [arXiv:2610.11593](https://arxiv.org/abs/2610.11593)。编程 Agent 在自主修复或开发时往往一次生成跨多文件的巨大补丁，而传统静态去纠缠方法只关心聚类相似度，往往导致拆出来的中间提交无法通过编译或测试。该文提出 **RucTangle** 与 **TangleEval**，强调去纠缠结果必须是有序且**逐步可运行（runnable）**的提交序列——每一步应用补丁后仓库都能正常构建并执行测试，从而真正服务于后续缺陷定位与代码维护。

## 延伸阅读

- [Git 相关名词解释](/blog/git-glossary/)：了解差异、补丁、合并提交与 F2P/P2P 评测机制。
- [编程 Agent 评测基准：R2E、DevEval 与 FeatureBench](/blog/paper-agent-bench/)：对照多提交功能级基准与单 PR 修复任务的评测边界。
