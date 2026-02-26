# 📋 VPS Software Requirements - J&A AI Platform

## Базови системни изисквания

### Операционна система
```bash
Ubuntu 20.04 LTS или 22.04 LTS (препоръчително)
```

## 🔧 Основни програми (задължително)

### 1. Системни инструменти
```bash
sudo apt update && sudo apt install -y \
    curl \
    wget \
    git \
    unzip \
    zip \
    nano \
    vim \
    htop \
    tree \
    net-tools \
    software-properties-common \
    apt-transport-https \
    ca-certificates \
    gnupg \
    lsb-release \
    build-essential
```

### 2. Docker Engine & Docker Compose
```bash
# Автоматично се инсталира от install-ubuntu.sh скрипта
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

### 3. Nginx (Reverse Proxy)
```bash
sudo apt install -y nginx
sudo systemctl enable nginx
sudo systemctl start nginx
```

### 4. SSL Certificate Management
```bash
sudo apt install -y certbot python3-certbot-nginx
```

### 5. Firewall & Security
```bash
sudo apt install -y ufw fail2ban
```

## 🛡️ Сигурност и мониторинг

### 6. Системна сигурност
```bash
sudo apt install -y \
    openssh-server \
    fail2ban \
    ufw \
    lynis \
    rkhunter \
    chkrootkit
```

### 7. Мониторинг инструменти
```bash
sudo apt install -y \
    htop \
    iotop \
    nethogs \
    ncdu \
    dstat \
    sysstat \
    vnstat
```

### 8. Лог мениджмънт
```bash
sudo apt install -y \
    logrotate \
    rsyslog \
    journalctl
```

## 📊 Database & Storage

### 9. PostgreSQL Client Tools (опционално)
```bash
sudo apt install -y postgresql-client-14
```
*Забележка: PostgreSQL сървърът работи в Docker контейнер*

### 10. Backup инструменти
```bash
sudo apt install -y \
    rsync \
    cron \
    anacron
```

## 🌐 Мрежови инструменти

### 11. DNS & Networking
```bash
sudo apt install -y \
    dnsutils \
    netcat \
    tcpdump \
    traceroute \
    telnet \
    whois
```

### 12. Performance тестване
```bash
sudo apt install -y \
    siege \
    apache2-utils \
    speedtest-cli
```

## 🔧 Development инструменти (опционално)

### 13. Node.js (за development)
```bash
# Ако искате да правите промени локално на сървъра
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
```

### 14. Python инструменти
```bash
sudo apt install -y \
    python3 \
    python3-pip \
    python3-venv
```

## 📧 Email & Notifications

### 15. Mail система (за алърти)
```bash
sudo apt install -y \
    postfix \
    mailutils \
    ssmtp
```

## ⚡ Performance оптимизация

### 16. System tuning
```bash
sudo apt install -y \
    tuned \
    preload \
    zram-config
```

### 17. Compression tools
```bash
sudo apt install -y \
    gzip \
    bzip2 \
    xz-utils \
    zstd
```

## 🔍 Debugging инструменти

### 18. System diagnostics
```bash
sudo apt install -y \
    strace \
    ltrace \
    lsof \
    psmisc \
    pciutils \
    usbutils
```

## 📈 Monitoring & Alerting (опционално)

### 19. Advanced monitoring
```bash
# Prometheus Node Exporter
wget https://github.com/prometheus/node_exporter/releases/download/v1.6.1/node_exporter-1.6.1.linux-amd64.tar.gz
tar xvfz node_exporter-1.6.1.linux-amd64.tar.gz
sudo mv node_exporter-1.6.1.linux-amd64/node_exporter /usr/local/bin/
```

### 20. Log analysis
```bash
sudo apt install -y \
    goaccess \
    multitail \
    ccze
```

## 🚀 Автоматично инсталиране

### Всички необходими програми могат да се инсталират с един скрипт:

```bash
#!/bin/bash
# Пълна инсталация за J&A AI VPS

# Основни пакети
sudo apt update && sudo apt upgrade -y
sudo apt install -y \
    curl wget git unzip zip nano vim htop tree net-tools \
    software-properties-common apt-transport-https ca-certificates \
    gnupg lsb-release build-essential nginx certbot \
    python3-certbot-nginx ufw fail2ban openssh-server \
    lynis rkhunter chkrootkit iotop nethogs ncdu \
    dstat sysstat vnstat logrotate rsyslog rsync \
    cron anacron dnsutils netcat tcpdump traceroute \
    telnet whois siege apache2-utils speedtest-cli \
    python3 python3-pip python3-venv postfix mailutils \
    ssmtp tuned preload gzip bzip2 xz-utils zstd \
    strace ltrace lsof psmisc pciutils usbutils \
    goaccess multitail ccze postgresql-client-14

# Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER
rm get-docker.sh

# Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Node.js (опционално)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

echo "Всички програми са инсталирани успешно!"
echo "Моля logout/login за да приложите Docker group промените"
```

## ✅ Проверка на инсталацията

### Команди за проверка:
```bash
# Проверка на основните инструменти
docker --version
docker-compose --version
nginx -v
certbot --version
ufw status
fail2ban-client status

# Проверка на системата
htop
df -h
free -h
systemctl status docker
systemctl status nginx
```

## 🎯 Минимални изисквания за J&A AI

### Задължително необходими:
1. **Docker** - за контейнеризация
2. **Docker Compose** - за управление на services
3. **Nginx** - за reverse proxy
4. **UFW** - за firewall
5. **Certbot** - за SSL сертификати
6. **Git** - за клониране на кода
7. **Curl/Wget** - за download на файлове

### Препоръчителни:
8. **Fail2ban** - за защита срещу brute force
9. **Htop** - за мониторинг на ресурси
10. **Logrotate** - за управление на логове
11. **Cron** - за автоматизирани задачи
12. **Postfix** - за email нотификации

## 🚨 Важни забележки

1. **Всички програми се инсталират автоматично** с `install-ubuntu.sh` скрипта
2. **PostgreSQL работи в Docker** - не е нужна системна инсталация
3. **Node.js не е задължителен** - използва се само за development
4. **Email сървър е опционален** - нужен само за нотификации
5. **Monitoring инструменти са опционални** - но се препоръчват за production

## 📋 Deployment Checklist

След инсталация на програмите:
- [ ] Docker и Docker Compose работят
- [ ] Nginx е стартиран и достъпен
- [ ] Firewall (UFW) е конфигуриран
- [ ] SSL сертификат може да се генерира
- [ ] Git може да клонира repositories
- [ ] Всички портове са отворени правилно
- [ ] Backup система е настроена
- [ ] Monitoring е активирано
- [ ] Email нотификации работят

**Резултат: VPS-ът е готов за deployment на J&A AI платформата!**