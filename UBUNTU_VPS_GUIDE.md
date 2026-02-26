# 🐧 Ubuntu VPS Deployment Guide

## VPS Provider Recommendations

### Recommended Providers for J&A AI

#### DigitalOcean (Recommended)
- **Basic Droplet**: 4GB RAM, 2 vCPUs, 80GB SSD ($24/month)
- **Performance**: Excellent for production
- **Setup**: `doctl` CLI for automation
- **Benefits**: SSD storage, reliable network, good documentation

#### AWS EC2
- **Instance**: t3.medium (4GB RAM, 2 vCPUs)
- **Storage**: 50GB GP3 SSD
- **Cost**: ~$30/month (with reserved instance)
- **Benefits**: Global presence, advanced features

#### Google Cloud Compute
- **Machine**: e2-standard-2 (4GB RAM, 2 vCPUs)
- **Storage**: 50GB SSD persistent disk
- **Cost**: ~$28/month
- **Benefits**: Fast network, good integration with AI services

#### Vultr
- **Plan**: Regular Performance 4GB ($24/month)
- **Benefits**: Good price/performance ratio
- **Global**: Multiple datacenter locations

#### Linode
- **Plan**: Linode 4GB ($24/month)
- **Benefits**: Excellent support, fast networking
- **Features**: Managed databases available

## 🔧 Server Requirements

### Minimum Configuration
```
OS:        Ubuntu 20.04 LTS or 22.04 LTS
CPU:       2 vCPUs (AMD64/Intel x86_64)
RAM:       4GB
Storage:   50GB SSD
Network:   1GB/s bandwidth
IPv4:      Static IP address required
```

### Recommended Configuration
```
OS:        Ubuntu 22.04 LTS
CPU:       4 vCPUs (AMD64/Intel x86_64)  
RAM:       8GB
Storage:   100GB SSD (NVMe preferred)
Network:   10GB/s bandwidth
IPv4:      Static IP + IPv6 support
Backup:    Daily automated backups
```

### Enterprise Configuration
```
OS:        Ubuntu 22.04 LTS
CPU:       8 vCPUs (AMD64/Intel x86_64)
RAM:       16GB
Storage:   200GB NVMe SSD
Network:   10GB/s bandwidth + CDN
IPv4:      Static IP + IPv6 + Load Balancer
Backup:    Real-time replication
```

## 🚀 Quick Setup Guide

### 1. Create VPS
```bash
# DigitalOcean example
doctl compute droplet create j-and-a-ai \
  --image ubuntu-22-04-x64 \
  --size s-2vcpu-4gb \
  --region nyc1 \
  --ssh-keys YOUR_SSH_KEY_ID

# AWS EC2 example
aws ec2 run-instances \
  --image-id ami-0892d3c7ee96c0bf7 \
  --instance-type t3.medium \
  --key-name your-key-pair \
  --security-group-ids sg-xxxxxxxxx \
  --subnet-id subnet-xxxxxxxxx
```

### 2. Initial Server Setup
```bash
# Connect to your server
ssh root@YOUR_SERVER_IP

# Update system
apt update && apt upgrade -y

# Create user account
adduser j-and-a
usermod -aG sudo j-and-a

# Setup SSH key for new user
mkdir -p /home/j-and-a/.ssh
cp /root/.ssh/authorized_keys /home/j-and-a/.ssh/
chown -R j-and-a:j-and-a /home/j-and-a/.ssh
chmod 700 /home/j-and-a/.ssh
chmod 600 /home/j-and-a/.ssh/authorized_keys

# Switch to new user
su - j-and-a
```

### 3. Run Installation Script
```bash
# Download and run installer
wget https://raw.githubusercontent.com/your-repo/main/client/deployment-ready/install-ubuntu.sh
chmod +x install-ubuntu.sh
./install-ubuntu.sh

# Logout and login to apply group changes
exit
ssh j-and-a@YOUR_SERVER_IP
```

## 🔒 Security Hardening

### SSH Security
```bash
# Edit SSH configuration
sudo nano /etc/ssh/sshd_config

# Recommended settings:
Port 2200                    # Change default port
PasswordAuthentication no    # Disable password login
PermitRootLogin no          # Disable root login
MaxAuthTries 3              # Limit failed attempts
ClientAliveInterval 300     # Timeout idle connections
ClientAliveCountMax 2

# Restart SSH
sudo systemctl restart ssh
```

