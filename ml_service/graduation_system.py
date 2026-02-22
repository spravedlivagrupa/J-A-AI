"""
Graduation System - Система за придобиване на независимост от OpenAI
Следи когато ботовете са готови да работят без външна помощ
"""

import json
import os
from datetime import datetime
from typing import Dict, List, Any
import logging

logger = logging.getLogger('graduation_system')

class BotGraduationTracker:
    """Следи напредъка на всеки бот към пълна независимост"""
    
    def __init__(self):
        self.graduation_file = "graduation_progress.json"
        self.milestones = {
            25: "basic_learning",
            50: "good_progress", 
            75: "advanced_learning",
            90: "almost_independent",
            100: "fully_graduated"
        }
        self.load_progress()
    
    def load_progress(self):
        """Зарежда прогреса от файл"""
        try:
            if os.path.exists(self.graduation_file):
                with open(self.graduation_file, 'r', encoding='utf-8') as f:
                    self.progress_data = json.load(f)
            else:
                self.progress_data = {
                    'bots': {},
                    'graduation_dates': {},
                    'openai_usage_declining': {},
                    'started_learning': datetime.now().isoformat()
                }
        except Exception as e:
            logger.error(f"Could not load graduation progress: {e}")
            self.progress_data = {'bots': {}, 'graduation_dates': {}}
    
    def save_progress(self):
        """Запазва прогреса във файл"""
        try:
            with open(self.graduation_file, 'w', encoding='utf-8') as f:
                json.dump(self.progress_data, f, ensure_ascii=False, indent=2)
        except Exception as e:
            logger.error(f"Could not save graduation progress: {e}")
    
    def update_bot_progress(self, bot_type: str, specialization_level: int):
        """Обновява прогреса на бот"""
        old_level = self.progress_data['bots'].get(bot_type, 0)
        self.progress_data['bots'][bot_type] = specialization_level
        
        # Проверява за нови milestone-ове
        for milestone_level, milestone_name in self.milestones.items():
            if old_level < milestone_level <= specialization_level:
                self._celebrate_milestone(bot_type, milestone_level, milestone_name)
        
        # Записва датата на дипломиране
        if specialization_level >= 100 and old_level < 100:
            self.progress_data['graduation_dates'][bot_type] = datetime.now().isoformat()
            logger.info(f"🎓 GRADUATION: {bot_type} bot achieved full independence!")
        
        self.save_progress()
    
    def _celebrate_milestone(self, bot_type: str, level: int, milestone_name: str):
        """Празнува milestone за бота"""
        celebrations = {
            25: f"🌱 {bot_type} bot started learning basics!",
            50: f"📚 {bot_type} bot is making good progress!",
            75: f"🚀 {bot_type} bot is becoming advanced!",
            90: f"⭐ {bot_type} bot is almost independent!",
            100: f"🎓 {bot_type} bot has fully graduated from OpenAI!"
        }
        
        if level in celebrations:
            logger.info(celebrations[level])
    
    def is_ready_for_openai_removal(self) -> bool:
        """Проверява дали всички ботове са готови за премахване на OpenAI"""
        required_bots = ['education', 'health', 'finance', 'travel', 'support', 'entertainment', 'assistant', 'kids']
        return all(self.progress_data['bots'].get(bot_type, 0) >= 100 for bot_type in required_bots)
    
    def get_graduation_ceremony_report(self) -> Dict[str, Any]:
        """Генерира доклад за церемонията по дипломиране"""
        graduated_bots = []
        learning_bots = []
        
        for bot_type in ['education', 'health', 'finance', 'travel', 'support', 'entertainment', 'assistant', 'kids']:
            level = self.progress_data['bots'].get(bot_type, 0)
            graduation_date = self.progress_data['graduation_dates'].get(bot_type)
            
            bot_info = {
                'bot_type': bot_type,
                'specialization_level': level,
                'graduation_date': graduation_date,
                'status': 'graduated' if level >= 100 else 'learning'
            }
            
            if level >= 100:
                graduated_bots.append(bot_info)
            else:
                learning_bots.append(bot_info)
        
        can_remove_openai = len(graduated_bots) == 8
        
        return {
            'graduation_ceremony': {
                'graduated_bots': graduated_bots,
                'learning_bots': learning_bots,
                'graduation_rate': f"{len(graduated_bots)}/8",
                'can_remove_openai': can_remove_openai,
                'ceremony_message': self._get_ceremony_message(len(graduated_bots))
            },
            'next_steps': self._get_next_steps(can_remove_openai),
            'learning_started': self.progress_data.get('started_learning'),
            'first_graduation': min(self.progress_data['graduation_dates'].values()) if self.progress_data['graduation_dates'] else None
        }
    
    def _get_ceremony_message(self, graduated_count: int) -> str:
        """Съобщение за церемонията"""
        if graduated_count == 8:
            return "🎉 ЦЕРЕМОНИЯ ПО ДИПЛОМИРАНЕ! Всички 8 бота са готови за самостоятелна работа!"
        elif graduated_count >= 6:
            return f"🎓 {graduated_count} бота са дипломирани! Скоро всички ще бъдат готови!"
        elif graduated_count >= 4:
            return f"📚 {graduated_count} бота са дипломирани! Половината от пътя е изминат!"
        elif graduated_count >= 1:
            return f"🌟 {graduated_count} бот{'а' if graduated_count > 1 else ''} {'са' if graduated_count > 1 else 'е'} дипломиран{'и' if graduated_count > 1 else ''}! Началото е положено!"
        else:
            return "🤖 Ботовете започват обучението си. Скоро ще видиш първите дипломирани!"
    
    def _get_next_steps(self, can_remove_openai: bool) -> List[str]:
        """Следващи стъпки"""
        if can_remove_openai:
            return [
                "🎯 Премахни OPENAI_API_KEY от .env файла",
                "💰 Спри плащанията към OpenAI",
                "🚀 Ботовете ще работят 100% самостоятелно",
                "🎉 Празнувай пълната независимост!"
            ]
        else:
            graduated = len([bot for bot, level in self.progress_data['bots'].items() if level >= 100])
            remaining = 8 - graduated
            return [
                f"📚 Продължи да използваш ботовете - още {remaining} се обучават",
                "⏱️ Всеки разговор ги прави по-умни",
                "📈 Проверявай прогреса редовно",
                f"🎯 Цел: {remaining} ботa до пълна независимост"
            ]
    
    def create_independence_declaration(self) -> str:
        """Създава декларация за независимост"""
        if not self.is_ready_for_openai_removal():
            return "Ботовете все още се обучават..."
        
        return f"""
🎓 ДЕКЛАРАЦИЯ ЗА НЕЗАВИСИМОСТ НА J&A AI БОТОВЕТЕ

Ние, 8-те J&A AI бота, декларираме нашата пълна независимост от OpenAI!

📚 Education Bot - Специализиран в образование
💪 Health Bot - Експерт по здраве  
💰 Finance Bot - Финансов съветник
✈️ Travel Bot - Пътешественик
🔧 Support Bot - Техническа подкрепа
🎮 Entertainment Bot - Забавления
🤖 Assistant Bot - Универсален помощник
🌈 Kids Bot - Детски приятел

🎉 ВСИЧКИ СМЕ ГОТОВИ ЗА САМОСТОЯТЕЛНА РАБОТА!

Дата на дипломиране: {datetime.now().strftime('%d.%m.%Y')}
OpenAI може да бъде премахнат безопасно.

С благодарност към учителя OpenAI,
J&A AI Bot Family 🤖❤️
        """

# Глобален tracker
graduation_tracker = BotGraduationTracker()