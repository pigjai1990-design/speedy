#!/bin/bash
###############################################################################
# SPEEDY-MALLS.COM 一键部署脚本
# 使用方法:
#   1. 安装 AWS CLI: https://docs.aws.amazon.com/cli/latest/userguide/install-cliv2.html
#   2. 运行: aws configure
#   3. 修改下方变量
#   4. 运行: chmod +x deploy.sh && ./deploy.sh
###############################################################################

set -e  # 遇到错误立即退出

# =============================================================================
# 配置变量 - 请修改以下值
# =============================================================================

# AWS 配置
AWS_REGION="ap-southeast-1"          # AWS 区域 (新加坡)
AWS_ACCOUNT_ID=""                     # 你的 AWS 账号 ID (12位数字)

# 域名配置
DOMAIN_NAME="speedy-malls.com"       # 你的域名
ADMIN_DOMAIN="admin.speedy-malls.com" # 后台域名
API_DOMAIN="api.speedy-malls.com"     # API 域名

# 数据库配置
DB_PASSWORD="SpeedyMalls2024!@#"     # 数据库密码 (请修改!)
DB_USERNAME="speedyuser"              # 数据库用户名

# 应用配置
JWT_SECRET="change-this-to-a-random-string-$(openssl rand -base64 32)"
ADMIN_JWT_SECRET="change-this-to-another-random-string-$(openssl rand -base64 32)"

# USDT 钱包地址 (可选，正式上线时填写)
USDT_WALLET=""

# =============================================================================
# 颜色输出
# =============================================================================
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# =============================================================================
# 前置检查
# =============================================================================

check_prerequisites() {
    print_status "检查前置条件..."

    # 检查 AWS CLI
    if ! command -v aws &> /dev/null; then
        print_error "AWS CLI 未安装"
        echo "请访问: https://docs.aws.amazon.com/cli/latest/userguide/install-cliv2.html"
        exit 1
    fi

    # 检查 Docker
    if ! command -v docker &> /dev/null; then
        print_error "Docker 未安装"
        echo "请访问: https://docs.docker.com/get-docker/"
        exit 1
    fi

    # 检查 AWS 登录状态
    if ! aws sts get-caller-identity &> /dev/null; then
        print_error "AWS 未登录"
        echo "请运行: aws configure"
        exit 1
    fi

    # 获取 AWS 账号 ID
    if [ -z "$AWS_ACCOUNT_ID" ]; then
        AWS_ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
        print_status "检测到 AWS 账号 ID: $AWS_ACCOUNT_ID"
    fi

    # 检查项目目录
    if [ ! -f "backend/package.json" ]; then
        print_error "请在项目根目录运行此脚本"
        exit 1
    fi

    print_success "前置检查通过"
}

# =============================================================================
# 步骤 1: 创建 VPC 网络
# =============================================================================

create_vpc() {
    print_status "步骤 1/10: 创建 VPC 网络..."

    # 创建 VPC
    VPC_ID=$(aws ec2 create-vpc         --cidr-block 10.0.0.0/16         --tag-specifications 'ResourceType=vpc,Tags=[{Key=Name,Value=speedy-malls-vpc}]'         --query 'Vpc.VpcId' --output text)

    print_status "VPC ID: $VPC_ID"

    # 创建子网
    SUBNET_1A=$(aws ec2 create-subnet         --vpc-id $VPC_ID         --cidr-block 10.0.1.0/24         --availability-zone ${AWS_REGION}a         --tag-specifications 'ResourceType=subnet,Tags=[{Key=Name,Value=public-1a}]'         --query 'Subnet.SubnetId' --output text)

    SUBNET_1B=$(aws ec2 create-subnet         --vpc-id $VPC_ID         --cidr-block 10.0.2.0/24         --availability-zone ${AWS_REGION}b         --tag-specifications 'ResourceType=subnet,Tags=[{Key=Name,Value=public-1b}]'         --query 'Subnet.SubnetId' --output text)

    # 创建 Internet Gateway
    IGW_ID=$(aws ec2 create-internet-gateway         --tag-specifications 'ResourceType=internet-gateway,Tags=[{Key=Name,Value=speedy-malls-igw}]'         --query 'InternetGateway.InternetGatewayId' --output text)

    aws ec2 attach-internet-gateway --internet-gateway-id $IGW_ID --vpc-id $VPC_ID

    # 配置路由表
    ROUTE_TABLE_ID=$(aws ec2 describe-route-tables         --filters "Name=vpc-id,Values=$VPC_ID"         --query 'RouteTables[0].RouteTableId' --output text)

    aws ec2 create-route --route-table-id $ROUTE_TABLE_ID         --destination-cidr-block 0.0.0.0/0 --gateway-id $IGW_ID

    aws ec2 associate-route-table --route-table-id $ROUTE_TABLE_ID --subnet-id $SUBNET_1A
    aws ec2 associate-route-table --route-table-id $ROUTE_TABLE_ID --subnet-id $SUBNET_1B

    # 创建安全组
    SG_ID=$(aws ec2 create-security-group         --group-name speedy-malls-sg         --description "Security group for SPEEDY-MALLS"         --vpc-id $VPC_ID         --query 'GroupId' --output text)

    # 添加安全组规则
    aws ec2 authorize-security-group-ingress --group-id $SG_ID         --protocol tcp --port 80 --cidr 0.0.0.0/0
    aws ec2 authorize-security-group-ingress --group-id $SG_ID         --protocol tcp --port 443 --cidr 0.0.0.0/0
    aws ec2 authorize-security-group-ingress --group-id $SG_ID         --protocol tcp --port 3001 --source-group $SG_ID
    aws ec2 authorize-security-group-ingress --group-id $SG_ID         --protocol tcp --port 5432 --source-group $SG_ID

    # 保存配置
    cat > .deployment-config << EOF
VPC_ID=$VPC_ID
SUBNET_1A=$SUBNET_1A
SUBNET_1B=$SUBNET_1B
IGW_ID=$IGW_ID
SG_ID=$SG_ID
AWS_ACCOUNT_ID=$AWS_ACCOUNT_ID
EOF

    print_success "VPC 网络创建完成"
}

