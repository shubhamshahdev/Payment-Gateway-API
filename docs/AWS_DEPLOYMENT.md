# AWS Deployment Guide

## Prerequisites
- AWS CLI configured
- Docker installed
- ECR repository created

## Steps

### 1. Build Docker Image
```bash
docker build -t payment-gateway-api .
```

### 2. Push to ECR
```bash
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account>.dkr.ecr.us-east-1.amazonaws.com
docker tag payment-gateway-api:latest <account>.dkr.ecr.us-east-1.amazonaws.com/payment-gateway-api:latest
docker push <account>.dkr.ecr.us-east-1.amazonaws.com/payment-gateway-api:latest
```

### 3. ECS Configuration
- Task Definition with Fargate launch type
- Environment variables from Parameter Store
- Auto-scaling based on CPU/memory

### 4. RDS Setup
- PostgreSQL 16 on RDS
- Security group allowing ECS tasks
- Connection pooling with PgBouncer

### 5. ElastiCache Redis
- Redis 7 cluster
- Encryption in transit
- Auto-failover

### 6. S3 for Evidence
- Bucket with encryption
- Lifecycle policies for old files
- Presigned URLs for secure access

### 7. SNS/SQS
- SNS topics for payment events
- SQS queues for async processing
- Dead letter queues for failures

### 8. Monitoring
- CloudWatch Logs
- CloudWatch Metrics
- X-Ray tracing
- PagerDuty alerts
