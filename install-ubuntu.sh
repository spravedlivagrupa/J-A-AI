#!/bin/bash

# J&A AI - Ubuntu VPS Installation Script
# Optimized for Ubuntu 20.04+ production deployment

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🚀 J&A AI Production Installation for Ubuntu${NC}"
echo -e "${BLUE}================================================${NC}"

# Check if running as root
if [[ $EUID -eq 0 ]]; then
   echo -e "${RED}❌ This script should not be run as root${NC}"
   echo -e "${YELLOW}Please run as a regular user with sudo privileges${NC}"
   exit 1
fi

# Check Ubuntu version
if ! lsb_release -d | grep -qi ubuntu; then
    echo -e "${RED}❌ This script is designed for Ubuntu systems${NC}"
    exit 1
fi

echo -e "${GREEN}✅ System check passed${NC}"

# Update system
echo -e "${BLUE}📦 Updating system packages...${NC}"
sudo apt update && sudo apt upgrade -y

# Install required packages
echo -e "${BLUE}📦 Installing required packages...${NC}"
sudo apt install -y \
    curl \
    git \
    nginx \
    certbot \
    python3-certbot-nginx \
    ufw \
    htop \
    unzip \
    software-properties-common \
    apt-transport-https \
    ca-certificates \
    gnupg \
    lsb-release

# Setup firewall
echo -e "${BLUE}🔥 Configuring firewall...${NC}"
sudo ufw --force reset
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow http
sudo ufw allow https
sudo ufw --force enable

echo -e "${GREEN}✅ Firewall configured${NC}"

# Install Docker
echo -e "${BLUE}🐳 Installing Docker...${NC}"
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER
rm get-docker.sh

# Install Docker Compose
echo -e "${BLUE}🐳 Installing Docker Compose...${NC}"
DOCKER_COMPOSE_VERSION=$(curl -s https://api.github.com/repos/docker/compose/releases/latest | grep 'tag_name' | cut -d\" -f4)
sudo curl -L "https://github.com/docker/compose/releases/download/${DOCKER_COMPOSE_VERSION}/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Verify installations
echo -e "${BLUE}🔍 Verifying installations...${NC}"
docker --version
docker-compose --version

# Setup application directory
echo -e "${BLUE}📁 Setting up application directory...${NC}"
sudo mkdir -p /opt/j-and-a-ai
sudo chown $USER:$USER /opt/j-and-a-ai

# Setup logging
sudo mkdir -p /var/log/j-and-a-ai
sudo chown $USER:$USER /var/log/j-and-a-ai

# Create systemd service for auto-start
echo -e "${BLUE}⚙️  Creating systemd service...${NC}"
sudo tee /etc/systemd/system/j-and-a-ai.service > /dev/null <<EOF
[Unit]
Description=J&A AI Platform
Requires=docker.service
After=docker.service

[Service]
Type=oneshot
RemainAfterExit=yes
WorkingDirectory=/opt/j-and-a-ai
ExecStart=/usr/local/bin/docker-compose up -d
ExecStop=/usr/local/bin/docker-compose down
User=$USER
Group=docker

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload

# Nginx basic configuration
echo -e "${BLUE}🌐 Setting up Nginx...${NC}"
sudo tee /etc/nginx/sites-available/j-and-a-ai > /dev/null <<EOF
server {
    listen 80;
    server_name _;
    
    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    
    # Compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/json;
    
    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
    
    # Health check endpoint
    location /health {
        proxy_pass http://localhost:5000/api/health;
        access_log off;
    }
    
    # Static files optimization
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        proxy_pass http://localhost:5000;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
EOF

# Remove default nginx site
sudo rm -f /etc/nginx/sites-enabled/default

# Enable J&A AI site
sudo ln -s /etc/nginx/sites-available/j-and-a-ai /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# Setup log rotation
echo -e "${BLUE}📝 Setting up log rotation...${NC}"
sudo tee /etc/logrotate.d/j-and-a-ai > /dev/null <<EOF
/var/log/j-and-a-ai/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 644 $USER $USER
    postrotate
        /usr/local/bin/docker-compose -f /opt/j-and-a-ai/docker-compose.yml restart webapp ml-service 2>/dev/null || true
    endscript
}
EOF

# Setup swap if needed (for low memory VPS)
TOTAL_MEM=$(free -m | awk '/^Mem:/{print $2}')
if [ "$TOTAL_MEM" -lt 4096 ]; then
    echo -e "${YELLOW}⚠️  Low memory detected. Setting up swap...${NC}"
    sudo fallocate -l 2G /swapfile
    sudo chmod 600 /swapfile
    sudo mkswap /swapfile
    sudo swapon /swapfile
    echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
    echo -e "${GREEN}✅ 2GB swap file created${NC}"
fi

# Security hardening
echo -e "${BLUE}🔒 Applying security hardening...${NC}"

# SSH hardening
sudo sed -i 's/#PasswordAuthentication yes/PasswordAuthentication no/' /etc/ssh/sshd_config
sudo sed -i 's/#PermitRootLogin yes/PermitRootLogin no/' /etc/ssh/sshd_config
sudo systemctl restart ssh

# Fail2ban installation
sudo apt install -y fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban

echo -e "${GREEN}🎉 Ubuntu VPS setup completed successfully!${NC}"
echo -e "${BLUE}================================================${NC}"
echo ""
echo -e "${YELLOW}📋 Next Steps:${NC}"
echo -e "1. ${GREEN}Logout and login again${NC} to apply Docker group changes"
echo -e "2. ${GREEN}Clone your J&A AI repository${NC} to /opt/j-and-a-ai"
echo -e "3. ${GREEN}Configure environment variables${NC} in .env file"
echo -e "4. ${GREEN}Run ./start-hybrid.sh${NC} to start the platform"
echo -e "5. ${GREEN}Setup SSL certificate${NC} with certbot for your domain"
echo ""
echo -e "${BLUE}Commands to run after relogin:${NC}"
echo -e "${GREEN}cd /opt/j-and-a-ai${NC}"
echo -e "${GREEN}git clone <YOUR_REPO_URL> .${NC}"
echo -e "${GREEN}cp .env.example .env${NC}"
echo -e "${GREEN}nano .env  # Configure your API keys${NC}"
echo -e "${GREEN}./start-hybrid.sh${NC}"
echo ""
echo -e "${YELLOW}🔐 Don't forget to:${NC}"
echo -e "- Set strong passwords in .env"
echo -e "- Configure your OpenAI API key"
echo -e "- Setup domain and SSL certificate"
echo -e "- Enable automatic backups"
echo ""
echo -e "${GREEN}✅ Your Ubuntu VPS is ready for J&A AI deployment!${NC}"