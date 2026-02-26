"""
Custom AI Bots - Independent Bot System
Working without OpenAI dependency - your own bots with real-time learning
"""

import json
import random
import re
from datetime import datetime
from typing import Dict, List, Optional, Any

class BotKnowledgeBase:
    """Knowledge base for each specialized bot"""
    
    def __init__(self, bot_type: str):
        self.bot_type = bot_type
        self.knowledge = self._load_knowledge()
        self.conversation_history = []
        self.learned_patterns = []
    
    def _load_knowledge(self) -> Dict[str, Any]:
        """Load initial knowledge base for each bot type"""
        knowledge_bases = {
            'education': {
                'topics': ['math', 'science', 'history', 'literature', 'languages', 'study_tips'],
                'responses': {
                    'math': [
                        "Математиката е най-добре да се учи стъпка по стъпка. Кой конкретен проблем имаш?",
                        "Ще ти помогна с математическата задача. Опиши проблема подробно.",
                        "За математика е важно да разбираш основите преди да преминеш към сложни задачи."
                    ],
                    'study_tips': [
                        "Най-ефективно е да учиш на малки порции с почивки.",
                        "Направи си план за учене и се придържай към него.",
                        "Повторенията са ключът към запомнянето на информацията."
                    ]
                }
            },
            'health': {
                'topics': ['fitness', 'nutrition', 'wellness', 'mental_health', 'exercise'],
                'responses': {
                    'fitness': [
                        "За добра физическа форма е важна редовността, не интензивността.",
                        "Започни с лесни упражнения и постепенно увеличавай натоварването.",
                        "Комбинирай кардио с силови тренировки за най-добри резултати."
                    ],
                    'nutrition': [
                        "Балансираното хранене включва протеини, въглехидрати и полезни мазнини.",
                        "Пий достатъчно вода - поне 8 чаши дневно.",
                        "Ядж повече плодове и зеленчуци, те са пълни с витамини."
                    ]
                }
            },
            'finance': {
                'topics': ['budgeting', 'investing', 'saving', 'planning', 'crypto'],
                'responses': {
                    'budgeting': [
                        "Правилото 50/30/20: 50% нужди, 30% желания, 20% спестявания.",
                        "Записвай всички разходи за да видиш къде отиват парите ти.",
                        "Планирай месечен бюджет и се придържай към него."
                    ],
                    'investing': [
                        "Никога не инвестирай пари, които не можеш да си позволиш да загубиш.",
                        "Диверсификацията е ключ към намаляване на риска.",
                        "Дългосрочните инвестиции обикновено са по-сигурни."
                    ]
                }
            },
            'travel': {
                'topics': ['destinations', 'planning', 'culture', 'tips', 'budget_travel'],
                'responses': {
                    'planning': [
                        "Планирай пътуването си поне месец предварително за по-добри цени.",
                        "Проучи културата и обичаите на дестинацията си.",
                        "Вземи туристическа застраховка за спокойствие."
                    ],
                    'destinations': [
                        "Кажи ми какъв тип пътуване предпочиташ - релакс, приключения или култура?",
                        "Бюджетът ти ще определи много опции за дестинации.",
                        "Всяка дестинация има своя чар - важно е да избереш според интересите си."
                    ]
                }
            },
            'support': {
                'topics': ['technical', 'troubleshooting', 'software', 'hardware', 'web'],
                'responses': {
                    'technical': [
                        "Опиши проблема стъпка по стъпка за да мога да ти помогна.",
                        "Кога се появи проблемът? След какво действие?",
                        "Ще разгледаме проблема систематично за да го решим."
                    ],
                    'troubleshooting': [
                        "Първо опитай да рестартираш устройството.",
                        "Провери дали всички кабели са правилно свързани.",
                        "Обнови софтуера до най-новата версия."
                    ]
                }
            },
            'entertainment': {
                'topics': ['games', 'movies', 'books', 'music', 'activities'],
                'responses': {
                    'games': [
                        "Какъв тип игри предпочиташ - стратегически, action или puzzle?",
                        "Имам много предложения за забавни игри според твоите интереси.",
                        "Мога да ти препоръчам игри за различни платформи."
                    ],
                    'movies': [
                        "Кой е любимият ти жанр филми?",
                        "Имам предложения за филми според настроението ти.",
                        "Мога да ти препоръчам както класики, така и нови заглавия."
                    ]
                }
            },
            'assistant': {
                'topics': ['general', 'productivity', 'organization', 'help', 'questions'],
                'responses': {
                    'general': [
                        "Как мога да ти помогна днес?",
                        "Аз съм тук да ти помагам с всякакви въпроси.",
                        "Кажи ми какво те интересува."
                    ],
                    'productivity': [
                        "За продуктивност е важно да приоритизираш задачите си.",
                        "Използвай техниката Pomodoro за по-добра концентрация.",
                        "Организирай деня си и направи списък със задачи."
                    ]
                }
            },
            'kids': {
                'topics': ['learning', 'games', 'stories', 'fun', 'education'],
                'responses': {
                    'learning': [
                        "Учението може да бъде много забавно! Какво искаш да научиш?",
                        "Мога да ти разкажа интересни факти за животни, природата или космоса!",
                        "Искаш ли да играем образователна игра?"
                    ],
                    'stories': [
                        "Обичаш ли приказки? Мога да ти разкажа много интересни истории!",
                        "Искаш ли да създадем заедно нова приказка?",
                        "Коя е любимата ти приказка?"
                    ]
                }
            }
        }
        return knowledge_bases.get(self.bot_type, {'topics': ['general'], 'responses': {'general': ['Как мога да ти помогна?']}})
    
    def learn_from_conversation(self, user_message: str, bot_response: str):
        """Learn from user interactions for real-time improvement"""
        self.conversation_history.append({
            'timestamp': datetime.now().isoformat(),
            'user_message': user_message,
            'bot_response': bot_response,
            'sentiment': self._analyze_sentiment(user_message)
        })
        
        # Extract patterns for future responses
        patterns = self._extract_patterns(user_message)
        self.learned_patterns.extend(patterns)
    
    def _analyze_sentiment(self, message: str) -> str:
        """Basic sentiment analysis"""
        positive_words = ['добре', 'отлично', 'супер', 'благодаря', 'чудесно', 'прекрасно']
        negative_words = ['зле', 'лошо', 'проблем', 'грешка', 'не работи', 'трудно']
        
        message_lower = message.lower()
        positive_count = sum(1 for word in positive_words if word in message_lower)
        negative_count = sum(1 for word in negative_words if word in message_lower)
        
        if positive_count > negative_count:
            return 'positive'
        elif negative_count > positive_count:
            return 'negative'
        return 'neutral'
    
    def _extract_patterns(self, message: str) -> List[str]:
        """Extract useful patterns from user messages"""
        patterns = []
        
        # Common question patterns
        if '?' in message:
            patterns.append('question')
        if any(word in message.lower() for word in ['как', 'кога', 'къде', 'защо', 'какво']):
            patterns.append('how_question')
        if any(word in message.lower() for word in ['можеш ли', 'може ли', 'бихте ли']):
            patterns.append('polite_request')
            
        return patterns

