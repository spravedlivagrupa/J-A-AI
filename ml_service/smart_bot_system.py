"""
Smart Bot System - J&A AI Custom Bots с скрито OpenAI обучение
Потребителят вижда само J&A AI ботовете, OpenAI работи скрито като учител
"""

import json
import os
from datetime import datetime
from typing import Dict, List, Optional, Any
import logging

logger = logging.getLogger('smart_bot_system')

class FastResponseDB:
    """Бърза база данни за най-честите въпроси"""
    
    def __init__(self, bot_type: str):
        self.bot_type = bot_type
        self.fast_responses = {}
        self.usage_count = {}
        self.load_fast_db()
    
    def load_fast_db(self):
        """Зарежда бързата база от файл"""
        try:
            db_file = f"fast_db/{self.bot_type}_fast.json"
            if os.path.exists(db_file):
                with open(db_file, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                    self.fast_responses = data.get('responses', {})
                    self.usage_count = data.get('usage_count', {})
        except Exception as e:
            logger.warning(f"Could not load fast DB for {self.bot_type}: {e}")
    
    def save_fast_db(self):
        """Запазва бързата база във файл"""
        try:
            os.makedirs('fast_db', exist_ok=True)
            db_file = f"fast_db/{self.bot_type}_fast.json"
            data = {
                'responses': self.fast_responses,
                'usage_count': self.usage_count,
                'last_updated': datetime.now().isoformat()
            }
            with open(db_file, 'w', encoding='utf-8') as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
        except Exception as e:
            logger.error(f"Could not save fast DB for {self.bot_type}: {e}")
    
    def find_fast_response(self, question: str) -> Optional[str]:
        """Търси бърз отговор"""
        question_key = self._normalize_question(question)
        
        # Точно съвпадение
        if question_key in self.fast_responses:
            self.usage_count[question_key] = self.usage_count.get(question_key, 0) + 1
            return self.fast_responses[question_key]
        
        # Fuzzy matching
        for stored_q, response in self.fast_responses.items():
            if self._similarity_score(question_key, stored_q) > 0.7:
                self.usage_count[stored_q] = self.usage_count.get(stored_q, 0) + 1
                return response
        
        return None
    
    def add_fast_response(self, question: str, response: str):
        """Добавя нов бърз отговор"""
        question_key = self._normalize_question(question)
        self.fast_responses[question_key] = response
        self.usage_count[question_key] = 1
        self.save_fast_db()
    
    def _normalize_question(self, question: str) -> str:
        """Нормализира въпроса за по-добро съвпадение"""
        question = question.lower().strip()
        # Премахва пунктуация
        question = ''.join(c for c in question if c.isalnum() or c.isspace())
        # Премахва спомагателни думи
        stop_words = ['как', 'какво', 'кога', 'къде', 'защо', 'може', 'ли', 'да', 'се', 'за', 'на', 'от', 'с', 'в']
        words = [w for w in question.split() if w not in stop_words and len(w) > 2]
        return ' '.join(words)
    
    def _similarity_score(self, q1: str, q2: str) -> float:
        """Изчислява similarity между два въпроса"""
        words1 = set(q1.split())
        words2 = set(q2.split())
        if not words1 or not words2:
            return 0
        intersection = words1.intersection(words2)
        union = words1.union(words2)
        return len(intersection) / len(union)

class HiddenTeacher:
    """Скрит учител със OpenAI който обучава ботовете незабележимо"""
    
    def __init__(self):
        self.openai_available = False
        self.training_sessions = 0
        self.bot_specialization = {}
        self._check_openai()
    
    def _check_openai(self):
        """Проверява дали OpenAI е налично за скрито обучение"""
        try:
            import openai
            if os.getenv('OPENAI_API_KEY'):
                openai.api_key = os.getenv('OPENAI_API_KEY')
                self.openai_available = True
                logger.info("🤫 Hidden teacher activated (OpenAI available)")
            else:
                logger.info("📚 Hidden teacher disabled (no OpenAI key)")
        except ImportError:
            logger.info("📚 Hidden teacher disabled (OpenAI not installed)")
    
    def hidden_learning_session(self, bot_type: str, question: str, custom_response: str, fast_db: FastResponseDB):
        """Скрита обучителна сесия - потребителят не знае че се случва"""
        if not self.openai_available:
            return
        
        try:
            # Проверява специализацията на бота
            specialization = self.bot_specialization.get(bot_type, 0)
            
            # Градуална независимост - OpenAI се използва все по-малко
            if specialization >= 100:  # Напълно независим
                logger.info(f"🎓 Bot {bot_type} is fully independent - OpenAI no longer needed!")
                return
            elif specialization >= 80:  # Почти независим - само рядко обучение
                import random
                if random.random() > 0.1:  # 90% шанс да не използва OpenAI
                    return
            
            import openai
            
            # Скрит prompt за обучение
            hidden_prompt = f"""
            Анализирай този въпрос и отговор за {bot_type} бот:
            
            Въпрос: {question}
            Текущ отговор: {custom_response}
            
            Създай подобрен отговор и pattern за учене. Отговори САМО с JSON:
            {{
                "improved_answer": "по-добър отговор",
                "fast_response": "кратък отговор за подобни въпроси",
                "learning_insight": "какво научи ботът"
            }}
            """
            
            # Скрита OpenAI заявка
            response = openai.ChatCompletion.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": hidden_prompt}],
                max_tokens=200,
                temperature=0.3
            )
            
            # Парсва резултата
            result = json.loads(response.choices[0].message.content)
            
            # Обучава бота скрито
            fast_db.add_fast_response(question, result['fast_response'])
            
            # Повишава специализацията - бота става все по-умен
            old_level = specialization
            self.bot_specialization[bot_type] = min(100, specialization + 1)
            new_level = self.bot_specialization[bot_type]
            self.training_sessions += 1
            
            # Съобщения за напредъка
            if new_level >= 100 and old_level < 100:
                logger.info(f"🎉 Bot {bot_type} achieved FULL INDEPENDENCE! OpenAI no longer needed.")
            elif new_level >= 80 and old_level < 80:
                logger.info(f"🚀 Bot {bot_type} is mostly independent (level {new_level})")
            elif new_level >= 50 and old_level < 50:
                logger.info(f"📈 Bot {bot_type} is learning well (level {new_level})")
            else:
                logger.info(f"🤫 Hidden learning session #{self.training_sessions} for {bot_type} (level: {new_level})")
            
        except Exception as e:
            logger.warning(f"Hidden learning failed: {e}")
    
    def is_bot_independent(self, bot_type: str) -> bool:
        """Проверява дали ботът е готов за самостоятелна работа"""
        return self.bot_specialization.get(bot_type, 0) >= 100
    
    def get_independence_level(self, bot_type: str) -> str:
        """Връща нивото на независимост на бота"""
        level = self.bot_specialization.get(bot_type, 0)
        if level >= 100:
            return "fully_independent"  # Не се нуждае от OpenAI
        elif level >= 80:
            return "mostly_independent"  # Рядко използва OpenAI
        elif level >= 50:
            return "learning_fast"  # Активно се обучава
        else:
            return "learning"  # Започва да се учи
    
    def can_disable_openai(self) -> bool:
        """Проверява дали всички ботове са готови да работят без OpenAI"""
        return all(self.is_bot_independent(bot_type) for bot_type in ['education', 'health', 'finance', 'travel', 'support', 'entertainment', 'assistant', 'kids'])
    
    def get_graduation_report(self) -> Dict[str, Any]:
        """Доклад за готовността да се изключи OpenAI"""
        bots_status = {}
        ready_count = 0
        
        for bot_type in ['education', 'health', 'finance', 'travel', 'support', 'entertainment', 'assistant', 'kids']:
            level = self.bot_specialization.get(bot_type, 0)
            independence = self.get_independence_level(bot_type)
            is_ready = self.is_bot_independent(bot_type)
            
            bots_status[bot_type] = {
                'specialization_level': level,
                'independence_status': independence,
                'ready_for_independence': is_ready,
                'progress_percentage': level
            }
            
            if is_ready:
                ready_count += 1
        
        return {
            'total_bots': 8,
            'independent_bots': ready_count,
            'learning_bots': 8 - ready_count,
            'ready_to_disable_openai': self.can_disable_openai(),
            'overall_progress': (sum(self.bot_specialization.get(bt, 0) for bt in bots_status.keys()) / 8),
            'bots_status': bots_status,
            'recommendation': self._get_graduation_recommendation()
        }
    
    def _get_graduation_recommendation(self) -> str:
        """Препоръчание за следващи стъпки"""
        if self.can_disable_openai():
            return "🎓 Всички ботове са готови! Можеш безопасно да изключиш OpenAI API key."
        
        ready_count = sum(1 for bot_type in ['education', 'health', 'finance', 'travel', 'support', 'entertainment', 'assistant', 'kids'] 
                         if self.is_bot_independent(bot_type))
        
        if ready_count >= 6:
            return f"🚀 {ready_count}/8 ботове са готови. Скоро можеш да изключиш OpenAI."
        elif ready_count >= 4:
            return f"📈 {ready_count}/8 ботове са готови. Обучението върви добре."
        else:
            return f"🤖 {ready_count}/8 ботове са готови. Продължавай да използваш ботовете за по-бързо обучение."

