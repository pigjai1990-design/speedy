# SPEEDY-MALLSS.COM

## 跨境香烟电商平台 | Cross-border Cigarette E-commerce Platform

### 🌍 多地区支持 | Multi-Region Support
- 🇨🇳 中国 (CNY)
- 🇪🇺 欧洲 (GBP)  
- 🇭🇰 香港 (HKD)

### 🌐 多语言 | Multi-Language
- 简体中文 (zh-CN)
- 繁體中文 (zh-HK)
- English (en)

### 💳 支付方式 | Payment Methods
- USDT TRC-20
- PayPal
- WeChat Pay HK

### 📦 核心功能 | Core Features

#### 前端商城 Frontend Store
- ✅ 产品展示与搜索 (200-1000款产品)
- ✅ 多地区定价 (中国/欧洲/香港)
- ✅ 会员等级系统 (普通/VIP/SVIP)
- ✅ 购物车与结算流程
- ✅ 订单状态追踪
- ✅ 用户注册 (需Telegram/WhatsApp)
- ✅ 多语言切换
- ✅ 响应式设计

#### 香烟资讯专区 SEO Content Hub
- ✅ 文章发布系统
- ✅ 分类管理 (品牌故事/评测/行业资讯/购买指南/烟草文化)
- ✅ 多语言文章内容
- ✅ SEO优化 (Meta标签/关键词/描述)
- ✅ Open Graph / Twitter Card
- ✅ 自动生成 Sitemap
- ✅ Robots.txt

#### 后台管理系统 Admin Panel
- ✅ 仪表盘统计
- ✅ 产品管理 (CRUD + 多地区定价)
- ✅ 订单管理 (状态更新/物流追踪)
- ✅ 用户管理 (等级调整/折扣设置)
- ✅ 文章管理 (发布/编辑/SEO设置)
- ✅ 客服消息回复
- ✅ 操作日志记录
- ✅ 系统设置

### 🚀 快速部署 | Quick Deployment

#### 使用 Docker Compose (推荐)
```bash
# 1. 克隆项目
cd speedy-malls

# 2. 配置环境变量
cp backend/.env.example backend/.env
# 编辑 backend/.env 填入你的配置

# 3. 启动服务
docker-compose up -d

# 4. 访问服务
# 前端: http://localhost:3000
# 后端API: http://localhost:3001
# 后台管理: http://localhost:3002
```

#### AWS 部署
```bash
# 1. 构建镜像
docker-compose build

# 2. 推送到 AWS ECR
aws ecr get-login-password | docker login --username AWS --password-stdin [YOUR_ACCOUNT].dkr.ecr.ap-southeast-1.amazonaws.com

# 3. 使用 AWS ECS / Elastic Beanstalk 部署
# 或使用 EC2 + Docker 部署
```

### 📁 项目结构 | Project Structure
```
speedy-malls/
├── backend/              # Node.js + Express API
│   ├── src/
│   │   ├── routes/       # API路由
│   │   ├── middleware/   # 中间件
│   │   └── utils/        # 工具函数
│   └── Dockerfile
├── frontend/             # React 商城前端
│   ├── src/
│   │   ├── components/   # 组件
│   │   ├── pages/          # 页面
│   │   └── utils/          # 工具
│   └── Dockerfile
├── admin-panel/          # React 后台管理
│   ├── src/
│   │   ├── components/
│   │   └── pages/
│   └── Dockerfile
├── database/
│   └── schema.sql        # PostgreSQL 数据库结构
└── docker-compose.yml
```

### 🗄️ 数据库 | Database
- PostgreSQL 15
- 表: users, products, product_prices, orders, order_items, payments, articles, categories, admin_users, operation_logs, contact_messages

### 🔐 安全 | Security
- JWT 认证
- 密码加密 (bcrypt)
- Rate Limiting
- Helmet 安全头
- CORS 配置
- 操作日志审计

### 🔧 技术栈 | Tech Stack
- **Backend**: Node.js, Express, PostgreSQL, JWT
- **Frontend**: React, Tailwind CSS, Zustand, React Query
- **Admin**: React, Tailwind CSS, Recharts
- **Deployment**: Docker, AWS

### 📞 支持 | Support
- Telegram: @speedymall
- WhatsApp: +852 0000 0000
- Email: support@speedy-mallss.com

---

**© 2024 SPEEDY-MALLSS.COM. All rights reserved.**
