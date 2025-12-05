#!/bin/bash
set -e
# check AWS_ACCOUNT_ID is set
if [ -z "$AWS_ACCOUNT_ID" ]; then
  echo "Export AWS_ACCOUNT_ID and AWS_REGION before running"
  exit 1
fi
AWS_REGION=${AWS_REGION:-eu-west-1}
# docker images in AWS ECR
REPO_BE=${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/auto-blog-backend:latest
REPO_FE=${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/auto-blog-frontend:latest

# login to ECR
aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com

# pull latest docker images
docker pull $REPO_BE
docker pull $REPO_FE

# create .env file for compose - if missing
cat > .env <<EOF
AWS_ACCOUNT_ID=$AWS_ACCOUNT_ID
AWS_REGION=$AWS_REGION
PG_USER=${PG_USER:-postgres}
PG_PASSWORD=${PG_PASSWORD:-postgres}
EOF

# start stack
docker compose -f infra/docker-compose.yml down || true
docker compose -f infra/docker-compose.yml up -d --remove-orphans

echo "Deploy finished."
