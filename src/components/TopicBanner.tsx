import React from 'react';
import { Topic } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface TopicBannerProps {
  topic: Topic;
  className?: string;
}

const TopicBanner: React.FC<TopicBannerProps> = ({ topic, className = '' }) => {
  const { t } = useLanguage();
  
  const getBannerContent = () => {
    switch (topic) {
      case 'Chromebook':
        return {
          title: t('Chromebook Knowledge'),
          subtitle: t('Master the simplicity and security of Chrome OS'),
          description: t('Test your expertise on Chromebook features, benefits, and unique selling points'),
          backgroundImage: 'https://images.pexels.com/photos/4050315/pexels-photo-4050315.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
          gradient: 'from-blue-600 via-blue-500 to-indigo-600',
          accentColor: 'text-blue-100',
          icon: '💻'
        };
      case 'Made by Google':
        return {
          title: t('Made by Google'),
          subtitle: t('Explore the Google hardware ecosystem'),
          description: t('Discover Pixel phones, watches, tablets, and smart home devices'),
          backgroundImage: 'https://images.pexels.com/photos/4050302/pexels-photo-4050302.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
          gradient: 'from-red-500 via-pink-500 to-purple-600',
          accentColor: 'text-red-100',
          icon: '📱'
        };
      case 'Android':
        return {
          title: t('Android Expertise'),
          subtitle: t("The world's most popular mobile platform"),
          description: t('Learn about Android features, customization, and ecosystem benefits'),
          backgroundImage: 'https://images.pexels.com/photos/4050421/pexels-photo-4050421.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
          gradient: 'from-green-500 via-emerald-500 to-teal-600',
          accentColor: 'text-green-100',
          icon: '🤖'
        };
      default:
        return {
          title: t('Product Knowledge'),
          subtitle: t('Enhance your retail expertise'),
          description: t("Test your knowledge across Google's product portfolio"),
          backgroundImage: 'https://images.pexels.com/photos/4050315/pexels-photo-4050315.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
          gradient: 'from-gray-600 via-gray-500 to-slate-600',
          accentColor: 'text-gray-100',
          icon: '📚'
        };
    }
  };

  const content = getBannerContent();

  return (
    <div className={`relative overflow-hidden rounded-2xl shadow-2xl ${className}`}>
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${content.backgroundImage})` }}
      />
      
      {/* Gradient Overlay */}
      <div className={`absolute inset-0 bg-gradient-to-r ${content.gradient} opacity-90`} />
      
      {/* Decorative Elements */}
      <div className="absolute top-4 right-4 text-6xl opacity-20">
        {content.icon}
      </div>
      <div className="absolute bottom-4 left-4 text-8xl opacity-10">
        {content.icon}
      </div>
      
      {/* Content */}
      <div className="relative z-10 p-8 md:p-12">
        <div className="max-w-2xl">
          {/* Topic Badge */}
          <div className="inline-flex items-center space-x-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 mb-6">
            <span className="text-2xl">{content.icon}</span>
            <span className="text-white font-medium">{topic}</span>
          </div>
          
          {/* Main Content */}
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">
            {content.title}
          </h1>
          <p className={`text-xl md:text-2xl ${content.accentColor} mb-4 font-medium`}>
            {content.subtitle}
          </p>
          <p className="text-white/90 text-lg leading-relaxed max-w-xl">
            {content.description}
          </p>
          
          {/* Decorative Line */}
          <div className="mt-8 w-24 h-1 bg-white/40 rounded-full" />
        </div>
      </div>
      
      {/* Bottom Fade */}
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/20 to-transparent" />
    </div>
  );
};

export default TopicBanner;