# =============================================================================
# 步骤 2: 创建 RDS 数据库
# =============================================================================

create_database() {
    print_status "步骤 2/10: 创建 RDS 数据库..."

    source .deployment-config

    # 创建 DB Subnet Group
    aws rds create-db-subnet-group         --db-subnet-group-name speedy-malls-db-subnet         --db-subnet-group-description "Subnet group for database"         --subnet-ids "[\"$SUBNET_1A\",\"$SUBNET_1B\"]"

    # 创建数据库
    aws rds create-db-instance         --db-instance-identifier speedy-malls-db         --db-instance-class db.t3.micro         --engine postgres         --engine-version 15.4         --master-username $DB_USERNAME         --master-user-password "$DB_PASSWORD"         --allocated-storage 20         --storage-type gp2         --db-subnet-group-name speedy-malls-db-subnet         --vpc-security-group-ids $SG_ID         --publicly-accessible         --backup-retention-period 7

    print_status "等待数据库创建完成 (约10-15分钟)..."

    while true; do
        STATUS=$(aws rds describe-db-instances             --db-instance-identifier speedy-malls-db             --query 'DBInstances[0].DBInstanceStatus' --output text)

        if [ "$STATUS" == "available" ]; then
            break
        fi

        print_status "数据库状态: $STATUS，等待 30 秒..."
        sleep 30
    done

    DB_ENDPOINT=$(aws rds describe-db-instances         --db-instance-identifier speedy-malls-db         --query 'DBInstances[0].Endpoint.Address' --output text)

    echo "DB_ENDPOINT=$DB_ENDPOINT" >> .deployment-config

    print_success "数据库创建完成: $DB_ENDPOINT"
}

# =============================================================================
# 步骤 3: 导入数据库结构
# =============================================================================

import_database() {
    print_status "步骤 3/10: 导入数据库结构..."

    source .deployment-config

    # 安装 PostgreSQL 客户端（如果未安装）
    if ! command -v psql &> /dev/null; then
        print_warning "未检测到 psql，尝试安装..."
        if [[ "$OSTYPE" == "darwin"* ]]; then
            brew install libpq
        elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
            sudo apt-get update && sudo apt-get install -y postgresql-client
        fi
    fi

    # 导入 schema
    PGPASSWORD="$DB_PASSWORD" psql -h $DB_ENDPOINT -U $DB_USERNAME         -d postgres -f database/schema.sql

    print_success "数据库结构导入完成"
}

# =============================================================================
# 步骤 4: 创建 ECR 仓库
# =============================================================================

create_ecr() {
    print_status "步骤 4/10: 创建 ECR 仓库..."

    source .deployment-config

    # 创建仓库
    aws ecr create-repository --repository-name speedy-malls-backend || true
    aws ecr create-repository --repository-name speedy-malls-frontend || true
    aws ecr create-repository --repository-name speedy-malls-admin || true

    # 登录 ECR
    aws ecr get-login-password --region $AWS_REGION |         docker login --username AWS         --password-stdin ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com

    print_success "ECR 仓库创建完成"
}

