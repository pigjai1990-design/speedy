# SPEEDY-MALLS.COM 一键部署指南

## 方法一：使用 Shell 脚本部署（推荐）

### 前置要求

1. **安装 AWS CLI**
   - macOS: `brew install awscli`
   - Windows: [下载安装包](https://awscli.amazonaws.com/AWSCLIV2.msi)
   - Linux: `sudo apt-get install awscli`

2. **安装 Docker**
   - [Docker Desktop](https://www.docker.com/products/docker-desktop)

3. **配置 AWS 凭证**
   ```bash
   aws configure
   # 输入 Access Key ID, Secret Key, region: ap-southeast-1
   ```

### 部署步骤

```bash
# 1. 进入项目目录
cd speedy-malls

# 2. 修改 deploy.sh 中的变量（用文本编辑器打开）
# 必须修改:
# - DOMAIN_NAME: 你的域名
# - DB_PASSWORD: 数据库密码
# - USDT_WALLET: USDT钱包地址（可选）

# 3. 运行部署脚本
chmod +x deploy.sh
./deploy.sh

# 4. 等待 15-20 分钟，脚本会自动完成所有部署
```

### 脚本会做什么

1. ✅ 创建 VPC、子网、安全组
2. ✅ 创建 RDS PostgreSQL 数据库
3. ✅ 导入数据库结构
4. ✅ 创建 ECR 镜像仓库
5. ✅ 构建 Docker 镜像并推送
6. ✅ 创建 ECS 集群
7. ✅ 创建负载均衡器
8. ✅ 部署前端、后端、后台服务
9. ✅ 创建 S3 存储桶

### 部署完成后

脚本会输出以下信息：
- ALB DNS 地址（临时访问地址）
- 数据库端点和密码
- AWS 资源 ID

---

## 方法二：使用 CloudFormation 部署

```bash
# 1. 创建 CloudFormation 堆栈
aws cloudformation create-stack   --stack-name speedy-malls   --template-body file://cloudformation.yaml   --parameters     ParameterKey=DomainName,ParameterValue=speedy-malls.com     ParameterKey=DBPassword,ParameterValue=YourStrongPassword123!   --capabilities CAPABILITY_IAM

# 2. 等待堆栈创建完成
aws cloudformation wait stack-create-complete --stack-name speedy-malls

# 3. 获取输出信息
aws cloudformation describe-stacks   --stack-name speedy-malls   --query 'Stacks[0].Outputs'
```

---

## 方法三：手动分步部署

参考之前的详细教程，逐步执行每个 AWS 命令。

---

## 部署后配置 Cloudflare

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com)
2. 添加站点: `speedy-malls.com`
3. 修改域名 DNS 服务器为 Cloudflare 提供的地址
4. 添加 DNS 记录:
   - Type: A, Name: @, Content: [ALB_DNS地址]
5. SSL/TLS 设置: Full (strict)
6. 开启 Always Use HTTPS

---

## 常见问题

### Q: 脚本运行失败怎么办？
A: 检查:
- AWS CLI 是否正确配置
- Docker 是否正在运行
- 是否在项目根目录运行
- AWS 账号是否有足够权限

### Q: 如何更新部署？
A: 修改代码后重新运行脚本，或手动推送新镜像到 ECR，ECS 会自动部署。

### Q: 费用多少？
A: 使用 AWS Free Tier:
- 前12个月基本免费
- 之后约 $30-50/月

---

**© 2024 SPEEDY-MALLS.COM**
