# AWS Deployment Guide for SPEEDY-MALLS

## 1. 准备工作

### 创建 AWS 账户并配置
```bash
# 安装 AWS CLI
pip install awscli

# 配置 AWS 凭证
aws configure
# 输入 Access Key ID, Secret Access Key, Region (ap-southeast-1)
```

## 2. 创建 RDS PostgreSQL 数据库

```bash
# 创建数据库实例
aws rds create-db-instance   --db-instance-identifier speedy-malls-db   --db-instance-class db.t3.micro   --engine postgres   --master-username speedyuser   --master-user-password speedypass   --allocated-storage 20   --vpc-security-group-ids sg-xxxxx   --availability-zone ap-southeast-1a

# 获取数据库端点
aws rds describe-db-instances --db-instance-identifier speedy-malls-db
```

## 3. 创建 ECR 仓库并推送镜像

```bash
# 创建仓库
aws ecr create-repository --repository-name speedy-malls-backend
aws ecr create-repository --repository-name speedy-malls-frontend
aws ecr create-repository --repository-name speedy-malls-admin

# 登录 ECR
aws ecr get-login-password --region ap-southeast-1 | docker login --username AWS --password-stdin [ACCOUNT].dkr.ecr.ap-southeast-1.amazonaws.com

# 构建并推送镜像
docker build -t speedy-malls-backend ./backend
docker tag speedy-malls-backend:latest [ACCOUNT].dkr.ecr.ap-southeast-1.amazonaws.com/speedy-malls-backend:latest
docker push [ACCOUNT].dkr.ecr.ap-southeast-1.amazonaws.com/speedy-malls-backend:latest

# 重复以上步骤推送 frontend 和 admin 镜像
```

## 4. 使用 ECS 部署 (推荐)

### 创建 ECS 集群
```bash
aws ecs create-cluster --cluster-name speedy-malls-cluster
```

### 创建任务定义
```json
{
  "family": "speedy-malls",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "512",
  "memory": "1024",
  "containerDefinitions": [
    {
      "name": "backend",
      "image": "[ACCOUNT].dkr.ecr.ap-southeast-1.amazonaws.com/speedy-malls-backend:latest",
      "portMappings": [{"containerPort": 3001}],
      "environment": [
        {"name": "DATABASE_URL", "value": "postgresql://speedyuser:speedypass@your-rds-endpoint:5432/speedymall"},
        {"name": "JWT_SECRET", "value": "your-secret"},
        {"name": "SITE_URL", "value": "https://speedy-mallss.com"}
      ]
    }
  ]
}
```

### 创建服务和负载均衡器
```bash
aws ecs create-service   --cluster speedy-malls-cluster   --service-name speedy-malls-service   --task-definition speedy-malls   --desired-count 2   --launch-type FARGATE   --network-configuration "awsvpcConfiguration={subnets=[subnet-xxxxx],securityGroups=[sg-xxxxx],assignPublicIp=ENABLED}"
```

## 5. 配置 CloudFront CDN

```bash
# 创建 CloudFront Distribution
aws cloudfront create-distribution   --origin-domain-name your-alb-dns-name   --default-root-object index.html
```

## 6. 配置 Route 53 域名

```bash
# 创建 Hosted Zone
aws route53 create-hosted-zone --name speedy-mallss.com --caller-reference $(date +%s)

# 添加 A 记录指向 CloudFront
aws route53 change-resource-record-sets --hosted-zone-id YOUR_ZONE_ID --change-batch file://record-set.json
```

## 7. 配置 SSL (ACM)

```bash
# 申请证书
aws acm request-certificate   --domain-name speedy-mallss.com   --subject-alternative-names www.speedy-mallss.com   --validation-method DNS   --region us-east-1  # CloudFront 需要 us-east-1 的证书
```

## 8. 环境变量配置

在 ECS 任务定义或 Elastic Beanstalk 环境变量中设置:

```
DATABASE_URL=postgresql://user:pass@host:5432/db
JWT_SECRET=your-jwt-secret
ADMIN_JWT_SECRET=your-admin-secret
SITE_URL=https://speedy-mallss.com
USDT_WALLET_ADDRESS=your-trc20-address
PAYPAL_CLIENT_ID=your-paypal-id
PAYPAL_CLIENT_SECRET=your-paypal-secret
```

## 9. 数据库迁移

```bash
# 连接到 RDS 并执行 schema.sql
psql -h your-rds-endpoint -U speedyuser -d speedymall -f database/schema.sql
```

## 10. 监控与日志

- 使用 CloudWatch 监控应用性能
- 配置 RDS 自动备份
- 设置 SNS 告警

---

**注意**: 替换所有 `[ACCOUNT]`, `sg-xxxxx`, `subnet-xxxxx` 为你的实际 AWS 资源 ID。