# =============================================================================
# 步骤 5: 构建并推送 Docker 镜像
# =============================================================================

build_and_push_images() {
    print_status "步骤 5/10: 构建并推送 Docker 镜像..."

    source .deployment-config

    # 创建后端环境变量文件
    cat > backend/.env << EOF
DATABASE_URL=postgresql://${DB_USERNAME}:${DB_PASSWORD}@${DB_ENDPOINT}:5432/speedymall
JWT_SECRET=${JWT_SECRET}
ADMIN_JWT_SECRET=${ADMIN_JWT_SECRET}
PORT=3001
SITE_URL=https://${DOMAIN_NAME}
FRONTEND_URL=https://${DOMAIN_NAME}
USDT_WALLET_ADDRESS=${USDT_WALLET}
EOF

    # 构建后端镜像
    print_status "构建后端镜像..."
    cd backend
    docker build -t speedy-malls-backend .
    docker tag speedy-malls-backend:latest         ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/speedy-malls-backend:latest
    docker push ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/speedy-malls-backend:latest
    cd ..

    # 构建前端镜像
    print_status "构建前端镜像..."
    cd frontend
    cat > .env.production << EOF
REACT_APP_API_URL=https://${DOMAIN_NAME}/api
REACT_APP_SITE_URL=https://${DOMAIN_NAME}
EOF
    docker build -t speedy-malls-frontend .
    docker tag speedy-malls-frontend:latest         ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/speedy-malls-frontend:latest
    docker push ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/speedy-malls-frontend:latest
    cd ..

    # 构建后台管理镜像
    print_status "构建后台管理镜像..."
    cd admin-panel
    cat > .env.production << EOF
REACT_APP_API_URL=https://${DOMAIN_NAME}/api
EOF
    docker build -t speedy-malls-admin .
    docker tag speedy-malls-admin:latest         ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/speedy-malls-admin:latest
    docker push ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/speedy-malls-admin:latest
    cd ..

    print_success "所有镜像构建并推送完成"
}

# =============================================================================
# 步骤 6: 创建 ECS 集群
# =============================================================================

create_ecs_cluster() {
    print_status "步骤 6/10: 创建 ECS 集群..."

    aws ecs create-cluster         --cluster-name speedy-malls-cluster         --settings name=containerInsights,value=enabled         --capacity-providers FARGATE

    # 创建 IAM 角色
    cat > trust-policy.json << 'EOF'
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {"Service": "ecs-tasks.amazonaws.com"},
      "Action": "sts:AssumeRole"
    }
  ]
}
EOF

    aws iam create-role --role-name ecsTaskExecutionRole         --assume-role-policy-document file://trust-policy.json || true

    aws iam attach-role-policy --role-name ecsTaskExecutionRole         --policy-arn arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRoleRolePolicy || true

    # 创建日志组
    aws logs create-log-group --log-group-name /ecs/speedy-malls-backend || true
    aws logs create-log-group --log-group-name /ecs/speedy-malls-frontend || true
    aws logs create-log-group --log-group-name /ecs/speedy-malls-admin || true

    print_success "ECS 集群创建完成"
}

# =============================================================================
# 步骤 7: 创建负载均衡器
# =============================================================================