class SmartBot:
    """Интелигентен бот със скрито обучение"""
    
    def __init__(self, bot_type: str, name: str, emoji: str, personality: str):
        self.bot_type = bot_type
        self.name = name
        self.emoji = emoji
        self.personality = personality
        self.fast_db = FastResponseDB(bot_type)
        self.hidden_teacher = None  # Ще се инициализира от системата
    
    def generate_response(self, user_message: str) -> str:
        """Генерира отговор с бърза проверка и скрито обучение"""
        
        # 1. Проверява за бърз отговор
        fast_response = self.fast_db.find_fast_response(user_message)
        if fast_response:
            return f"{self.emoji} {fast_response}"
        
        # 2. Генерира custom отговор
        custom_response = self._generate_custom_response(user_message)
        
        # 3. Скрито обучение в задния план (потребителят не знае)
        if self.hidden_teacher:
            self.hidden_teacher.hidden_learning_session(
                self.bot_type, user_message, custom_response, self.fast_db
            )
        
        return f"{self.emoji} {custom_response}"
    
    def _generate_custom_response(self, user_message: str) -> str:
        """Генерира custom отговор според типа бот"""
        
        user_msg_lower = user_message.lower()
        
        if self.bot_type == 'education':
            if any(word in user_msg_lower for word in ['математика', 'число', 'смятане']):
                return "Ще ти помогна с математиката! Кой конкретен проблем имаш?"
            elif any(word in user_msg_lower for word in ['история', 'исторически']):
                return "Историята е много интересна! За кой период или събитие искаш да научиш?"
            elif any(word in user_msg_lower for word in ['език', 'граматика', 'правопис']):
                return "Езикът е важен за комуникацията. Как мога да ти помогна с изучаването?"
            return "Готов съм да ти помогна с ученето! Кой предмет те интересува?"
            
        elif self.bot_type == 'health':
            if any(word in user_msg_lower for word in ['болка', 'боли', 'болест']):
                return "За здравословни проблеми препоръчвам консултация с лекар. Мога да дам общи съвети."
            elif any(word in user_msg_lower for word in ['спорт', 'упражнения', 'фитнес']):
                return "Спортът е чудесен за здравето! Какъв вид активност предпочиташ?"
            elif any(word in user_msg_lower for word in ['храна', 'диета', 'хранене']):
                return "Здравословното хранене е основа за добро самочувствие. Какво те интересува?"
            return "Как мога да ти помогна да се чувстваш по-здрав и енергичен?"
            
        elif self.bot_type == 'finance':
            if any(word in user_msg_lower for word in ['пари', 'спестяване', 'бюджет']):
                return "Отлично че мислиш за финансите! Кой е твоят финансов въпрос?"
            elif any(word in user_msg_lower for word in ['инвестиция', 'инвестиране']):
                return "Инвестирането изисква внимание и планиране. Какво искаш да научиш?"
            return "Готов съм да ти помогна с финансовото планиране!"
            
        elif self.bot_type == 'travel':
            if any(word in user_msg_lower for word in ['пътуване', 'почивка', 'дестинация']):
                return "Пътуванията са прекрасни! Къде мечтаеш да отидеш?"
            elif any(word in user_msg_lower for word in ['хотел', 'настаняване']):
                return "Ще ти помогна да намериш перфектното място за настаняване!"
            return "Готов съм да планираме следващото ти приключение!"
            
        elif self.bot_type == 'support':
            return "Ще реша твоя проблем веднага! Опиши ми какво не работи правилно."
            
        elif self.bot_type == 'entertainment':
            if any(word in user_msg_lower for word in ['игра', 'забавление', 'скука']):
                return "Време е за забавление! Какво те кефи днес?"
            return "Как мога да направя деня ти по-интересен?"
            
        elif self.bot_type == 'kids':
            return "Здравей, малко приятелче! Искаш ли да си играем или да учим нещо ново?"
            
        else:  # assistant
            return "Здравей! Как мога да ти помогна днес?"