### Firewall Configuration
```bash
# Reset firewall
sudo ufw --force reset

# Default policies
sudo ufw default deny incoming
sudo ufw default allow outgoing

# Allow necessary ports
sudo ufw allow 2200/tcp      # SSH (custom port)
sudo ufw allow 80/tcp        # HTTP
sudo ufw allow 443/tcp       # HTTPS

# Enable firewall
sudo ufw enable

# Check status
sudo ufw status verbose
```

### Fail2Ban Setup
```bash
# Install and configure fail2ban
sudo apt install fail2ban

# Create custom configuration
sudo nano /etc/fail2ban/jail.local

[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 3

[sshd]
enabled = true
port = 2200
logpath = /var/log/auth.log

[nginx-http-auth]
enabled = true
logpath = /var/log/nginx/error.log

# Start and enable
sudo systemctl start fail2ban
sudo systemctl enable fail2ban
```

### Automatic Security Updates
```bash
# Install unattended upgrades
sudo apt install unattended-upgrades

# Configure automatic updates
sudo dpkg-reconfigure unattended-upgrades

# Edit configuration
sudo nano /etc/apt/apt.conf.d/50unattended-upgrades

# Enable security updates only
Unattended-Upgrade::Allowed-Origins {
    "${distro_id}:${distro_codename}-security";
};
```

## 📊 System Monitoring

### System Resources Monitoring
```bash
# Install monitoring tools
sudo apt install htop iotop nethogs

# Monitor system resources
htop                    # CPU and memory usage
iotop                   # I/O activity
nethogs                 # Network usage by process
df -h                   # Disk usage
free -h                 # Memory usage
```

### Docker Monitoring
```bash
# Monitor Docker containers
docker stats                           # Real-time stats
docker system df                       # Disk usage
docker system events                   # Docker events
docker logs -f container_name          # Container logs
```

### Application Monitoring
```bash
# Check J&A AI health
curl http://localhost/health

# Monitor logs
tail -f /opt/j-and-a-ai/logs/app.log
journalctl -u j-and-a-ai -f

# Database monitoring
docker exec -it postgres psql -U postgres -c "SELECT * FROM pg_stat_activity;"
```

## 🚨 Alerts & Notifications

### Email Alerts Setup
```bash
# Install and configure Postfix
sudo apt install postfix mailutils

# Configure for external SMTP (e.g., Gmail)
sudo nano /etc/postfix/main.cf

relayhost = [smtp.gmail.com]:587
smtp_sasl_auth_enable = yes
smtp_sasl_password_maps = hash:/etc/postfix/sasl_passwd
smtp_sasl_security_options = noanonymous
smtp_tls_security_level = encrypt

# Create password file
sudo nano /etc/postfix/sasl_passwd
[smtp.gmail.com]:587    your-email@gmail.com:app-password

# Set permissions and reload
sudo postmap /etc/postfix/sasl_passwd
sudo chmod 600 /etc/postfix/sasl_passwd
sudo systemctl restart postfix
```

### Monitoring Scripts
```bash
# Create monitoring script
sudo nano /opt/j-and-a-ai/scripts/health-check.sh

#!/bin/bash
# J&A AI Health Check Script

LOG_FILE="/var/log/j-and-a-ai/health-check.log"
EMAIL="admin@yourdomain.com"

# Check if containers are running
if ! docker-compose -f /opt/j-and-a-ai/production-docker-compose.yml ps | grep -q "Up"; then
    echo "$(date): ALERT - Some containers are down" >> $LOG_FILE
    echo "J&A AI containers are down. Please check the system." | mail -s "J&A AI Alert" $EMAIL
fi

# Check disk space
DISK_USAGE=$(df / | awk 'NR==2{print $5}' | sed 's/%//')
if [ $DISK_USAGE -gt 80 ]; then
    echo "$(date): ALERT - Disk usage at ${DISK_USAGE}%" >> $LOG_FILE
    echo "Disk usage is at ${DISK_USAGE}%. Please free up space." | mail -s "J&A AI Disk Alert" $EMAIL
fi

# Check memory usage
MEMORY_USAGE=$(free | awk 'NR==2{printf "%.2f%%", $3*100/$2}')
if (( $(echo "$MEMORY_USAGE > 90" | bc -l) )); then
    echo "$(date): ALERT - Memory usage at ${MEMORY_USAGE}" >> $LOG_FILE
    echo "Memory usage is at ${MEMORY_USAGE}. System may need attention." | mail -s "J&A AI Memory Alert" $EMAIL
fi

chmod +x /opt/j-and-a-ai/scripts/health-check.sh

# Add to cron
crontab -e
*/5 * * * * /opt/j-and-a-ai/scripts/health-check.sh
```

