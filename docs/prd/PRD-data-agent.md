# Data Agent 产品需求文档 (PRD)

**版本**: v1.7
**创建日期**: 2026-04-02
**更新日期**: 2026-04-03
**更新说明**: 技术选型调整为Python，更适合学习和AI开发

---

## 目录

1. 产品定位
2. 完整功能清单
3. 六层上下文架构
4. Redis 缓存模块
5. 多用户权限系统
6. 渐进式迭代方案
7. 使用示例
8. 技术架构
9. 技术选型
10. 项目结构
11. 快速启动
12. 成本估算
13. 参考资料

---

## 1. 产品定位

### 1.1 Data Agent 是什么？

Data Agent 是一个智能数仓助手，让您用自然语言与StarRocks湖仓进行交互。

**简单来说**：
- 您用中文描述想查什么
- Agent自动生成SQL
- 在StarRocks上执行查询
- 返回结果并解释

### 1.2 核心价值

| 传统方式 | Data Agent方式 |
|---------|---------------|
| 手写SQL | 自然语言描述 |
| 记表结构 | Agent自动找表 |
| 不知道查什么 | Agent推荐数据 |
| 重复写相似SQL | 历史查询复用 |

### 1.3 使用场景

**个人版（当前）**：
- 用户数：1人
- 数据量：几TB以内
- 数据集：几十个表

**完整版（未来扩展）**：
- 用户数：可扩展到团队/组织
- 数据量：可扩展到PB级
- 数据集：可扩展到数千表

### 1.4 参考：OpenAI 内部 Data Agent

| 指标 | OpenAI 数据 |
|------|-------------|
| 用户数 | 3,500+ 员工 |
| 数据量 | 600 PB |
| 数据集 | 70,000+ |
| LLM | GPT-5.2 |

---

## 2. 完整功能清单

### 2.1 功能优先级矩阵

| 功能模块 | 优先级 | 个人版 | 团队版 | 实现阶段 |
|---------|--------|--------|--------|---------|
| Text2SQL核心 | P0 | 需要 | 需要 | Phase 0 |
| 基础元数据采集(Layer 1) | P0 | 需要 | 需要 | Phase 1 |
| 向量存储+Embedding | P0 | 需要 | 需要 | Phase 2 |
| 使用模式学习(Layer 2) | P1 | 需要 | 需要 | Phase 3 |
| 个人知识库(Layer 3-4) | P1 | 需要 | 需要 | Phase 4 |
| 查询结果缓存(Redis) | P2 | 后续实现 | 需要 | Phase 5 |
| 会话状态管理(Redis) | P2 | 后续实现 | 需要 | Phase 5 |
| 多用户权限系统 | P2 | 不需要 | 需要 | Phase 6 |
| 限流控制 | P2 | 后续实现 | 需要 | Phase 5 |
| Schema缓存 | P2 | 后续实现 | 需要 | Phase 5 |
| Embedding缓存 | P2 | 后续实现 | 需要 | Phase 5 |
| 分布式锁 | P3 | 不需要 | 需要 | Phase 6 |
| 代码血缘解析(Layer 4) | P3 | 可选 | 需要 | Phase 7 |
| 组织知识库(Layer 6) | P3 | 不需要 | 需要 | Phase 7 |

---

## 3. 六层上下文架构

### 3.1 架构层级

**Layer 6: 组织知识层 [P3]**
- 组织FAQ、最佳实践
- 团队协作知识
- 个人版：不需要

**Layer 5: 业务上下文层 [P1]**
- 业务术语定义（GMV、客单价等）
- 业务规则
- 个人版：需要（Phase 4）

**Layer 4: 代码增强层 [P3]**
- ETL代码解析
- 数据血缘追踪
- 个人版：可选

**Layer 3: 人工标注层 [P1]**
- 表描述、字段含义
- 个人版：需要（Phase 4）

**Layer 2: 使用模式层 [P1]**
- 常用JOIN组合
- 高频过滤条件
- 个人版：需要（Phase 3）

**Layer 1: 基础元数据层 [P0]**
- 表结构、字段类型
- 个人版：需要（Phase 1）

---

## 4. Redis 缓存模块（P2）

### 4.1 使用场景

1. **查询结果缓存**：减少数据库压力
2. **会话状态管理**：多轮对话历史
3. **Schema缓存**：避免频繁查询元数据
4. **Embedding缓存**：节省API费用
5. **限流控制**：保护API
6. **分布式锁**：多实例协调

### 4.2 个人版替代方案

| 功能 | 个人版替代 | 团队版 |
|------|----------|--------|
| 查询缓存 | Caffeine | Redis |
| 会话状态 | SQLite | Redis |
| Schema缓存 | 内存Map | Redis |
| Embedding缓存 | SQLite | Redis |

---

## 5. 多用户权限系统（P2）

### 5.1 功能设计

- 用户认证
- 角色管理（管理员/分析师/普通用户）
- 权限控制（表级别/字段级别）
- 操作审计

---

## 6. 渐进式迭代方案

| Phase | 目标 | 复杂度 |
|-------|------|--------|
| Phase 0 | 最小Demo验证 | ★ |
| Phase 1 | 多表+元数据采集 | ★★ |
| Phase 2 | 向量存储+语义检索 | ★★★ |
| Phase 3 | 使用模式学习 | ★★★ |
| Phase 4 | 个人知识库 | ★★★★ |
| Phase 5 | 缓存优化 | ★★★ |
| Phase 6 | 多用户权限 | ★★★★ |
| Phase 7 | 高级功能 | ★★★★★ |

---

## 7. 使用示例

### 7.1 简单查询

