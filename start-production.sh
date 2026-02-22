#!/bin/bash

# J&A AI Production Startup Script
# Optimized for Ubuntu VPS deployment with real AI capabilities

set -e

echo "🚀 Starting J&A AI Production Platform..."
echo "Real OpenAI GPT-4 + 8 Specialized Bots + Hidden Training Bot"
echo "=========================================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if running on production server
if [ ! -f /etc/os-release ] || ! grep -qi ubuntu /etc/os-release; then
    echo -e "${YELLOW}⚠️  Warning: This script is optimized for Ubuntu servers${NC}"
fi

# Check if Docker and Docker Compose are installed
command -v docker >/dev/null 2>&1 || { 
    echo -e "${RED}❌ Docker is required but not installed.${NC}"
    echo -e "${YELLOW}Run ./install-ubuntu.sh first to install dependencies${NC}"
    exit 1
}

command -v docker-compose >/dev/null 2>&1 || { 
    echo -e "${RED}❌ Docker Compose is required but not installed.${NC}"
    echo -e "${YELLOW}Run ./install-ubuntu.sh first to install dependencies${NC}"
    exit 1
}

# Check if user is in docker group
if ! groups $USER | grep -q docker; then
    echo -e "${RED}❌ User $USER is not in docker group.${NC}"
    echo -e "${YELLOW}Run: sudo usermod -aG docker $USER && logout && login${NC}"
    exit 1
fi

echo -e "${GREEN}✅ System requirements check passed${NC}"

# Create production directory structure
echo -e "${BLUE}📁 Setting up production directory structure...${NC}"
mkdir -p {data/{postgres,redis},logs,backups,nginx/{conf.d,ssl,logs},ml_service/logs,scripts}

# Check if .env file exists
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠️  .env file not found. Creating from template...${NC}"
    if [ -f .env.example ]; then
        cp .env.example .env
        echo -e "${RED}❌ Please configure .env file with your production values:${NC}"
        echo -e "${YELLOW}   - Database passwords (use strong passwords!)${NC}"
        echo -e "${YELLOW}   - Session secrets (generate random strings)${NC}"
        echo -e "${YELLOW}   - OpenAI API key (REQUIRED for AI functionality)${NC}"
        echo -e "${YELLOW}   - Domain configuration${NC}"
        echo -e "${BLUE}Edit .env file now: nano .env${NC}"
        exit 1
    else
        echo -e "${RED}❌ .env.example file not found${NC}"
        exit 1
    fi
fi

# Load and validate environment variables
echo -e "${BLUE}🔍 Validating environment configuration...${NC}"
set -a
source .env
set +a

# Validate critical environment variables
REQUIRED_VARS=("DATABASE_URL" "SESSION_SECRET" "PGPASSWORD")
for var in "${REQUIRED_VARS[@]}"; do
    if [ -z "${!var}" ]; then
        echo -e "${RED}❌ Required environment variable $var is not set${NC}"
        exit 1
    fi
done

# Check OpenAI API key
if [ -z "$OPENAI_API_KEY" ]; then
    echo -e "${YELLOW}⚠️  OPENAI_API_KEY not set - AI features will use fallback responses${NC}"
    echo -e "${BLUE}Add your OpenAI API key to .env for full AI functionality${NC}"
else
    echo -e "${GREEN}✅ OpenAI API key configured - Real AI enabled!${NC}"
fi

# Security check for default passwords
if [ "$PGPASSWORD" = "password" ] || [ "$SESSION_SECRET" = "your_session_secret_here" ]; then
    echo -e "${RED}❌ SECURITY WARNING: You are using default passwords!${NC}"
    echo -e "${YELLOW}Please update .env with secure passwords before deploying to production${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Environment validation passed${NC}"

# Create backup script
echo -e "${BLUE}💾 Setting up database backup script...${NC}"
cat > scripts/backup.sh << 'EOF'
#!/bin/bash
set -e

BACKUP_DIR="/backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/j_and_a_ai_backup_$TIMESTAMP.sql"