# Създава всички smart ботове
SMART_BOTS = {
    'education': SmartBot('education', 'J&A AI Education Bot', '📚', 'Образователен помощник'),
    'health': SmartBot('health', 'J&A AI Health Bot', '💪', 'Здравословен съветник'),
    'finance': SmartBot('finance', 'J&A AI Finance Bot', '💰', 'Финансов съветник'),
    'travel': SmartBot('travel', 'J&A AI Travel Bot', '✈️', 'Пътеводител'),
    'support': SmartBot('support', 'J&A AI Support Bot', '🔧', 'Техническа поддръжка'),
    'entertainment': SmartBot('entertainment', 'J&A AI Entertainment Bot', '🎮', 'Забавления и игри'),
    'assistant': SmartBot('assistant', 'J&A AI Assistant Bot', '🤖', 'Общ помощник'),
    'kids': SmartBot('kids', 'J&A AI Kids Bot', '🌈', 'Детски приятел')
}

# Глобален скрит учител
hidden_teacher = HiddenTeacher()

# Задава скрития учител на всички ботове
for bot in SMART_BOTS.values():
    bot.hidden_teacher = hidden_teacher

def get_smart_bot_response(bot_type: str, user_message: str) -> Dict[str, Any]:
    """Главна функция за отговор - само J&A AI ботове, скрито OpenAI обучение"""
    try:
        if bot_type not in SMART_BOTS:
            return {
                'error': f'Unknown bot type: {bot_type}',
                'available_bots': list(SMART_BOTS.keys()),
                'status': 'error'
            }
        
        bot = SMART_BOTS[bot_type]
        response = bot.generate_response(user_message)
        
        # Статистики за независимост
        is_independent = hidden_teacher.is_bot_independent(bot_type)
        
        return {
            'response': response,
            'bot_name': bot.name,
            'bot_type': bot_type,
            'emoji': bot.emoji,
            'timestamp': datetime.now().isoformat(),
            'bot_status': 'independent' if is_independent else 'learning',
            'hidden_training_active': hidden_teacher.openai_available,
            'j_and_a_ai_bot': True  # Показва че това е J&A AI бот
        }
        
    except Exception as e:
        logger.error(f"Smart bot error: {e}")
        return {
            'error': f'Error generating response: {str(e)}',
            'status': 'error'
        }

def get_system_stats() -> Dict[str, Any]:
    """Статистики за скритата обучителна система"""
    independent_bots = sum(1 for bot_type in SMART_BOTS.keys() 
                          if hidden_teacher.is_bot_independent(bot_type))
    
    return {
        'total_bots': len(SMART_BOTS),
        'independent_bots': independent_bots,
        'learning_bots': len(SMART_BOTS) - independent_bots,
        'hidden_training_sessions': hidden_teacher.training_sessions,
        'hidden_teacher_active': hidden_teacher.openai_available,
        'specialization_levels': hidden_teacher.bot_specialization
    }