```
你: 查一下最近30天北京地区的销售情况

Agent: 好的，我帮你查询。

执行SQL:
SELECT date_trunc('day', order_time), COUNT(*), SUM(amount)
FROM dws_sales_summary
WHERE region = '北京'
  AND order_time >= date_sub(now(), interval 30 day)
GROUP BY date_trunc('day', order_time);

查询结果:
| 日期       | 订单数 | 销售额    |
|-----------|-------|----------|
| 2026-03-03| 1,234 | 156,789  |

总计: 30天共 35,678 订单，销售额 4,567,890 元
```

### 7.2 找表

```
你: 有哪些和销售相关的表？

Agent: 找到以下表：

1. dws_sales_summary (销售汇总表)
   - 行数: 约 1.2亿 条
   - 描述: 每日销售汇总数据

2. dwd_order_detail (订单明细表)
   - 行数: 约 50亿 条
   - 描述: 订单明细数据
```

### 7.3 数据血缘

```
你: sales表的数据从哪来？

Agent: 数据血缘分析:

ods_mysql_orders -> Flink ETL -> dwd_order_detail -> Spark -> dws_sales_summary

详细信息:
- 源系统: MySQL业务库
- 更新频率: T+1 每日更新
```

---

## 8. 技术架构

### SQL生成流程

```
自然语言输入
    ↓
理解意图
    ↓
检索上下文(向量检索)
    ↓
构建Prompt
    ↓
LLM生成SQL
    ↓
优化SQL
    ↓
执行并返回
```

---

## 9. 技术选型

### 9.1 核心组件（P0-P1）

| 组件 | 选择 | 说明 |
|------|------|------|
| 语言 | **Python 3.11** | AI生态最丰富 |
| Web框架 | **FastAPI** | 高性能异步框架 |
| Agent框架 | **LangChain** | 官方Python版，功能完整 |
| LLM | **DeepSeek Chat** | 便宜(~1元/百万token)，中文好 |
| 数据库连接 | **SQLAlchemy** | Python ORM标准 |
| 数据库 | SQLite -> StarRocks | 渐进式 |

### 9.2 向量相关（P2）

| 组件 | 选择 | 说明 |
|------|------|------|
| 向量数据库 | **PostgreSQL + pgvector** | 开源免费 |
| Embedding | **DeepSeek Embedding** | 1536维 |
| 向量检索 | **LangChain PGVector** | 与LangChain集成好 |

### 9.3 为什么选Python？

| 维度 | Python优势 |
|------|-----------|
| **AI生态** | LangChain官方版本，LlamaIndex、vanna等Text2SQL项目 |
| **学习资源** | 教程、博客、开源项目丰富 |
| **开发效率** | 代码简洁，专注核心逻辑 |
| **快速迭代** | 改代码无需编译，立即测试 |
| **社区支持** | 遇到问题容易找到解决方案 |

---

## 10. 项目结构

```
data-agent/
├── data-agent-demo/        # Phase 0-1
│   ├── pom.xml
│   └── src/main/java/
│       └── com/dataagent/
│           ├── DemoApplication.java
│           ├── controller/
│           ├── service/
│           └── config/
├── data-agent-core/        # 核心模块
├── data-agent-vector/      # 向量模块
├── data-agent-metadata/    # 元数据模块
├── data-agent-knowledge/   # 知识库模块
├── data-agent-cache/       # 缓存模块
├── data-agent-auth/        # 权限模块
└── docs/
    └── prd/
```

---

## 11. 快速启动

### 环境要求

- Python 3.11+
- pip (latest)
- DeepSeek API Key

### 11.2 获取 DeepSeek API Key

1. 访问 https://platform.deepseek.com/
2. 注册账号
3. 创建 API Key

### 11.3 Phase 0 启动步骤

```bash
# 1. 创建虚拟环境
python -m venv venv
source venv/bin/activate

# 2. 安装依赖
pip install langchain langchain-openai langchain-community sqlalchemy

# 3. 配置API Key
export DEEPSEEK_API_KEY="sk-xxx"

# 4. 运行
python main.py
```

### 11.4 测试
```bash
请输入问题: 查询销售额超过100的记录
```

### 11.5 requirements.txt
```
langchain>=0.1.0
langchain-openai>=0.1.0
langchain-community>=0.0.10
sqlalchemy>=2.0.0
```

---


# 2. 配置API Key
vim src/main/resources/application.yml

# 3. 编译运行
mvn spring-boot:run
```

### 测试

```bash
curl -X POST http://localhost:8080/api/query \
  -H "Content-Type: application/json" \
  -d '{"question": "查询销售额超过100的记录"}'
```

---

## 12. 成本估算

### 个人版

| 项目 | 费用 |
|------|------|
| DeepSeek Chat | ~1元/百万token |
| DeepSeek Embedding | ~0.1元/百万token |
| **月度** | **<10元** |

---

## 13. 参考资料

### 13.1 官方文档

| 技术 | 链接 |
|------|------|
| LangChain | https://python.langchain.com/docs/ |
| LangChain SQL Agent | https://python.langchain.com/docs/integrations/toolkits/sql_database/ |
| DeepSeek API | https://platform.deepseek.com/docs |
| pgvector | https://github.com/pgvector/pgvector |
| FastAPI | https://fastapi.tiangolo.com/ |

### 13.2 开源项目参考

| 项目 | 说明 |
|------|------|
| DB-GPT | https://github.com/eosphoros-ai/DB-GPT |
| Vanna | https://github.com/vanna-ai/vanna |
| LangChain | https://github.com/langchain-ai/langchain |

---

|------|------|
| DeepSeek API | https://platform.deepseek.com/docs |
| pgvector | https://github.com/pgvector/pgvector |
| LangChain4j | https://docs.langchain4j.dev/ |
| StarRocks | https://docs.starrocks.io/ |

---

**文档结束**