echo "Creating database backup: $BACKUP_FILE"
pg_dump -h postgres -U $PGUSER -d $PGDATABASE > "$BACKUP_FILE"

# Compress backup
gzip "$BACKUP_FILE"

# Keep only last 7 days of backups
find $BACKUP_DIR -name "*.sql.gz" -mtime +7 -delete

echo "Backup completed: ${BACKUP_FILE}.gz"
EOF

chmod +x scripts/backup.sh

# Create nginx configuration
echo -e "${BLUE}🌐 Setting up Nginx configuration...${NC}"
cat > nginx/nginx.conf << 'EOF'
events {
    worker_connections 1024;
}

http {
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;
    
    # Logging
    log_format main '$remote_addr - $remote_user [$time_local] "$request" '
                    '$status $body_bytes_sent "$http_referer" '
                    '"$http_user_agent" "$http_x_forwarded_for"';
    
    access_log /var/log/nginx/access.log main;
    error_log /var/log/nginx/error.log warn;
    
    # Performance
    sendfile on;
    tcp_nopush on;
    tcp_nodelay on;
    keepalive_timeout 65;
    types_hash_max_size 2048;
    client_max_body_size 10M;
    
    # Compression
    gzip on;
    gzip_vary on;
    gzip_min_length 10240;
    gzip_proxied expired no-cache no-store private must-revalidate auth;
    gzip_types
        text/plain
        text/css
        text/xml
        text/javascript
        application/x-javascript
        application/xml+rss
        application/javascript
        application/json;
    
    # Security headers
    add_header X-Frame-Options DENY always;
    add_header X-Content-Type-Options nosniff always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    
    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    limit_req_zone $binary_remote_addr zone=login:10m rate=5r/m;
    
    include /etc/nginx/conf.d/*.conf;
}
EOF

cat > nginx/conf.d/j-and-a-ai.conf << 'EOF'
upstream webapp {
    server webapp:5000;
    keepalive 32;
}

server {
    listen 80;
    server_name _;
    
    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    
    # Health check endpoint (no rate limiting)
    location /health {
        proxy_pass http://webapp/api/health;
        access_log off;
    }
    
    # API endpoints with rate limiting
    location /api/ {
        limit_req zone=api burst=20 nodelay;
        proxy_pass http://webapp;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
    
    # Login endpoints with stricter rate limiting
    location /api/auth/login {
        limit_req zone=login burst=5 nodelay;
        proxy_pass http://webapp;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    # Static files with caching
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        proxy_pass http://webapp;
        expires 1y;
        add_header Cache-Control "public, immutable";
        add_header Vary Accept-Encoding;
    }
    
    # All other requests
    location / {
        limit_req zone=api burst=50 nodelay;
        proxy_pass http://webapp;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF

echo -e "${GREEN}✅ Configuration files created${NC}"

# Pull latest images
echo -e "${BLUE}📥 Pulling latest Docker images...${NC}"
docker-compose -f production-docker-compose.yml pull

# Build services
echo -e "${BLUE}🏗️  Building application containers...${NC}"
docker-compose -f production-docker-compose.yml build --parallel

# Create database data directory with proper permissions
echo -e "${BLUE}🗄️  Preparing database storage...${NC}"
sudo mkdir -p data/postgres data/redis
sudo chown -R $USER:$USER data/

# Start services in production mode
echo -e "${BLUE}🚀 Starting production services...${NC}"
docker-compose -f production-docker-compose.yml up -d

# Wait for services to be ready
echo -e "${BLUE}⏳ Waiting for services to initialize...${NC}"
sleep 30

# Health checks
echo -e "${BLUE}🔍 Performing health checks...${NC}"

# Check PostgreSQL
echo -n "Checking PostgreSQL... "
if docker-compose -f production-docker-compose.yml exec -T postgres pg_isready -U ${PGUSER:-postgres} >/dev/null 2>&1; then
    echo -e "${GREEN}✅ Healthy${NC}"
else
    echo -e "${RED}❌ Failed${NC}"
fi

# Check ML Service
echo -n "Checking ML Service... "
if curl -f http://localhost:8000/health >/dev/null 2>&1; then
    echo -e "${GREEN}✅ Healthy${NC}"
else
    echo -e "${YELLOW}⚠️  Starting up...${NC}"
fi

# Check Main Application
echo -n "Checking Main Application... "
if curl -f http://localhost:5000/api/health >/dev/null 2>&1; then
    echo -e "${GREEN}✅ Healthy${NC}"
else
    echo -e "${YELLOW}⚠️  Starting up...${NC}"
fi

# Check Nginx
echo -n "Checking Nginx... "
if curl -f http://localhost/health >/dev/null 2>&1; then
    echo -e "${GREEN}✅ Healthy${NC}"
else
    echo -e "${YELLOW}⚠️  Starting up...${NC}"
fi

# Setup cron job for backups
echo -e "${BLUE}💾 Setting up automated backups...${NC}"
(crontab -l 2>/dev/null; echo "0 2 * * * cd $(pwd) && docker-compose -f production-docker-compose.yml run --rm backup") | crontab -

echo ""
echo -e "${GREEN}🎉 J&A AI Production Platform Started Successfully!${NC}"
echo -e "${BLUE}======================================================${NC}"
echo ""
echo -e "${YELLOW}📊 Service Status:${NC}"
docker-compose -f production-docker-compose.yml ps
echo ""
echo -e "${YELLOW}🌐 Access Points:${NC}"
echo -e "${GREEN}  Main Application: http://localhost${NC}"
echo -e "${GREEN}  Health Check: http://localhost/health${NC}"
echo -e "${GREEN}  ML Service: http://localhost:8000/health (internal)${NC}"
echo ""
echo -e "${YELLOW}🔧 Management Commands:${NC}"
echo -e "${GREEN}  View logs: docker-compose -f production-docker-compose.yml logs -f${NC}"
echo -e "${GREEN}  Stop services: docker-compose -f production-docker-compose.yml down${NC}"
echo -e "${GREEN}  Restart: docker-compose -f production-docker-compose.yml restart${NC}"
echo -e "${GREEN}  Backup database: docker-compose -f production-docker-compose.yml run --rm backup${NC}"
echo ""
echo -e "${YELLOW}✨ Features Available:${NC}"
echo -e "${GREEN}  🧠 Real OpenAI GPT-4o Integration${NC}"
echo -e "${GREEN}  🤖 Hidden Training Bot (Backend Enhancement)${NC}"
echo -e "${GREEN}  🎯 8 Specialized AI Bots:${NC}"
echo -e "${GREEN}      📚 Education Bot    💪 Health Bot      💰 Finance Bot    ✈️  Travel Bot${NC}"
echo -e "${GREEN}      🔧 Support Bot     🎮 Entertainment    📅 Assistant     🧸 Kids Bot${NC}"
echo -e "${GREEN}  🔒 Production Security & Performance${NC}"
echo -e "${GREEN}  📱 Mobile Optimized (iOS & Android)${NC}"
echo -e "${GREEN}  💾 Automated Database Backups${NC}"
echo ""
echo -e "${BLUE}🚀 Your J&A AI platform is ready for production!${NC}"

# Show next steps if domain is not configured
if [ -z "$DOMAIN" ]; then
    echo ""
    echo -e "${YELLOW}📋 Next Steps for Full Production:${NC}"
    echo -e "${GREEN}  1. Configure your domain in .env (DOMAIN=yourdomain.com)${NC}"
    echo -e "${GREEN}  2. Setup SSL certificate: sudo certbot --nginx -d yourdomain.com${NC}"
    echo -e "${GREEN}  3. Update nginx configuration for your domain${NC}"
    echo -e "${GREEN}  4. Configure firewall rules for your VPS${NC}"
    echo -e "${GREEN}  5. Setup monitoring and alerting${NC}"
fi