class CustomBot:
    """Individual custom bot with personality and learning capabilities"""
    
    def __init__(self, bot_type: str, name: str, emoji: str, personality: str):
        self.bot_type = bot_type
        self.name = name
        self.emoji = emoji
        self.personality = personality
        self.knowledge_base = BotKnowledgeBase(bot_type)
        self.context = []
        
    def generate_response(self, user_message: str, use_openai: bool = False) -> str:
        """Generate response using custom logic first, OpenAI as enhancement"""
        
        # Try custom response first
        custom_response = self._generate_custom_response(user_message)
        
        # Enhance with OpenAI if available and requested
        if use_openai and custom_response:
            try:
                enhanced_response = self._enhance_with_openai(user_message, custom_response)
                if enhanced_response:
                    response = enhanced_response
                else:
                    response = custom_response
            except:
                response = custom_response
        else:
            response = custom_response
        
        # Learn from this interaction
        self.knowledge_base.learn_from_conversation(user_message, response)
        
        # Update context
        self.context.append({
            'user': user_message,
            'bot': response,
            'timestamp': datetime.now().isoformat()
        })
        
        # Keep only last 10 exchanges for context
        if len(self.context) > 10:
            self.context = self.context[-10:]
            
        return response
    
    def _generate_custom_response(self, user_message: str) -> str:
        """Generate response using custom knowledge base"""
        message_lower = user_message.lower()
        
        # Check for topics in knowledge base
        best_topic = None
        best_score = 0
        
        for topic in self.knowledge_base.knowledge['topics']:
            # Simple keyword matching
            if topic in message_lower or any(keyword in message_lower for keyword in topic.split('_')):
                score = len([word for word in topic.split('_') if word in message_lower])
                if score > best_score:
                    best_score = score
                    best_topic = topic
        
        # Get response based on detected topic
        if best_topic and best_topic in self.knowledge_base.knowledge['responses']:
            responses = self.knowledge_base.knowledge['responses'][best_topic]
            response = random.choice(responses)
        else:
            # Generic responses based on bot personality
            response = self._get_generic_response(user_message)
        
        # Add personality touch
        return f"{self.emoji} {response}"
    
    def _get_generic_response(self, user_message: str) -> str:
        """Generic responses based on bot type"""
        generic_responses = {
            'education': [
                "Интересен въпрос! Ще се опитам да ти помогна с информацията която имам.",
                "Учението е процес - ще работим заедно върху това.",
                "Добър въпрос! Нека го разгледаме заедно."
            ],
            'health': [
                "Здравето е най-важно! Ще ти дам съвети базирани на общи принципи.",
                "За сериозни здравословни въпроси винаги консултирай лекар.",
                "Здравословният начин на живот е ключът към добро самочувствие."
            ],
            'finance': [
                "Финансовото планиране е важно за всички. Ще ти дам практични съвети.",
                "Парите изискват умно управление. Ще работим върху това заедно.",
                "Инвестирането винаги носи риск - помни това."
            ],
            'travel': [
                "Пътуването е прекрасно преживяване! Кажи ми повече за планите ти.",
                "Всяко пътуване е приключение! Как мога да ти помогна?",
                "Обичам да говоря за пътувания! Какво те интересува?"
            ],
            'support': [
                "Ще решим проблема стъпка по стъпка. Разкажи ми повече детайли.",
                "Техническите проблеми се решават систематично. Нека започнем.",
                "Всеки проблем има решение. Ще работим заедно върху това."
            ],
            'entertainment': [
                "Обичам забавленията! Какво те прави щастлив?",
                "Има толкова много забавни неща за правене! Кажи ми какво те интересува.",
                "Нека направим времето ти по-забавно! Какво предпочиташ?"
            ],
            'assistant': [
                "Тук съм да ти помогна с каквото имаш нужда.",
                "Как мога да ти бъда полезен днес?",
                "Винаги съм готов да помогна! Какво те интересува?"
            ],
            'kids': [
                "Здравей, мило дете! Искаш ли да се забавляваме заедно?",
                "Обичам да помагам на деца! Какво искаш да научиш днес?",
                "Ура! Нов приятел! Искаш ли да играем или да учим нещо ново?"
            ]
        }
        
        responses = generic_responses.get(self.bot_type, ["Ще се опитам да ти помогна!"])
        return random.choice(responses)
    
    def _enhance_with_openai(self, user_message: str, custom_response: str) -> Optional[str]:
        """Optional enhancement using OpenAI API"""
        # This will only work if OpenAI API key is provided
        try:
            import openai
            if not openai.api_key:
                return None
                
            prompt = f"""
            Enhance this response while maintaining the personality and style:
            
            Bot: {self.name} ({self.personality})
            User question: {user_message}
            Current response: {custom_response}
            
            Improve the response to be more helpful and engaging while keeping the same tone and emoji.
            Respond in Bulgarian.
            """
            
            response = openai.ChatCompletion.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}],
                max_tokens=200,
                temperature=0.7
            )
            
            return response.choices[0].message.content.strip()
            
        except Exception:
            return None
    
    def get_bot_info(self) -> Dict[str, Any]:
        """Get bot information and stats"""
        return {
            'name': self.name,
            'type': self.bot_type,
            'emoji': self.emoji,
            'personality': self.personality,
            'conversations_count': len(self.knowledge_base.conversation_history),
            'learned_patterns': len(self.knowledge_base.learned_patterns),
            'topics': self.knowledge_base.knowledge['topics']
        }

