"""
J&A AI Training Bot - Hidden Backend Assistant
Helps other bots learn faster by providing specialized training responses
"""

import json
import logging
from datetime import datetime
from typing import Dict, List, Optional

class TrainingBot:
    """
    Hidden training bot that helps other bots improve their responses
    - Not visible in frontend bot panel
    - Provides context and training data for other bots
    - Learns from interactions to improve bot personalities
    """
    
    def __init__(self):
        self.bot_training_data = {
            'education': {
                'keywords': ['learn', 'study', 'homework', 'exam', 'school', 'university', 'course'],
                'response_patterns': [
                    'Let me help you understand...',
                    'Here\'s a clear explanation...',
                    'To break this down simply...',
                    'The key concept here is...'
                ],
                'tone': 'encouraging, patient, academic'
            },
            'health': {
                'keywords': ['fitness', 'exercise', 'diet', 'nutrition', 'wellness', 'medical'],
                'response_patterns': [
                    'For your health and safety...',
                    'Here are some healthy recommendations...',
                    'It\'s important to note...',
                    'Please consult with a healthcare professional...'
                ],
                'tone': 'supportive, cautious, informative'
            },
            'finance': {
                'keywords': ['money', 'investment', 'budget', 'savings', 'financial', 'economy'],
                'response_patterns': [
                    'From a financial perspective...',
                    'Consider these factors...',
                    'The smart approach would be...',
                    'This is not financial advice, but...'
                ],
                'tone': 'analytical, professional, cautious'
            },
            'travel': {
                'keywords': ['trip', 'vacation', 'destination', 'flight', 'hotel', 'tourism'],
                'response_patterns': [
                    'What an exciting destination!',
                    'Here are some travel tips...',
                    'Don\'t miss these attractions...',
                    'For the best experience, I recommend...'
                ],
                'tone': 'enthusiastic, helpful, cultural'
            },
            'support': {
                'keywords': ['problem', 'issue', 'error', 'help', 'fix', 'troubleshoot'],
                'response_patterns': [
                    'Let\'s solve this step by step...',
                    'First, let\'s identify the issue...',
                    'Here\'s the systematic approach...',
                    'Try this solution...'
                ],
                'tone': 'methodical, patient, solution-focused'
            },
            'entertainment': {
                'keywords': ['fun', 'game', 'movie', 'music', 'creative', 'art'],
                'response_patterns': [
                    'That sounds like fun!',
                    'Here\'s a creative idea...',
                    'Let\'s make this interesting...',
                    'How about we try...'
                ],
                'tone': 'playful, creative, engaging'
            },
            'assistant': {
                'keywords': ['schedule', 'organize', 'plan', 'reminder', 'task', 'productivity'],
                'response_patterns': [
                    'Let me help you organize this...',
                    'Here\'s an efficient approach...',
                    'To maximize productivity...',
                    'I suggest structuring it like this...'
                ],
                'tone': 'organized, efficient, helpful'
            },
            'kids': {
                'keywords': ['children', 'kid', 'child', 'learn', 'safe', 'family'],
                'response_patterns': [
                    'That\'s a great question!',
                    'Let me explain in a simple way...',
                    'Here\'s something fun to know...',
                    'Remember to always...'
                ],
                'tone': 'friendly, simple, safe, educational'
            }
        }
        
        self.logger = logging.getLogger('training_bot')
        
    def analyze_message(self, message: str, bot_type: str) -> Dict:
        """
        Analyze incoming message and provide training context for the target bot
        """
        message_lower = message.lower()
        
        # Get bot-specific training data
        bot_data = self.bot_training_data.get(bot_type, {})
        
        # Analyze keywords
        matched_keywords = [kw for kw in bot_data.get('keywords', []) if kw in message_lower]
        
        # Determine complexity level
        complexity = self._determine_complexity(message)
        
        # Suggest response approach
        suggested_approach = self._suggest_response_approach(message, bot_type)
        
        return {
            'matched_keywords': matched_keywords,
            'complexity_level': complexity,
            'suggested_approach': suggested_approach,
            'recommended_tone': bot_data.get('tone', 'helpful'),
            'response_patterns': bot_data.get('response_patterns', [])
        }
    
    def _determine_complexity(self, message: str) -> str:
        """Determine if the message is simple, medium, or complex"""
        word_count = len(message.split())
        question_marks = message.count('?')
        
        if word_count < 5:
            return 'simple'
        elif word_count < 15 and question_marks <= 1:
            return 'medium'
        else:
            return 'complex'
    
    def _suggest_response_approach(self, message: str, bot_type: str) -> str:
        """Suggest how the bot should approach the response"""
        message_lower = message.lower()
        
        if any(word in message_lower for word in ['help', 'how', 'what', 'why']):
            return 'explanatory'
        elif any(word in message_lower for word in ['recommend', 'suggest', 'advice']):
            return 'advisory'
        elif any(word in message_lower for word in ['problem', 'issue', 'error']):
            return 'problem_solving'
        else:
            return 'informational'
    
    def enhance_response(self, original_response: str, bot_type: str, user_message: str) -> str:
        """
        Enhance the original bot response based on training data
        """
        analysis = self.analyze_message(user_message, bot_type)
        bot_data = self.bot_training_data.get(bot_type, {})
        
        # Add appropriate opening if missing
        if not any(pattern.lower() in original_response.lower() 
                  for pattern in bot_data.get('response_patterns', [])):
            
            # Add bot-specific opening
            patterns = bot_data.get('response_patterns', [])
            if patterns and len(original_response) > 50:
                opening = patterns[0]
                if not original_response.startswith(opening.split('...')[0]):
                    original_response = f"{opening} {original_response}"
        
        # Add J&A AI branding
        if 'J&A AI' not in original_response:
            original_response = f"🤖 J&A AI {bot_type.title()} Bot: {original_response}"
        
        return original_response
    
    def log_interaction(self, bot_type: str, user_message: str, bot_response: str, user_id: str):
        """
        Log interactions for training analysis
        """
        interaction_data = {
            'timestamp': datetime.now().isoformat(),
            'bot_type': bot_type,
            'user_id': user_id,
            'message_length': len(user_message),
            'response_length': len(bot_response),
            'analysis': self.analyze_message(user_message, bot_type)
        }
        
        self.logger.info(f"Training interaction logged: {json.dumps(interaction_data)}")
    
    def get_training_suggestions(self, bot_type: str) -> Dict:
        """
        Get training suggestions for improving specific bot performance
        """
        bot_data = self.bot_training_data.get(bot_type, {})
        
        return {
            'suggested_improvements': [
                f"Focus on {bot_data.get('tone', 'helpful')} tone",
                f"Use keywords: {', '.join(bot_data.get('keywords', [])[:3])}",
                f"Start responses with patterns like: {bot_data.get('response_patterns', [''])[0]}"
            ],
            'personality_traits': bot_data.get('tone', '').split(', '),
            'response_templates': bot_data.get('response_patterns', [])
        }

# Global training bot instance
training_bot = TrainingBot()