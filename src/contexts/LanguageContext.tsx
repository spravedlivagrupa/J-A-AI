import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type Language = 'en' | 'bg';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const translations = {
  en: {
    // Navigation
    'nav.home': 'Home',
    'nav.chat': 'Chat',
    'nav.profile': 'Profile',
    'nav.login': 'Login',
    'nav.register': 'Register',
    'nav.logout': 'Logout',
    
    // Landing Page
    'landing.title': 'J&A AI',
    'landing.subtitle': 'AI Chat Bots',
    'landing.description': 'Modern AI chat interface with minimalist design, specialized bots and simplified navigation. Focused on direct and intuitive communication with intelligent AI assistants.',
    'landing.loginBtn': 'Login',
    'landing.registerBtn': 'Sign Up',
    'landing.features.title': 'Features',
    'landing.features.chat': 'Multi-model AI Chat',
    'landing.features.bots': '8 Specialized Bots',
    'landing.features.interface': 'Clean Interface',
    'landing.features.mobile': 'Mobile Optimized',
    
    // Authentication
    'auth.username': 'Username',
    'auth.password': 'Password',
    'auth.email': 'Email',
    'auth.login': 'Login',
    'auth.register': 'Register',
    'auth.forgotPassword': 'Forgot Password?',
    'auth.resetPassword': 'Reset Password',
    'auth.newPassword': 'New Password',
    'auth.confirmPassword': 'Confirm Password',
    'auth.backToLogin': 'Back to Login',
    'auth.createAccount': 'Create Account',
    'auth.haveAccount': 'Already have an account?',
    'auth.noAccount': "Don't have an account?",
    'auth.verifyEmail': 'Verify your email',
    'auth.checkEmail': 'Check your email for verification link',
    'auth.usernamePlaceholder': 'Enter your username',
    'auth.passwordPlaceholder': 'Enter your password',
    'auth.emailPlaceholder': 'Enter your email',
    'auth.loggingIn': 'Logging in...',
    'auth.registering': 'Creating account...',
    
    // Profile
    'profile.title': 'Profile',
    'profile.personalInfo': 'Personal Information',
    'profile.changePassword': 'Change Password',
    'profile.loginConnection': 'Login Connection',
    'profile.plans': 'Plans',
    'profile.billingData': 'Billing Data',
    'profile.invoices': 'Invoices',
    'profile.dangerZone': 'Danger Zone',
    'profile.support': 'Support',
    'profile.displayName': 'Display Name',
    'profile.email': 'Email',
    'profile.save': 'Save',
    'profile.currentPassword': 'Current Password',
    'profile.newPassword': 'New Password',
    'profile.confirmNewPassword': 'Confirm New Password',
    'profile.updatePassword': 'Update Password',
    'profile.deleteAccount': 'Delete Account',
    'profile.deleteWarning': 'This action is irreversible and will delete all your data, including chat history, settings and subscription.',
    
    // Plans
    'plans.free': 'Free Plan',
    'plans.freeDesc': 'Basic features for beginners',
    'plans.freeFeatures': '• 10 messages per day\n• Basic AI models\n• Basic support',
    'plans.pro': 'Pro Plan',
    'plans.proDesc': 'Advanced features for professionals',
    'plans.proFeatures': '• Unlimited messages\n• All AI models\n• Priority support\n• Personalized features',
    'plans.currentPlan': 'Current Plan',
    'plans.upgrade': 'Upgrade for $9.99/month',
    
    // Billing
    'billing.title': 'Billing Data',
    'billing.subtitle': 'Manage your payment data with Stripe',
    'billing.amount': 'Payment Amount',
    'billing.paymentData': 'Payment Data',
    'billing.processing': 'Processing...',
    'billing.pay': 'Pay',
    'billing.loading': 'Loading payment...',
    'billing.security': 'Security Information',
    'billing.securityDesc': 'All payments are processed securely through Stripe. Your card data is not stored on our servers.',
    'billing.paymentSuccess': 'Payment successful!',
    'billing.paymentError': 'Payment error',
    'billing.thankYou': 'Thank you for your purchase!',
    
    // Chat
    'chat.newChat': 'New Chat',
    'chat.typeMessage': 'Type your message...',
    'chat.send': 'Send',
    'chat.backToChat': 'Back to Chat',
    'chat.selectBot': 'Select AI Bot',
    'chat.typing': 'Typing...',
    'chat.history': 'Chat History',
    'chat.session': 'Session',
    'chat.noHistory': 'No chat history yet',
    
    // Common
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.success': 'Success',
    'common.cancel': 'Cancel',
    'common.confirm': 'Confirm',
    'common.close': 'Close',
    'common.next': 'Next',
    'common.previous': 'Previous',
    'common.delete': 'Delete',
    'common.edit': 'Edit',
    'common.update': 'Update',
    'common.create': 'Create',
    'common.language': 'Language',
    
    // App Download
    'download.title': 'Download Our App',
    'download.ios': 'iOS App',
    'download.android': 'Android App',
    'download.scanQr': 'Scan QR code with your phone',
    
    // Developer Tools
    'devtools.title': 'Developer Tools',
    'devtools.api': 'API Integration',
    'devtools.automation': 'Automation',
    'devtools.personalization': 'Bot Personalization',
    'devtools.design': 'Design System',
    'devtools.apiDesc': 'Integrate our AI models into your applications',
    'devtools.automationDesc': 'Automate workflows with AI assistance',
    'devtools.personalizationDesc': 'Customize bot behavior for your needs',
    'devtools.designDesc': 'Access our design system and components',
  },
  bg: {
    // Navigation
    'nav.home': 'Начало',
    'nav.chat': 'Чат',
    'nav.profile': 'Профил',
    'nav.login': 'Вход',
    'nav.register': 'Регистрация',
    'nav.logout': 'Изход',
    
    // Landing Page
    'landing.title': 'J&A AI',
    'landing.subtitle': 'AI Чат Интерфейс',
    'landing.description': 'Модерен AI чат интерфейс с минималистичен дизайн, специализирани ботове и опростена навигация. Фокусиран върху директна и интуитивна комуникация с интелигентни AI асистенти.',
    'landing.loginBtn': 'Вход',
    'landing.registerBtn': 'Регистрация',
    'landing.features.title': 'Функции',
    'landing.features.chat': 'Мулти-модел AI Чат',
    'landing.features.bots': '8 Специализирани Бота',
    'landing.features.interface': 'Чист Интерфейс',
    'landing.features.mobile': 'Мобилно Оптимизиран',
    
    // Authentication
    'auth.username': 'Потребителско име',
    'auth.password': 'Парола',
    'auth.email': 'Имейл',
    'auth.login': 'Вход',
    'auth.register': 'Регистрация',
    'auth.forgotPassword': 'Забравена парола?',
    'auth.resetPassword': 'Възстановяване на парола',
    'auth.newPassword': 'Нова парола',
    'auth.confirmPassword': 'Потвърдете паролата',
    'auth.backToLogin': 'Обратно към входа',
    'auth.createAccount': 'Създаване на акаунт',
    'auth.haveAccount': 'Вече имате акаунт?',
    'auth.noAccount': 'Нямате акаунт?',
    'auth.verifyEmail': 'Верифицирайте имейла си',
    'auth.checkEmail': 'Проверете имейла си за верификационна връзка',
    'auth.usernamePlaceholder': 'Въведете потребителското си име',
    'auth.passwordPlaceholder': 'Въведете паролата си',
    'auth.emailPlaceholder': 'Въведете имейла си',
    'auth.loggingIn': 'Влизане...',
    'auth.registering': 'Създаване на акаунт...',
    
    // Profile
    'profile.title': 'Профил',
    'profile.personalInfo': 'Лична информация',
    'profile.changePassword': 'Промяна на паролата',
    'profile.loginConnection': 'Вход Връзка',
    'profile.plans': 'Планове',
    'profile.billingData': 'Данни за фактуриране',
    'profile.invoices': 'Фактури',
    'profile.dangerZone': 'Опасна зона',
    'profile.support': 'Поддръжка',
    'profile.displayName': 'Показвано име',
    'profile.email': 'Имейл',
    'profile.save': 'Запазване',
    'profile.currentPassword': 'Текуща парола',
    'profile.newPassword': 'Нова парола',
    'profile.confirmNewPassword': 'Потвърдете новата парола',
    'profile.updatePassword': 'Актуализиране на паролата',
    'profile.deleteAccount': 'Изтриване на акаунт',
    'profile.deleteWarning': 'Това действие е необратимо и ще изтрие всички ваши данни, включително чат история, настройки и абонамент.',
    
    // Plans
    'plans.free': 'Безплатен план',
    'plans.freeDesc': 'Основни функции за начинаещи',
    'plans.freeFeatures': '• 10 съобщения на ден\n• Основни AI модели\n• Базова поддръжка',
    'plans.pro': 'Pro план',
    'plans.proDesc': 'Разширени функции за професионалисти',
    'plans.proFeatures': '• Неограничени съобщения\n• Всички AI модели\n• Приоритетна поддръжка\n• Персонализирани функции',
    'plans.currentPlan': 'Текущ план',
    'plans.upgrade': 'Надградете за $9.99/месец',
    
    // Billing
    'billing.title': 'Данни за фактуриране',
    'billing.subtitle': 'Управлявайте вашите данни за плащане с Stripe',
    'billing.amount': 'Сума за плащане',
    'billing.paymentData': 'Данни за плащане',
    'billing.processing': 'Обработва се...',
    'billing.pay': 'Плати',
    'billing.loading': 'Зареждане на плащането...',
    'billing.security': 'Информация за сигурността',
    'billing.securityDesc': 'Всички плащания се обработват сигурно чрез Stripe. Данните на вашата карта не се съхраняват на нашите сървъри.',
    'billing.paymentSuccess': 'Плащането е успешно!',
    'billing.paymentError': 'Грешка при плащането',
    'billing.thankYou': 'Благодарим ви за покупката!',
    
    // Chat
    'chat.newChat': 'Нов чат',
    'chat.typeMessage': 'Напишете съобщението си...',
    'chat.send': 'Изпрати',
    'chat.backToChat': 'Обратно в чата',
    'chat.selectBot': 'Изберете AI бот',
    'chat.typing': 'Пише...',
    'chat.history': 'История на чата',
    'chat.session': 'Сесия',
    'chat.noHistory': 'Все още няма история на чата',
    
    // Common
    'common.loading': 'Зарежда...',
    'common.error': 'Грешка',
    'common.success': 'Успех',
    'common.cancel': 'Отказ',
    'common.confirm': 'Потвърждение',
    'common.close': 'Затваряне',
    'common.next': 'Напред',
    'common.previous': 'Назад',
    'common.delete': 'Изтриване',
    'common.edit': 'Редактиране',
    'common.update': 'Актуализиране',
    'common.create': 'Създаване',
    'common.language': 'Език',
    
    // App Download
    'download.title': 'Изтегли нашето приложение',
    'download.ios': 'iOS приложение',
    'download.android': 'Android приложение',
    'download.scanQr': 'Сканирайте QR кода с телефона си',
    
    // Developer Tools
    'devtools.title': 'Инструменти за разработчици',
    'devtools.api': 'API интеграция',
    'devtools.automation': 'Автоматизация',
    'devtools.personalization': 'Персонализация на бота',
    'devtools.design': 'Дизайн система',
    'devtools.apiDesc': 'Интегрирайте нашите AI модели във вашите приложения',
    'devtools.automationDesc': 'Автоматизирайте работни процеси с AI помощ',
    'devtools.personalizationDesc': 'Персонализирайте поведението на бота за вашите нужди',
    'devtools.designDesc': 'Достъп до нашата дизайн система и компоненти',
  }
};

interface LanguageProviderProps {
  children: ReactNode;
}

export function LanguageProvider({ children }: LanguageProviderProps) {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('language');
    return (saved as Language) || 'en';
  });

  useEffect(() => {
    localStorage.setItem('language', language);
    document.documentElement.lang = language;
  }, [language]);

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}