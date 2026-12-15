---
title: C++ 语言与工程实践
englishTitle: Modern C++ in Practice
description: 从对象生存期、移动语义和模板推导出发，整理现代 C++ 的语言机制、标准库与工程组织。
emblem: ⚙
cover: /covers/series-systems.svg
icon: book
order: 3
---

## 学习路线

1. **语言与工程地基（第 0–2 篇）**：从多文件编译链接与跨翻译单元边界入手，补齐面向对象、异常与转换机制，再以 RAII 串起对象构造、析构与资源所有权。
2. **现代核心机制（第 3–6 篇）**：理解值类别与 `std::move` 的语义，接着掌握模板与 `auto`/`decltype` 推导、`string`/`string_view` 所有权边界，以及函数对象与回调抽象。
3. **标准库与算法组合（第 7–10 篇）**：先弄清标准容器的内存模型与迭代器失效规则，再沿迭代器接口衔接标准算法，最后用 `span` 与 range views 写出零拷贝的数据处理管道。
