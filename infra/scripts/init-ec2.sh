#!/bin/bash
set -e
# install docker & docker compose
if [ -f /etc/os-release ] && grep -q "Amazon Linux" /etc/os-release; then
  sudo yum update -y
  sudo amazon-linux-extras install docker -y
  sudo service docker start
  sudo usermod -a -G docker ec2-user
  # docker compose plugin
  sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.2/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
  sudo chmod +x /usr/local/bin/docker-compose
else
  sudo apt-get update -y
  sudo apt-get install -y docker.io curl
  sudo systemctl start docker
  sudo usermod -a -G docker ubuntu
  sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.2/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
  sudo chmod +x /usr/local/bin/docker-compose
fi

echo "Docker installed."