create_alb() {
    print_status "步骤 7/10: 创建负载均衡器..."

    source .deployment-config

    # 创建 ALB
    ALB_ARN=$(aws elbv2 create-load-balancer         --name speedy-malls-alb         --subnets $SUBNET_1A $SUBNET_1B         --security-groups $SG_ID         --scheme internet-facing         --type application         --query 'LoadBalancers[0].LoadBalancerArn' --output text)

    ALB_DNS=$(aws elbv2 describe-load-balancers         --names speedy-malls-alb         --query 'LoadBalancers[0].DNSName' --output text)

    echo "ALB_ARN=$ALB_ARN" >> .deployment-config
    echo "ALB_DNS=$ALB_DNS" >> .deployment-config

    # 创建目标组
    aws elbv2 create-target-group         --name speedy-malls-frontend-tg         --protocol HTTP --port 80 --vpc-id $VPC_ID         --target-type ip --health-check-path /

    aws elbv2 create-target-group         --name speedy-malls-backend-tg         --protocol HTTP --port 3001 --vpc-id $VPC_ID         --target-type ip --health-check-path /api/health

    aws elbv2 create-target-group         --name speedy-malls-admin-tg         --protocol HTTP --port 80 --vpc-id $VPC_ID         --target-type ip --health-check-path /

    # 获取目标组 ARN
    FRONTEND_TG=$(aws elbv2 describe-target-groups         --names speedy-malls-frontend-tg         --query 'TargetGroups[0].TargetGroupArn' --output text)
    BACKEND_TG=$(aws elbv2 describe-target-groups         --names speedy-malls-backend-tg         --query 'TargetGroups[0].TargetGroupArn' --output text)
    ADMIN_TG=$(aws elbv2 describe-target-groups         --names speedy-malls-admin-tg         --query 'TargetGroups[0].TargetGroupArn' --output text)

    echo "FRONTEND_TG=$FRONTEND_TG" >> .deployment-config
    echo "BACKEND_TG=$BACKEND_TG" >> .deployment-config
    echo "ADMIN_TG=$ADMIN_TG" >> .deployment-config

    # 创建监听器
    aws elbv2 create-listener --load-balancer-arn $ALB_ARN         --protocol HTTP --port 80         --default-actions Type=forward,TargetGroupArn=$FRONTEND_TG

    LISTENER_ARN=$(aws elbv2 describe-listeners --load-balancer-arn $ALB_ARN         --query 'Listeners[0].ListenerArn' --output text)

    # 添加路径规则
    aws elbv2 create-rule --listener-arn $LISTENER_ARN --priority 10         --conditions Field=path-pattern,Values='/api/*'         --actions Type=forward,TargetGroupArn=$BACKEND_TG

    aws elbv2 create-rule --listener-arn $LISTENER_ARN --priority 20         --conditions Field=path-pattern,Values='/admin/*'         --actions Type=forward,TargetGroupArn=$ADMIN_TG

    print_success "负载均衡器创建完成"
    print_status "ALB DNS: $ALB_DNS"
}

# =============================================================================
# 步骤 8: 部署 ECS 服务
# =============================================================================

deploy_ecs_services() {
    print_status "步骤 8/10: 部署 ECS 服务..."

    source .deployment-config

    # 创建任务定义 - 后端
    cat > backend-task.json << EOF
{
  "family": "speedy-malls-backend",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "512",
  "memory": "1024",
  "executionRoleArn": "arn:aws:iam::${AWS_ACCOUNT_ID}:role/ecsTaskExecutionRole",
  "containerDefinitions": [{
    "name": "backend",
    "image": "${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/speedy-malls-backend:latest",
    "portMappings": [{"containerPort": 3001, "protocol": "tcp"}],
    "environment": [
      {"name": "NODE_ENV", "value": "production"},
      {"name": "PORT", "value": "3001"},
      {"name": "SITE_URL", "value": "https://${DOMAIN_NAME}"}
    ],
    "logConfiguration": {
      "logDriver": "awslogs",
      "options": {
        "awslogs-group": "/ecs/speedy-malls-backend",
        "awslogs-region": "${AWS_REGION}",
        "awslogs-stream-prefix": "ecs"
      }
    }
  }]
}
EOF

    aws ecs register-task-definition --cli-input-json file://backend-task.json

    # 创建任务定义 - 前端
    cat > frontend-task.json << EOF
{
  "family": "speedy-malls-frontend",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "256",
  "memory": "512",
  "executionRoleArn": "arn:aws:iam::${AWS_ACCOUNT_ID}:role/ecsTaskExecutionRole",
  "containerDefinitions": [{
    "name": "frontend",
    "image": "${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/speedy-malls-frontend:latest",
    "portMappings": [{"containerPort": 80, "protocol": "tcp"}],
    "logConfiguration": {
      "logDriver": "awslogs",
      "options": {
        "awslogs-group": "/ecs/speedy-malls-frontend",
        "awslogs-region": "${AWS_REGION}",
        "awslogs-stream-prefix": "ecs"
      }
    }
  }]
}
EOF

    aws ecs register-task-definition --cli-input-json file://frontend-task.json

    # 创建任务定义 - 后台管理
    cat > admin-task.json << EOF
{
  "family": "speedy-malls-admin",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "256",
  "memory": "512",
  "executionRoleArn": "arn:aws:iam::${AWS_ACCOUNT_ID}:role/ecsTaskExecutionRole",
  "containerDefinitions": [{
    "name": "admin",
    "image": "${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/speedy-malls-admin:latest",
    "portMappings": [{"containerPort": 80, "protocol": "tcp"}],
    "logConfiguration": {
      "logDriver": "awslogs",
      "options": {
        "awslogs-group": "/ecs/speedy-malls-admin",
        "awslogs-region": "${AWS_REGION}",
        "awslogs-stream-prefix": "ecs"
      }
    }
  }]
}
EOF

    aws ecs register-task-definition --cli-input-json file://admin-task.json

    # 创建 ECS 服务
    aws ecs create-service --cluster speedy-malls-cluster         --service-name backend-service --task-definition speedy-malls-backend         --desired-count 2 --launch-type FARGATE         --network-configuration "awsvpcConfiguration={subnets=[$SUBNET_1A,$SUBNET_1B],securityGroups=[$SG_ID],assignPublicIp=ENABLED}"         --load-balancers targetGroupArn=$BACKEND_TG,containerName=backend,containerPort=3001

    aws ecs create-service --cluster speedy-malls-cluster         --service-name frontend-service --task-definition speedy-malls-frontend         --desired-count 2 --launch-type FARGATE         --network-configuration "awsvpcConfiguration={subnets=[$SUBNET_1A,$SUBNET_1B],securityGroups=[$SG_ID],assignPublicIp=ENABLED}"         --load-balancers targetGroupArn=$FRONTEND_TG,containerName=frontend,containerPort=80

    aws ecs create-service --cluster speedy-malls-cluster         --service-name admin-service --task-definition speedy-malls-admin         --desired-count 1 --launch-type FARGATE         --network-configuration "awsvpcConfiguration={subnets=[$SUBNET_1A,$SUBNET_1B],securityGroups=[$SG_ID],assignPublicIp=ENABLED}"         --load-balancers targetGroupArn=$ADMIN_TG,containerName=admin,containerPort=80

    print_success "ECS 服务部署完成"
}