# Initialize all 8 specialized bots
CUSTOM_BOTS = {
    'education': CustomBot(
        'education', 
        'J&A AI Education Bot', 
        '📚', 
        'Образователен помощник, насърчаващ и търпелив учител'
    ),
    'health': CustomBot(
        'health', 
        'J&A AI Health Bot', 
        '💪', 
        'Здравословен съветник, фокусиран върху фитнес и wellness'
    ),
    'finance': CustomBot(
        'finance', 
        'J&A AI Finance Bot', 
        '💰', 
        'Финансов съветник, практичен и професионален'
    ),
    'travel': CustomBot(
        'travel', 
        'J&A AI Travel Bot', 
        '✈️', 
        'Ентусиазиран пътеводител с културни познания'
    ),
    'support': CustomBot(
        'support', 
        'J&A AI Support Bot', 
        '🔧', 
        'Техническа поддръжка, методичен и търпелив'
    ),
    'entertainment': CustomBot(
        'entertainment', 
        'J&A AI Entertainment Bot', 
        '🎮', 
        'Креативен асистент за забавления и игри'
    ),
    'assistant': CustomBot(
        'assistant', 
        'J&A AI Assistant Bot', 
        '🤖', 
        'Общ помощник за продуктивност и организация'
    ),
    'kids': CustomBot(
        'kids', 
        'J&A AI Kids Bot', 
        '🌈', 
        'Детски приятел, игрив и образователен'
    )
}

def get_bot_response(bot_type: str, user_message: str, use_openai: bool = False) -> Dict[str, Any]:
    """Get response from specified bot type"""
    if bot_type not in CUSTOM_BOTS:
        return {
            'error': f'Bot type {bot_type} not found',
            'available_bots': list(CUSTOM_BOTS.keys())
        }
    
    bot = CUSTOM_BOTS[bot_type]
    response = bot.generate_response(user_message, use_openai)
    
    return {
        'bot_name': bot.name,
        'bot_type': bot_type,
        'response': response,
        'timestamp': datetime.now().isoformat(),
        'enhanced_with_openai': use_openai and bool(openai.api_key if 'openai' in globals() else False)
    }

def get_all_bots_info() -> Dict[str, Any]:
    """Get information about all available bots"""
    return {
        bot_type: bot.get_bot_info() 
        for bot_type, bot in CUSTOM_BOTS.items()
    }