## 🔄 Backup & Recovery

### Automated Backup Script
```bash
# Create backup script
sudo nano /opt/j-and-a-ai/scripts/backup-full.sh

#!/bin/bash
# Complete J&A AI Backup Script

BACKUP_DIR="/opt/backups/j-and-a-ai"
DATE=$(date +%Y%m%d_%H%M%S)
RETENTION_DAYS=7

mkdir -p $BACKUP_DIR

# Database backup
docker exec postgres pg_dump -U postgres j_and_a_ai | gzip > $BACKUP_DIR/database_$DATE.sql.gz

# Application files backup
tar -czf $BACKUP_DIR/application_$DATE.tar.gz -C /opt/j-and-a-ai --exclude=node_modules --exclude=logs .

# Docker images backup
docker save $(docker images -q) | gzip > $BACKUP_DIR/docker_images_$DATE.tar.gz

# Environment variables backup
cp /opt/j-and-a-ai/.env $BACKUP_DIR/env_$DATE.backup

# Cleanup old backups
find $BACKUP_DIR -name "*.gz" -mtime +$RETENTION_DAYS -delete
find $BACKUP_DIR -name "*.backup" -mtime +$RETENTION_DAYS -delete

echo "Backup completed: $DATE"

chmod +x /opt/j-and-a-ai/scripts/backup-full.sh

# Schedule daily backups
crontab -e
0 2 * * * /opt/j-and-a-ai/scripts/backup-full.sh
```

### Recovery Procedures
```bash
# Database recovery
gunzip -c database_20240101_020000.sql.gz | docker exec -i postgres psql -U postgres j_and_a_ai

# Application recovery
cd /opt/j-and-a-ai
tar -xzf /opt/backups/j-and-a-ai/application_20240101_020000.tar.gz

# Docker images recovery
gunzip -c docker_images_20240101_020000.tar.gz | docker load

# Restart services
docker-compose -f production-docker-compose.yml up -d
```

## 🌐 Domain & SSL Configuration

### Domain Setup
```bash
# Update DNS records
# A Record: yourdomain.com -> YOUR_SERVER_IP
# A Record: www.yourdomain.com -> YOUR_SERVER_IP
# CNAME: api.yourdomain.com -> yourdomain.com

# Verify DNS propagation
dig yourdomain.com
nslookup yourdomain.com
```

### SSL Certificate Installation
```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Test auto-renewal
sudo certbot renew --dry-run

# Setup auto-renewal
echo "0 12 * * * /usr/bin/certbot renew --quiet" | sudo crontab -
```

## 📈 Performance Tuning

### System Optimization
```bash
# Optimize system limits
sudo nano /etc/security/limits.conf
* soft nofile 65536
* hard nofile 65536

# Optimize network settings
sudo nano /etc/sysctl.conf
net.core.rmem_max = 16777216
net.core.wmem_max = 16777216
net.ipv4.tcp_rmem = 4096 87380 16777216
net.ipv4.tcp_wmem = 4096 16384 16777216

# Apply settings
sudo sysctl -p
```

### Docker Optimization
```bash
# Configure Docker daemon
sudo nano /etc/docker/daemon.json
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  },
  "default-ulimits": {
    "nofile": {
      "Name": "nofile",
      "Soft": 1024,
      "Hard": 2048
    }
  }
}

sudo systemctl restart docker
```

## ✅ Production Checklist

### Pre-Launch
- [ ] VPS provisioned with adequate resources
- [ ] Ubuntu 22.04 LTS installed
- [ ] Security hardening completed
- [ ] Firewall configured
- [ ] SSH secured with key-based auth
- [ ] Domain pointed to server
- [ ] SSL certificate installed
- [ ] Monitoring configured
- [ ] Backup system setup
- [ ] Performance optimized

### Post-Launch
- [ ] Health checks passing
- [ ] All services running
- [ ] SSL certificate valid
- [ ] Backups running automatically
- [ ] Monitoring alerts working
- [ ] Performance metrics acceptable
- [ ] Security scans passed
- [ ] Documentation updated

Your Ubuntu VPS is now ready to host J&A AI in production with enterprise-grade reliability and security!