# =============================================================================
# 步骤 9: 创建 S3 存储桶
# =============================================================================

create_s3_bucket() {
    print_status "步骤 9/10: 创建 S3 存储桶..."

    aws s3api create-bucket         --bucket speedy-malls-images         --region $AWS_REGION         --create-bucket-configuration LocationConstraint=$AWS_REGION

    aws s3api put-public-access-block --bucket speedy-malls-images         --public-access-block-configuration         "BlockPublicAcls=false,IgnorePublicAcls=false,BlockPublicPolicy=false,RestrictPublicBuckets=false"

    cat > bucket-policy.json << 'EOF'
{
  "Version": "2012-10-17",
  "Statement": [{
    "Sid": "PublicReadGetObject",
    "Effect": "Allow",
    "Principal": "*",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::speedy-malls-images/*"
  }]
}
EOF

    aws s3api put-bucket-policy --bucket speedy-malls-images --policy file://bucket-policy.json

    print_success "S3 存储桶创建完成"
}

# =============================================================================
# 步骤 10: 输出部署信息
# =============================================================================

print_deployment_info() {
    print_status "步骤 10/10: 部署完成！"

    source .deployment-config

    echo ""
    echo "═══════════════════════════════════════════════════════════════"
    echo "                   🎉 部署完成！"
    echo "═══════════════════════════════════════════════════════════════"
    echo ""
    echo "📌 重要信息请保存："
    echo ""
    echo "🌐 访问地址："
    echo "   商城前台: http://$ALB_DNS"
    echo "   API 接口: http://$ALB_DNS/api"
    echo "   后台管理: http://$ALB_DNS/admin"
    echo ""
    echo "🗄️ 数据库："
    echo "   端点: $DB_ENDPOINT"
    echo "   用户名: $DB_USERNAME"
    echo "   密码: $DB_PASSWORD"
    echo ""
    echo "⚙️ AWS 资源："
    echo "   VPC ID: $VPC_ID"
    echo "   ALB ARN: $ALB_ARN"
    echo "   安全组: $SG_ID"
    echo ""
    echo "═══════════════════════════════════════════════════════════════"
    echo ""
    echo "📋 下一步操作："
    echo "   1. 注册域名: $DOMAIN_NAME"
    echo "   2. 在 Cloudflare 添加 A 记录指向: $ALB_DNS"
    echo "   3. 配置 SSL 证书"
    echo "   4. 上传产品图片到 S3: speedy-malls-images"
    echo ""
    echo "📁 部署配置已保存到: .deployment-config"
    echo "═══════════════════════════════════════════════════════════════"
}

# =============================================================================
# 主函数
# =============================================================================

main() {
    echo ""
    echo "╔═══════════════════════════════════════════════════════════════╗"
    echo "║           SPEEDY-MALLS.COM 一键部署脚本                       ║"
    echo "╚═══════════════════════════════════════════════════════════════╝"
    echo ""

    check_prerequisites
    create_vpc
    create_database
    import_database
    create_ecr
    build_and_push_images
    create_ecs_cluster
    create_alb
    deploy_ecs_services
    create_s3_bucket
    print_deployment_info

    echo ""
    print_success "所有步骤执行完成！"
}

# 运行主函数
main
