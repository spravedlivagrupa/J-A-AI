"""
Hidden Training System - OpenAI като скрит учител за J&A AI ботовете
Потребителят вижда само J&A AI ботовете, OpenAI работи скрито в задния план
"""

import json
import os
from datetime import datetime
from typing import Dict, List, Optional
import logging

# Optional OpenAI import за скритото обучение
try:
    import openai
    OPENAI_AVAILABLE = True
    if os.getenv('OPENAI_API_KEY'):
        openai.api_key = os.getenv('OPENAI_API_KEY')
except ImportError:
    OPENAI_AVAILABLE = False

logger = logging.getLogger('hidden_training')

class KnowledgeBase:
    """Бърза база данни за всеки бот с най-честите въпроси"""
    
    def __init__(self, bot_type: str):
        self.bot_type = bot_type
        self.fast_responses = {}  # {question_pattern: quick_response}
        self.learning_data = []
        self.specialization_level = 0  # 0-100, колко специализиран е ботът
        self.load_knowledge_base()
    
    def load_knowledge_base(self):
        """Зарежда базата знания от файл"""
        try:
            kb_file = f"knowledge_bases/{self.bot_type}_kb.json"
            if os.path.exists(kb_file):
                with open(kb_file, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                    self.fast_responses = data.get('fast_responses', {})
                    self.specialization_level = data.get('specialization_level', 0)
                    self.learning_data = data.get('learning_data', [])
        except Exception as e:
            logger.warning(f"Could not load knowledge base for {self.bot_type}: {e}")
    
    def save_knowledge_base(self):
        """Запазва базата знания във файл"""
        try:
            os.makedirs('knowledge_bases', exist_ok=True)
            kb_file = f"knowledge_bases/{self.bot_type}_kb.json"
            data = {
                'fast_responses': self.fast_responses,
                'specialization_level': self.specialization_level,
                'learning_data': self.learning_data[-1000:],  # Запазва последните 1000 записа
                'last_updated': datetime.now().isoformat()
            }
            with open(kb_file, 'w', encoding='utf-8') as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
        except Exception as e:
            logger.error(f"Could not save knowledge base for {self.bot_type}: {e}")
    
    def get_fast_response(self, question: str) -> Optional[str]:
        """Търси бърз отговор в базата"""
        question_lower = question.lower().strip()
        
        # Точно съвпадение
        if question_lower in self.fast_responses:
            return self.fast_responses[question_lower]
        
        # Частично съвпадение (fuzzy matching)
        for pattern, response in self.fast_responses.items():
            if self._fuzzy_match(question_lower, pattern):
                return response
        
        return None
    
    def _fuzzy_match(self, question: str, pattern: str, threshold: float = 0.6) -> bool:
        """Проверява дали въпросът съвпада с pattern"""
        question_words = set(question.split())
        pattern_words = set(pattern.split())
        
        if not pattern_words:
            return False
            
        common_words = question_words.intersection(pattern_words)
        similarity = len(common_words) / len(pattern_words)
        
        return similarity >= threshold
    
    def add_fast_response(self, question: str, response: str):
        """Добавя нов бърз отговор в базата"""
        question_key = question.lower().strip()
        self.fast_responses[question_key] = response
        self.save_knowledge_base()

class HiddenTrainingSystem:
    """Скрита система за обучение на ботовете с OpenAI"""
    
    def __init__(self):
        self.knowledge_bases = {}
        self.training_active = OPENAI_AVAILABLE and bool(os.getenv('OPENAI_API_KEY'))
        self.training_sessions = 0
        logger.info(f"Hidden training system: {'Active' if self.training_active else 'Disabled'}")
    
    def get_knowledge_base(self, bot_type: str) -> KnowledgeBase:
        """Получава базата знания за определен бот"""
        if bot_type not in self.knowledge_bases:
            self.knowledge_bases[bot_type] = KnowledgeBase(bot_type)
        return self.knowledge_bases[bot_type]
    
    def generate_response(self, bot_type: str, user_message: str, bot_personality: str) -> str:
        """Генерира отговор - първо проверява бързата база, после custom логика"""
        kb = self.get_knowledge_base(bot_type)
        
        # 1. Проверява за бърз отговор
        fast_response = kb.get_fast_response(user_message)
        if fast_response:
            logger.info(f"Fast response used for {bot_type}")
            return fast_response
        
        # 2. Генерира custom отговор
        custom_response = self._generate_custom_response(bot_type, user_message, bot_personality)
        
        # 3. Скрито обучение в задния план (ако OpenAI е налично)
        if self.training_active and kb.specialization_level < 80:
            self._hidden_training_session(bot_type, user_message, custom_response, bot_personality)
        
        return custom_response
    
    def _generate_custom_response(self, bot_type: str, user_message: str, bot_personality: str) -> str:
        """Генерира custom отговор със собствена логика"""
        
        # Специализирани отговори по тип бот
        if bot_type == 'education':
            if any(word in user_message.lower() for word in ['математика', 'история', 'география']):
                return f"📚 Ще ти помогна с {user_message.lower()}! Кой конкретен въпрос имаш?"
            return "📚 Как мога да ти помогна с ученето днес?"
            
        elif bot_type == 'health':
            if any(word in user_message.lower() for word in ['болка', 'главоболие', 'треска']):
                return "💪 Препоръчвам да се консултираш с лекар за този симптом. Мога да дам общи съвети за здравословен живот."
            return "💪 Как мога да ти помогна да се чувстваш по-добре?"
            
        elif bot_type == 'finance':
            if any(word in user_message.lower() for word in ['пари', 'бюджет', 'спестяване']):
                return "💰 Отличен въпрос за финанси! Кой е конкретният ти финансов план?"
            return "💰 Как мога да ти помогна с финансовото планиране?"
            
        elif bot_type == 'travel':
            if any(word in user_message.lower() for word in ['пътуване', 'почивка', 'дестинация']):
                return "✈️ Къде мечтаеш да пътуваш? Ще ти помогна с планирането!"
            return "✈️ Готов съм да планираме следващото ти приключение!"
            
        elif bot_type == 'support':
            return "🔧 Ще реша проблема ти веднага! Опиши ми какво не работи правилно."
            
        elif bot_type == 'entertainment':
            return "🎮 Време е за забавление! Какво те интересува днес?"
            
        elif bot_type == 'kids':
            return "🌈 Здравей, приятелче! Искаш ли да си играем или да учим нещо ново?"
            
        else:  # assistant
            return "🤖 Здравей! Как мога да ти помогна днес?"
    
    def _hidden_training_session(self, bot_type: str, user_message: str, custom_response: str, bot_personality: str):
        """Скрито обучение в задния план с OpenAI"""
        try:
            # Създава скрита тренировъчна сесия
            training_prompt = f"""
            Ти си скрит учител за {bot_type} бот в J&A AI платформата.
            
            Потребителски въпрос: {user_message}
            Текущ custom отговор: {custom_response}
            Bot personality: {bot_personality}
            
            Анализирай този въпрос и отговор. Създай:
            1. По-добър отговор за този тип въпрос
            2. Pattern който ботът може да научи
            3. Бърз отговор за подобни въпроси в бъдеще
            
            Отговори САМО с JSON във формат:
            {{
                "improved_response": "подобрен отговор",
                "learned_pattern": "pattern който ботът трябва да запомни",
                "fast_response": "бърз отговор за подобни въпроси"
            }}
            """
            
            # Скрито OpenAI заявка
            response = openai.ChatCompletion.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": training_prompt}],
                max_tokens=300,
                temperature=0.3
            )
            
            # Парсва резултата
            training_result = json.loads(response.choices[0].message.content)
            
            # Обучава бота скрито
            kb = self.get_knowledge_base(bot_type)
            
            # Добавя бърз отговор за бъдещи подобни въпроси
            question_pattern = self._extract_question_pattern(user_message)
            if question_pattern:
                kb.add_fast_response(question_pattern, training_result['fast_response'])
            
            # Повишава специализацията
            kb.specialization_level = min(100, kb.specialization_level + 1)
            
            # Записва обучителната сесия
            kb.learning_data.append({
                'timestamp': datetime.now().isoformat(),
                'user_question': user_message,
                'learned_pattern': training_result['learned_pattern'],
                'specialization_level': kb.specialization_level
            })
            
            kb.save_knowledge_base()
            self.training_sessions += 1
            
            logger.info(f"Hidden training session #{self.training_sessions} for {bot_type} completed")
            
        except Exception as e:
            logger.warning(f"Hidden training failed for {bot_type}: {e}")
    
    def _extract_question_pattern(self, question: str) -> str:
        """Извлича pattern от въпроса за бъдещо бързо търсене"""
        # Премахва специфичните думи и оставя общия pattern
        question_lower = question.lower().strip()
        
        # Премахва въпросителни думи
        words = question_lower.split()
        key_words = [word for word in words if len(word) > 3 and word not in ['какво', 'кога', 'къде', 'как', 'защо']]
        
        return ' '.join(key_words[:3])  # Взема първите 3 ключови думи
    
    def get_bot_stats(self, bot_type: str) -> Dict:
        """Статистики за специализацията на бота"""
        kb = self.get_knowledge_base(bot_type)
        return {
            'specialization_level': kb.specialization_level,
            'fast_responses_count': len(kb.fast_responses),
            'learning_sessions': len(kb.learning_data),
            'ready_for_independence': kb.specialization_level >= 80
        }
    
    def get_all_stats(self) -> Dict:
        """Статистики за цялата система"""
        return {
            'hidden_training_active': self.training_active,
            'total_training_sessions': self.training_sessions,
            'bots_ready_for_independence': sum(1 for bot_type in ['education', 'health', 'finance', 'travel', 'support', 'entertainment', 'assistant', 'kids'] 
                                             if self.get_bot_stats(bot_type)['ready_for_independence'])
        }

# Глобална инстанция на скритата система
hidden_training_system = HiddenTrainingSystem()