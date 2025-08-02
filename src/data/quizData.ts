import { QuizQuestion } from '../types';

export const placeholderQuestions: QuizQuestion[] = [
  {
    "topic": "Chromebook",
    "question_text": "What is a core security advantage of Chrome OS compared to traditional operating systems?",
    "question_type": "single_select",
    "options": [
      {"label": "a", "text": "It requires manual security scans daily.", "is_correct": false},
      {"label": "b", "text": "It automatically updates in the background and uses verified boot.", "is_correct": true},
      {"label": "c", "text": "It allows installation of any third-party antivirus software.", "is_correct": false},
      {"label": "d", "text": "It encrypts all files only if a VPN is active.", "is_correct": false}
    ],
    "correct_answers_labels": ["b"]
  },
  {
    "topic": "Chromebook",
    "question_text": "Which of these are key benefits of a Chromebook's cloud-centric design?",
    "question_type": "multi_select",
    "options": [
      {"label": "a", "text": "Less reliance on local storage.", "is_correct": true},
      {"label": "b", "text": "Easier sharing and collaboration on documents.", "is_correct": true},
      {"label": "c", "text": "Guaranteed offline functionality for all applications.", "is_correct": false},
      {"label": "d", "text": "Automatic backups of user data.", "is_correct": true}
    ],
    "correct_answers_labels": ["a", "b", "d"]
  },
  {
    "topic": "Chromebook",
    "question_text": "What does 'Chromebook Plus' signify regarding a device's specifications?",
    "question_type": "single_select",
    "options": [
      {"label": "a", "text": "It exclusively runs Android apps.", "is_correct": false},
      {"label": "b", "text": "It has a larger screen size than regular Chromebooks.", "is_correct": false},
      {"label": "c", "text": "It meets specific higher-tier CPU, RAM, and storage requirements for enhanced performance.", "is_correct": true},
      {"label": "d", "text": "It comes pre-installed with Microsoft Windows.", "is_correct": false}
    ],
    "correct_answers_labels": ["c"]
  },
  {
    "topic": "Chromebook",
    "question_text": "Which of these OEM partners commonly manufacture Chromebook laptops?",
    "question_type": "multi_select",
    "options": [
      {"label": "a", "text": "Acer", "is_correct": true},
      {"label": "b", "text": "Apple", "is_correct": false},
      {"label": "c", "text": "Lenovo", "is_correct": true},
      {"label": "d", "text": "Dell", "is_correct": true}
    ],
    "correct_answers_labels": ["a", "c", "d"]
  },
  {
    "topic": "Chromebook",
    "question_text": "A customer is concerned about battery life. What's a typical USP of Chromebooks in this regard?",
    "question_type": "single_select",
    "options": [
      {"label": "a", "text": "They generally offer comparable battery life to high-end gaming laptops.", "is_correct": false},
      {"label": "b", "text": "Their efficient Chrome OS allows for extended battery life.", "is_correct": true},
      {"label": "c", "text": "Battery life is not a focus, as they are primarily plug-in devices.", "is_correct": false},
      {"label": "d", "text": "They use interchangeable battery packs for quick swaps.", "is_correct": false}
    ],
    "correct_answers_labels": ["b"]
  },
  {
    "topic": "Chromebook",
    "question_text": "What kind of applications can be run on a Chromebook?",
    "question_type": "multi_select",
    "options": [
      {"label": "a", "text": "Web-based applications via the Chrome browser.", "is_correct": true},
      {"label": "b", "text": "Android apps from the Google Play Store.", "is_correct": true},
      {"label": "c", "text": "Linux applications (on supported models).", "is_correct": true},
      {"label": "d", "text": "Full macOS desktop applications.", "is_correct": false}
    ],
    "correct_answers_labels": ["a", "b", "c"]
  },
  {
    "topic": "Chromebook",
    "question_text": "Which Google AI feature can enhance a user's experience on a Chromebook, particularly Chromebook Plus?",
    "question_type": "single_select",
    "options": [
      {"label": "a", "text": "Direct access to Google Earth's full VR suite.", "is_correct": false},
      {"label": "b", "text": "Gemini integration for enhanced productivity and creative assistance.", "is_correct": true},
      {"label": "c", "text": "Offline-only speech-to-text translation.", "is_correct": false},
      {"label": "d", "text": "A dedicated button for launching Google Search Ads.", "is_correct": false}
    ],
    "correct_answers_labels": ["b"]
  },
  {
    "topic": "Chromebook",
    "question_text": "A customer needs a laptop primarily for web Browse, emails, and light productivity. Why is a Chromebook a good fit?",
    "question_type": "multi_select",
    "options": [
      {"label": "a", "text": "Its simplicity and ease of use.", "is_correct": true},
      {"label": "b", "text": "Its high cost makes it a premium choice.", "is_correct": false},
      {"label": "c", "text": "Fast boot times and quick access to cloud services.", "is_correct": true},
      {"label": "d", "text": "Excellent built-in compatibility with Google Workspace apps.", "is_correct": true}
    ],
    "correct_answers_labels": ["a", "c", "d"]
  },
  {
    "topic": "Chromebook",
    "question_text": "What type of storage is predominantly used by Chromebooks to ensure speed and security?",
    "question_type": "single_select",
    "options": [
      {"label": "a", "text": "Large-capacity HDDs (Hard Disk Drives).", "is_correct": false},
      {"label": "b", "text": "Primarily cloud storage with minimal local SSD storage.", "is_correct": true},
      {"label": "c", "text": "External USB drives for all user data.", "is_correct": false},
      {"label": "d", "text": "Optical disc drives for software installation.", "is_correct": false}
    ],
    "correct_answers_labels": ["b"]
  },
  {
    "topic": "Chromebook",
    "question_text": "Which of these statements accurately describe the user experience when setting up a new Chromebook?",
    "question_type": "multi_select",
    "options": [
      {"label": "a", "text": "It typically takes hours to install system updates and drivers.", "is_correct": false},
      {"label": "b", "text": "Users can log in with their Google account and sync their preferences and data instantly.", "is_correct": true},
      {"label": "c", "text": "The setup process is largely guided and straightforward.", "is_correct": true},
      {"label": "d", "text": "It requires manual installation of a web browser.", "is_correct": false}
    ],
    "correct_answers_labels": ["b", "c"]
  },
  {
    "topic": "Made by Google",
    "question_text": "What is a primary unique selling point of Google Pixel phones' cameras?",
    "question_type": "single_select",
    "options": [
      {"label": "a", "text": "They feature manual controls that replicate professional DSLR cameras.", "is_correct": false},
      {"label": "b", "text": "Their advanced computational photography and AI features enhance image quality.", "is_correct": true},
      {"label": "c", "text": "They include a built-in projector for sharing photos.", "is_correct": false},
      {"label": "d", "text": "They have the largest megapixel count on the market.", "is_correct": false}
    ],
    "correct_answers_labels": ["b"]
  },
  {
    "topic": "Made by Google",
    "question_text": "Which of these are features you'd find on the latest Google Pixel Watch models?",
    "question_type": "multi_select",
    "options": [
      {"label": "a", "text": "Deep integration with Fitbit for health tracking.", "is_correct": true},
      {"label": "b", "text": "A dedicated slot for a physical SIM card.", "is_correct": false},
      {"label": "c", "text": "Seamless connectivity with Pixel phones and Android devices.", "is_correct": true},
      {"label": "d", "text": "Google Assistant voice control.", "is_correct": true}
    ],
    "correct_answers_labels": ["a", "c", "d"]
  },
  {
    "topic": "Made by Google",
    "question_text": "What unique capability does the 'Magic Editor' feature on Pixel phones offer?",
    "question_type": "single_select",
    "options": [
      {"label": "a", "text": "It automatically composes background music for videos.", "is_correct": false},
      {"label": "b", "text": "It uses generative AI to move or resize subjects and change backgrounds in photos.", "is_correct": true},
      {"label": "c", "text": "It translates spoken language in real-time during a call.", "is_correct": false},
      {"label": "d", "text": "It projects photos onto any flat surface from the phone.", "is_correct": false}
    ],
    "correct_answers_labels": ["b"]
  },
  {
    "topic": "Made by Google",
    "question_text": "What are key benefits of Google Pixel Buds for an Android user?",
    "question_type": "multi_select",
    "options": [
      {"label": "a", "text": "Instant pairing with Android devices.", "is_correct": true},
      {"label": "b", "text": "Real-time translation capabilities.", "is_correct": true},
      {"label": "c", "text": "Active Noise Cancellation (on Pro models).", "is_correct": true},
      {"label": "d", "text": "They require proprietary Google chargers.", "is_correct": false}
    ],
    "correct_answers_labels": ["a", "b", "c"]
  },
  {
    "topic": "Made by Google",
    "question_text": "How do Google Nest smart home devices primarily stand out?",
    "question_type": "single_select",
    "options": [
      {"label": "a", "text": "They only work with Apple HomeKit.", "is_correct": false},
      {"label": "b", "text": "They offer deep integration with Google Assistant and other Google services.", "is_correct": true},
      {"label": "c", "text": "They require a subscription for basic functionality.", "is_correct": false},
      {"label": "d", "text": "They are designed to be entirely offline for privacy.", "is_correct": false}
    ],
    "correct_answers_labels": ["b"]
  },
  {
    "topic": "Made by Google",
    "question_text": "Which of these are examples of products 'Made by Google' (excluding Chromebooks)?",
    "question_type": "multi_select",
    "options": [
      {"label": "a", "text": "Pixel Tablet", "is_correct": true},
      {"label": "b", "text": "Google Nest Hub", "is_correct": true},
      {"label": "c", "text": "Google Chromecast", "is_correct": true},
      {"label": "d", "text": "Fitbit Inspire", "is_correct": false}
    ],
    "correct_answers_labels": ["a", "b", "c"]
  },
  {
    "topic": "Made by Google",
    "question_text": "What is a key benefit of the Tensor chips found in Google Pixel devices?",
    "question_type": "single_select",
    "options": [
      {"label": "a", "text": "They are exclusively designed for high-end gaming performance.", "is_correct": false},
      {"label": "b", "text": "They are custom-built to accelerate AI and machine learning tasks directly on the device.", "is_correct": true},
      {"label": "c", "text": "They allow for universal compatibility with all phone chargers.", "is_correct": false},
      {"label": "d", "text": "They enable the phone to operate without an internet connection.", "is_correct": false}
    ],
    "correct_answers_labels": ["b"]
  },
  {
    "topic": "Made by Google",
    "question_text": "Why might a customer choose a Google Pixel Tablet over other tablets?",
    "question_type": "multi_select",
    "options": [
      {"label": "a", "text": "Its unique Charging Speaker Dock transforms it into a smart display.", "is_correct": true},
      {"label": "b", "text": "It runs on a proprietary tablet-specific operating system.", "is_correct": false},
      {"label": "c", "text": "It offers a seamless experience with other Google devices and services.", "is_correct": true},
      {"label": "d", "text": "It features a detachable keyboard and stylus included as standard.", "is_correct": false}
    ],
    "correct_answers_labels": ["a", "c"]
  },
  {
    "topic": "Made by Google",
    "question_text": "What does the 'Find My Device' network offer for Google Pixel devices?",
    "question_type": "single_select",
    "options": [
      {"label": "a", "text": "It only works when the device is connected to Wi-Fi.", "is_correct": false},
      {"label": "b", "text": "It uses a crowdsourced network of Android devices to locate lost items even when offline.", "is_correct": true},
      {"label": "c", "text": "It allows remote control of other people's Pixel devices.", "is_correct": false},
      {"label": "d", "text": "It requires a monthly subscription fee to activate.", "is_correct": false}
    ],
    "correct_answers_labels": ["b"]
  },
  {
    "topic": "Made by Google",
    "question_text": "Which of these are distinguishing features of the latest Pixel phone designs?",
    "question_type": "multi_select",
    "options": [
      {"label": "a", "text": "The signature camera bar design.", "is_correct": true},
      {"label": "b", "text": "Often includes unique, vibrant color options.", "is_correct": true},
      {"label": "c", "text": "A removable back panel for battery replacement.", "is_correct": false},
      {"label": "d", "text": "Durable Gorilla Glass protection on the front and back.", "is_correct": true}
    ],
    "correct_answers_labels": ["a", "b", "d"]
  },
  {
    "topic": "Android",
    "question_text": "What is a major advantage of Android's open ecosystem?",
    "question_type": "single_select",
    "options": [
      {"label": "a", "text": "It restricts users to a single app store.", "is_correct": false},
      {"label": "b", "text": "It offers greater freedom for hardware manufacturers and app developers.", "is_correct": true},
      {"label": "c", "text": "It requires complex setup procedures for new users.", "is_correct": false},
      {"label": "d", "text": "It only supports Google-branded accessories.", "is_correct": false}
    ],
    "correct_answers_labels": ["b"]
  },
  {
    "topic": "Android",
    "question_text": "Which of these are examples of user customization options available on Android?",
    "question_type": "multi_select",
    "options": [
      {"label": "a", "text": "Changing default apps for various functions.", "is_correct": true},
      {"label": "b", "text": "Applying custom launchers and icon packs.", "is_correct": true},
      {"label": "c", "text": "Completely rewriting the device's kernel code.", "is_correct": false},
      {"label": "d", "text": "Extensive widget support on the home screen.", "is_correct": true}
    ],
    "correct_answers_labels": ["a", "b", "d"]
  },
  {
    "topic": "Android",
    "question_text": "What is the primary benefit of the Google Play Store for Android users?",
    "question_type": "single_select",
    "options": [
      {"label": "a", "text": "It is the only place to purchase physical books.", "is_correct": false},
      {"label": "b", "text": "It provides a vast and curated ecosystem of apps, games, movies, and books.", "is_correct": true},
      {"label": "c", "text": "It offers exclusive access to Apple-developed applications.", "is_correct": false},
      {"label": "d", "text": "It allows direct download of PC software.", "is_correct": false}
    ],
    "correct_answers_labels": ["b"]
  },
  {
    "topic": "Android",
    "question_text": "How does Google Maps integrate with the Android experience to offer unique value?",
    "question_type": "multi_select",
    "options": [
      {"label": "a", "text": "Provides real-time navigation and traffic updates.", "is_correct": true},
      {"label": "b", "text": "Offers detailed exploration of businesses and points of interest.", "is_correct": true},
      {"label": "c", "text": "Allows users to purchase flight tickets directly within the app.", "is_correct": false},
      {"label": "d", "text": "Integrates with ride-sharing and public transit information.", "is_correct": true}
    ],
    "correct_answers_labels": ["a", "b", "d"]
  },
  {
    "topic": "Android",
    "question_text": "Which of these is a key security feature built into the Android operating system?",
    "question_type": "single_select",
    "options": [
      {"label": "a", "text": "It automatically encrypts all third-party app data.", "is_correct": false},
      {"label": "b", "text": "Google Play Protect actively scans apps for malware and unwanted software.", "is_correct": true},
      {"label": "c", "text": "Users are required to change their password daily.", "is_correct": false},
      {"label": "d", "text": "It blocks all internet access by default.", "is_correct": false}
    ],
    "correct_answers_labels": ["b"]
  },
  {
    "topic": "Android",
    "question_text": "What benefits do regular Android software updates provide to users?",
    "question_type": "multi_select",
    "options": [
      {"label": "a", "text": "Introduction of new features and functionalities.", "is_correct": true},
      {"label": "b", "text": "Performance improvements and bug fixes.", "is_correct": true},
      {"label": "c", "text": "Extended warranty periods for the device.", "is_correct": false},
      {"label": "d", "text": "Enhanced security patches and privacy controls.", "is_correct": true}
    ],
    "correct_answers_labels": ["a", "b", "d"]
  },
  {
    "topic": "Android",
    "question_text": "What is the primary way Android offers accessibility features to users with diverse needs?",
    "question_type": "single_select",
    "options": [
      {"label": "a", "text": "It requires external, paid accessibility apps.", "is_correct": false},
      {"label": "b", "text": "It provides a wide range of built-in accessibility tools like TalkBack and Live Caption.", "is_correct": true},
      {"label": "c", "text": "Accessibility features are only available on specific Android devices.", "is_correct": false},
      {"label": "d", "text": "It integrates directly with desktop screen readers.", "is_correct": false}
    ],
    "correct_answers_labels": ["b"]
  },
  {
    "topic": "Android",
    "question_text": "Which of these are advantages of Android's notification system?",
    "question_type": "multi_select",
    "options": [
      {"label": "a", "text": "Highly customizable notification channels.", "is_correct": true},
      {"label": "b", "text": "Ability to snooze notifications.", "is_correct": true},
      {"label": "c", "text": "Requires all apps to send push notifications constantly.", "is_correct": false},
      {"label": "d", "text": "Quick reply options directly from the notification shade.", "is_correct": true}
    ],
    "correct_answers_labels": ["a", "b", "d"]
  },
  {
    "topic": "Android",
    "question_text": "How does Android ensure broad compatibility with accessories?",
    "question_type": "single_select",
    "options": [
      {"label": "a", "text": "By exclusively supporting Bluetooth 2.0.", "is_correct": false},
      {"label": "b", "text": "Through its open standards and broad support for USB-C and Bluetooth.", "is_correct": true},
      {"label": "c", "text": "By only allowing Google-certified accessories.", "is_correct": false},
      {"label": "d", "text": "It requires proprietary dongles for most connections.", "is_correct": false}
    ],
    "correct_answers_labels": ["b"]
  },
  {
    "topic": "Android",
    "question_text": "Which of these Google services are deeply integrated into the Android operating system experience?",
    "question_type": "multi_select",
    "options": [
      {"label": "a", "text": "Google Photos for cloud photo backup and management.", "is_correct": true},
      {"label": "b", "text": "Gmail for email communication.", "is_correct": true},
      {"label": "c", "text": "Google Drive for cloud storage and file synchronization.", "is_correct": true},
      {"label": "d", "text": "Microsoft Office desktop suite.", "is_correct": false}
    ],
    "correct_answers_labels": ["a", "b", "c"]
  }
];