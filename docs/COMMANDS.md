# Data Agent 常用命令

## 前端 (Frontend)

### 开发

```bash
cd data-agent/frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 关闭开发服务器
npm run stop

# 启动开发服务器（暴露到局域网）
npm run dev -- --host 0.0.0.0

# 类型检查
npx tsc --noEmit

# 构建生产版本
npm run build

# 预览生产构建
npm run preview
```

---

## 后端 (Backend)

*待补充 - Python FastAPI 项目*

```bash
# 安装依赖
pip install -r requirements.txt

# 启动开发服务器
uvicorn app.main:app --reload

# 启动生产服务器
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

---

## 数据库 (Database)

*待补充 - PostgreSQL + pgvector*

```bash
# 连接数据库
psql -U postgres -d data_agent

# 执行迁移
alembic upgrade head

# 创建新迁移
alembic revision --autogenerate -m "description"
```

---

## Docker

*待补充*

```bash
# 构建镜像
docker build -t data-agent .

# 运行容器
docker run -p 8000:8000 data-agent

# 使用 docker-compose
docker-compose up -d
docker-compose down
```

---

## Git

```bash
# 查看状态
git status

# 添加更改
git add .

# 提交
git commit -m "feat: 描述"

# 推送
git push origin main
```

---

## 环境变量

创建 `.env` 文件：

```env
# DeepSeek API
DEEPSEEK_API_KEY=your_api_key

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/data_agent

# Redis (可选)
REDIS_URL=redis://localhost:6379
```
