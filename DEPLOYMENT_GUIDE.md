# 🚀 J&A AI - Production Deployment Guide

## 📋 System Requirements

### Minimum VPS Requirements:
- **Ubuntu 20.04 LTS** or newer
- **4GB RAM** (8GB recommended)
- **50GB SSD** storage
- **2 vCPUs** (4 recommended)
- **Root access** or sudo privileges

### Recommended VPS Providers:
- DigitalOcean (Basic Droplet)
- AWS EC2 (t3.medium)
- Google Cloud Compute
- Vultr
- Linode

## 🔧 Pre-Installation Setup

### 1. Server Preparation
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install required packages
sudo apt install -y curl git nginx certbot python3-certbot-nginx ufw

# Setup firewall
sudo ufw allow ssh
sudo ufw allow http
sudo ufw allow https
sudo ufw enable
```

### 2. Install Docker & Docker Compose
```bash
# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Add user to docker group
sudo usermod -aG docker $USER

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Logout and login to apply group changes
exit
```

## 📦 Application Deployment

### 1. Clone Repository
```bash
# Clone the project
git clone <YOUR_REPOSITORY_URL> j-and-a-ai
cd j-and-a-ai

# Make scripts executable
chmod +x start-hybrid.sh
chmod +x scripts/*.sh
```

### 2. Environment Configuration
```bash
# Copy environment template
cp .env.example .env

# Edit environment variables
nano .env
```

Required environment variables:
```env
# Database
DATABASE_URL=postgresql://postgres:SECURE_PASSWORD@postgres:5432/j_and_a_ai
PGPASSWORD=SECURE_PASSWORD

# Session Security
SESSION_SECRET=GENERATE_RANDOM_64_CHAR_STRING

# OpenAI Integration (REQUIRED for AI functionality)
OPENAI_API_KEY=sk-your_openai_api_key_here

# Stripe Payment (Optional)
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
VITE_STRIPE_PUBLIC_KEY=pk_test_your_stripe_public_key

# Email (Optional)
SENDGRID_API_KEY=your_sendgrid_api_key
```

### 3. Domain & SSL Setup
```bash
# Point your domain to your server IP
# Update Nginx configuration
sudo nano /etc/nginx/sites-available/j-and-a-ai

# Add this configuration:
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    
    location / {
        proxy_pass http://localhost:5000;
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

# Enable site
sudo ln -s /etc/nginx/sites-available/j-and-a-ai /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# Get SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

### 4. Launch Application
```bash
# Start the platform
./start-hybrid.sh

# Check if services are running
docker-compose ps
docker-compose logs -f
```

## 🔍 Verification & Testing

### Health Checks:
```bash
# Check main application
curl http://localhost:5000

# Check ML service
curl http://localhost:8000/health

# Check database
docker-compose exec postgres pg_isready -U postgres

# Check all services status
docker-compose ps
```

### Access Points:
- **Main App**: https://yourdomain.com
- **Health Check**: https://yourdomain.com/api/health
- **ML Service**: Internal only (port 8000)

## 🛠️ Management Commands

### Start/Stop Services:
```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# Restart specific service
docker-compose restart webapp
docker-compose restart ml-service

# View logs
docker-compose logs -f webapp
docker-compose logs -f ml-service
```

### Database Management:
```bash
# Database backup
docker-compose exec postgres pg_dump -U postgres j_and_a_ai > backup.sql

# Database restore
docker-compose exec -T postgres psql -U postgres j_and_a_ai < backup.sql

# Access database shell
docker-compose exec postgres psql -U postgres j_and_a_ai
```

### Updates & Maintenance:
```bash
# Update application
git pull origin main
docker-compose build --no-cache
docker-compose up -d

# Monitor system resources
docker stats
htop
df -h
```

## 📱 Mobile Optimization

The platform is optimized for:
- **iOS Safari** (iPhone/iPad)
- **Android Chrome** (All Android devices)
- **Responsive design** from 320px to 4K
- **Touch-friendly** UI elements
- **Fast loading** with code splitting

## 🔐 Security Features

- **Session-based authentication**
- **HTTPS/SSL encryption** 
- **Rate limiting** on API endpoints
- **Input validation** and sanitization
- **Docker containerization**
- **Environment variable secrets**

## 📊 Monitoring & Logs

### Application Logs:
```bash
# Application logs
docker-compose logs webapp

# ML Service logs
docker-compose logs ml-service

# Database logs
docker-compose logs postgres

# Real-time monitoring
docker-compose logs -f --tail=100
```

### System Monitoring:
```bash
# System resources
htop
iostat
df -h

# Docker stats
docker stats

# Network status
sudo netstat -tulpn
```

## 🆘 Troubleshooting

### Common Issues:

1. **Port already in use:**
```bash
sudo lsof -i :5000
sudo kill -9 <PID>
```

2. **Database connection issues:**
```bash
docker-compose restart postgres
docker-compose logs postgres
```

3. **ML Service not responding:**
```bash
docker-compose restart ml-service
docker-compose logs ml-service
```

4. **OpenAI API errors:**
- Check API key validity
- Check account balance
- Verify API limits

### Performance Optimization:
```bash
# Clean Docker system
docker system prune -a

# Optimize database
docker-compose exec postgres vacuumdb -U postgres j_and_a_ai

# Monitor resource usage
docker stats --no-stream
```

## 📞 Support & Maintenance

- **Automatic backups**: Set up daily database backups
- **SSL renewal**: Certbot auto-renewal (runs automatically)
- **Updates**: Monitor repository for updates
- **Monitoring**: Set up monitoring with tools like Grafana/Prometheus

---

## 🎯 Success Checklist

- [ ] Server setup complete
- [ ] Docker installed and running
- [ ] Environment variables configured
- [ ] Domain pointed to server
- [ ] SSL certificate installed
- [ ] Application deployed and accessible
- [ ] All 8 AI bots responding
- [ ] Database backup scheduled
- [ ] Monitoring configured

**🎉 Your J&A AI platform is now production-ready!**