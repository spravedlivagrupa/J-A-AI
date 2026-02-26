# 🌐 Real-Time Setup Guide за www.yoanaai.com

## ✅ За да заработи сайтът в реално време:

### 1. 🤖 Custom AI Bots (РАБОТЯТ ВЕДНАГА!)

**ТВОИТЕ СОБСТВЕНИ AI БОТОВЕ РАБОТЯТ БЕЗ EXTERNAL APIs!**

```bash
# Не е нужен OpenAI key за основната функционалност!
# Ботовете работят с собствена интелигентност
```

**8 Специализирани Бота са готови:**
- 📚 Education Bot - Образователен помощник
- 💪 Health Bot - Здравословен съветник  
- 💰 Finance Bot - Финансов съветник
- ✈️ Travel Bot - Пътеводител
- 🔧 Support Bot - Техническа поддръжка
- 🎮 Entertainment Bot - Забавления
- 🤖 Assistant Bot - Общ помощник
- 🌈 Kids Bot - Детски приятел

**OpenAI (ОПЦИОНАЛНО за enhanced отговори):**
```bash
# Добавете само ако искате enhanced responses:
OPENAI_API_KEY=sk-proj-your_key_here
```

### 2. 🌍 DNS Configuration

**Point домейна към VPS IP:**

```bash
# DNS Records (в твоя domain provider):
A Record: www.yoanaai.com → YOUR_VPS_IP
A Record: yoanaai.com → YOUR_VPS_IP
```

**Например ако VPS IP е 178.62.123.45:**
- www.yoanaai.com → 178.62.123.45
- yoanaai.com → 178.62.123.45

### 3. 🔧 Environment Configuration

**Edit .env файла с правилните стойности:**

```bash
# Database (автоматично се създава)
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/j_and_a_ai

# ЗАДЪЛЖИТЕЛЕН OpenAI API Key
OPENAI_API_KEY=sk-proj-your_real_openai_key

# Domain settings
DOMAIN=www.yoanaai.com
ADMIN_EMAIL=admin@yoanaai.com

# Security
SESSION_SECRET=your_random_32_character_secret_here

# Production mode
NODE_ENV=production
```

### 4. 🚀 Startup Sequence

**Правилната последователност за real-time работа:**

```bash
# 1. After VPS setup:
cd JOANA

# 2. Configure environment:
cp .env.example .env
nano .env  # ADD YOUR OPENAI API KEY!

# 3. Start all services:
./start-production.sh

# 4. Check status:
docker-compose -f production-docker-compose.yml ps
```

### 5. 🔍 Real-Time Verification

**Провери дали всичко работи:**

```bash
# Check website responds:
curl -I https://www.yoanaai.com

# Check SSL certificate:
openssl s_client -connect www.yoanaai.com:443 -servername www.yoanaai.com

# Check AI service:
curl http://localhost:8000/health

# Check logs:
docker-compose -f production-docker-compose.yml logs
```

### 6. 🤖 AI Bot Testing

**Test all 8 specialized bots:**

1. **Education Bot** - Ask study questions
2. **Health Bot** - Ask health advice
3. **Finance Bot** - Ask financial questions
4. **Travel Bot** - Ask travel recommendations
5. **Support Bot** - Ask technical support
6. **Entertainment Bot** - Ask for entertainment
7. **Assistant Bot** - General assistance
8. **Kids Bot** - Kid-friendly questions

### 7. 📱 Mobile Testing

**Test на мобилни устройства:**
- iOS Safari: https://www.yoanaai.com
- Android Chrome: https://www.yoanaai.com
- Touch targets should be responsive
- Chat interface should work smoothly

### 8. ⚡ Performance Monitoring

**Real-time performance checks:**

```bash
# Monitor system resources:
htop

# Monitor Docker containers:
docker stats

# Check response times:
curl -w "@curl-format.txt" -s -o /dev/null https://www.yoanaai.com
```

## 🚨 Troubleshooting Real-Time Issues

### Problem: AI Bots не отговарят
```bash
# Solution: Check ML service status
docker-compose -f production-docker-compose.yml logs ml-service

# Test custom bots directly:
curl http://localhost:8000/health
```

### Problem: SSL certificate грешки
```bash
# Solution: Restart nginx
sudo systemctl restart nginx
```

### Problem: Slow loading
```bash
# Solution: Check database connection
docker-compose -f production-docker-compose.yml logs webapp
```

### Problem: Mobile не работи правилно
```bash
# Solution: Clear browser cache and test again
```

## ✅ Success Indicators

**Сайтът работи правилно когато:**
- ✅ https://www.yoanaai.com се зарежда под 3 секунди
- ✅ SSL grade е A+ на https://www.ssllabs.com/ssltest/
- ✅ Всички 8 CUSTOM AI бота отговарят веднага (без OpenAI)
- ✅ Mobile интерфейсът работи плавно
- ✅ User registration и login работят
- ✅ Chat history се запазва
- ✅ Ботовете се самообучават от всяка конверсация

## 🎯 Real-Time Production Status

След успешен deployment:
- **URL**: https://www.yoanaai.com
- **SSL**: A+ security grade
- **AI**: 8 specialized bots + OpenAI GPT-4o
- **Mobile**: Perfect iOS/Android support
- **Performance**: <3s loading time
- **Uptime**: 99.9% expected

**С правилно configurиран DNS, сайтът ще работи в реално време с твоите собствени AI ботове!
OpenAI е опционален за enhanced отговори, но не е задължителен!**