export type Locale = 'ru' | 'en';

export const CONTACTS = {
  phoneDisplay: '+7 903 409 04 59',
  phoneHref: 'tel:+79034090459',
  whatsapp: 'https://wa.me/79034090459',
  telegram: 'https://t.me/iaaakov',
  telegramDisplay: '@iaaakov',
  vk: 'https://vk.ru/iakkkov',
  vkDisplay: 'vk.ru/iakkkov',
} as const;

export const SERVICE_IDS = ['development', 'networks', 'windows', 'systems', 'english'] as const;
export type ServiceId = (typeof SERVICE_IDS)[number];

export const COPY = {
  ru: {
    meta: {
      title: 'CoreUp — Сайты, приложения и IT-услуги',
      description:
        'CoreUp — персональный сайт. Разработка сайтов и приложений, компьютерные системы, технические услуги и преподавание английского детям и подросткам. Опыт в IT — более 4 лет.',
      ogLocale: 'ru_RU',
    },
    nav: {
      about: 'Обо мне',
      services: 'Услуги',
      work: 'Проекты',
      contact: 'Контакты',
      cta: 'Обсудить задачу',
      menu: 'Меню',
      closeMenu: 'Закрыть меню',
      primaryNav: 'Основная навигация',
      mobileNav: 'Мобильная навигация',
      home: 'CoreUp — на главную',
      switchLang: 'Switch to English',
      switchLangLabel: 'EN',
      language: 'Язык сайта',
      footerNav: 'Навигация в подвале',
    },
    hero: {
      eyebrow: 'Web & IT',
      title:
        'Опыт — более 4 лет. Разработка сайтов и приложений, компьютерные системы и технические услуги',
      primary: 'Обсудить задачу',
      secondary: 'Смотреть проекты',
      facts: [
        { value: 'RU / EN', label: 'языки сайта' },
      ],
      backgroundAlt: 'Сетчатый горный рельеф на тёмном фоне',
    },
    about: {
      eyebrow: 'Обо мне',
      titleA: 'CoreUp',
      titleB: 'Web & IT',
      paragraphs: [
        'Привет, меня зовут Давид. Я настраиваю компьютерные системы, устанавливаю Windows, подбираю комплектующие, собираю и ремонтирую ПК и ноутбуки. Также настраиваю роутеры, сети и камеры видеонаблюдения.',
        'Опыт в IT — более 4 лет. Разрабатываю веб-приложения, сайты и приложения, занимаюсь оптимизацией.',
        'Преподаю английский для детей и подростков.',
      ],
    },
    services: {
      eyebrow: 'Услуги',
      title: 'Что я делаю',
      intro: 'Пять направлений — от разработки до преподавания английского.',
      items: [
        {
          id: 'development',
          tag: 'WEB',
          title: 'Разработка',
          description: 'Сайты, веб-приложения, приложения. Оптимизация.',
          action: 'Обсудить разработку',
        },
        {
          id: 'networks',
          tag: 'NET',
          title: 'Технические услуги',
          description: 'Настройка роутеров, сетей и камер видеонаблюдения.',
          action: 'Обсудить установку/настройку',
        },
        {
          id: 'windows',
          tag: 'OS',
          title: 'Установка Windows',
          description: 'Настройка BIOS, различного ПО, системы и другое.',
          action: 'Обсудить оптимизацию',
        },
        {
          id: 'systems',
          tag: 'PC',
          title: 'Компьютерные системы',
          description: 'Подбор комплектующих, сборка и ремонт ПК и ноутбуков.',
          action: 'Обсудить сборку или ремонт',
        },
        {
          id: 'english',
          tag: 'EN',
          title: 'Английский',
          description: 'Преподаю английский для детей и подростков.',
          action: 'Обсудить цель занятий',
        },
      ],
    },
    work: {
      eyebrow: 'Портфолио',
      title: 'Проекты',
      intro: 'Листайте свайпом. Нажмите на слайд, чтобы увеличить и прокрутить сайт.',
      featured: 'Главный проект',
      openAria: 'Открыть проект',
      listLabel: 'Избранные проекты',
      projects: {
        holyprint: {
          category: 'Полиграфическая студия',
          alt: 'Главная страница сайта Holyprint: крупный заголовок «Печатаем твои идеи» и фотография печатной продукции.',
        },
        uyutlav: {
          category: 'Студия красоты',
          alt: 'Главная страница сайта УютЛав с крупным заголовком «Комфортная красота» и фотографией интерьера.',
        },
        'your-site': {
          category: 'Барбершоп',
          alt: 'Главная страница сайта Your Site с крупной зелёной типографикой и фотографией барбершопа.',
        },
      },
    },
    viewer: {
      eyebrow: 'Просмотр проекта',
      close: 'Закрыть просмотр',
      loading: 'Загружаем проект…',
      iframeTitle: 'Предпросмотр проекта',
      hint: 'Так выглядит сайт внутри портфолио. Закройте окно, чтобы вернуться.',
    },
    contact: {
      eyebrow: 'Контакты',
      title: 'Расскажите о задаче',
      directTitle: 'Написать напрямую',
      phoneLabel: 'Телефон',
      whatsappLabel: 'WhatsApp',
      telegramLabel: 'Telegram',
      vkLabel: 'VK',
      form: {
        nameLabel: 'Как вас зовут?',
        namePlaceholder: 'Имя',
        directionLabel: 'Направление',
        directionPlaceholder: 'Выберите направление',
        otherOption: 'Другое',
        taskLabel: 'Задача',
        taskPlaceholder: 'Коротко опишите, что нужно сделать',
        resultLabel: 'Желаемый результат',
        resultOptional: 'Необязательно',
        resultPlaceholder: 'Что должно получиться?',
        linkLabel: 'Ссылка на материалы',
        linkOptional: 'Необязательно',
        linkPlaceholder: 'https://',
        previewLabel: 'Сообщение',
        sendLabel: 'Открыть мессенджер',
        buttons: {
          whatsapp: 'WhatsApp',
          telegram: 'Telegram',
          vk: 'VK',
        },
        errors: {
          name: 'Напишите, как к вам обращаться.',
          direction: 'Выберите направление.',
          task: 'Опишите задачу хотя бы в нескольких словах.',
          link: 'Проверьте ссылку: нужен полный адрес, например https://example.com.',
        },
        status: {
          whatsapp: 'Текст скопирован. Открываем WhatsApp.',
          telegram:
            'Текст скопирован. Открываем Telegram — если он не подставился, вставьте текст из буфера.',
          vk: 'Текст скопирован. Открываем VK — вставьте сообщение в открывшийся чат.',
          copyFailed:
            'Не удалось скопировать автоматически. Текст в предпросмотре выделен — скопируйте его вручную.',
        },
        message: {
          greeting: 'Здравствуйте! Пишу с сайта CoreUp.',
          name: 'Имя',
          direction: 'Направление',
          task: 'Задача',
          result: 'Желаемый результат',
          link: 'Ссылка',
        },
      },
    },
    footer: {
      note: 'Разработка, IT и английский.',
      top: 'Наверх',
      rights: 'Все права защищены.',
    },
  },
  en: {
    meta: {
      title: 'CoreUp — Web development, apps and IT services',
      description:
        'CoreUp is a personal website. Website and app development, computer systems, technical services and English for children and teenagers. More than 4 years of experience in IT.',
      ogLocale: 'en_US',
    },
    nav: {
      about: 'About',
      services: 'Services',
      work: 'Work',
      contact: 'Contact',
      cta: 'Discuss a project',
      menu: 'Menu',
      closeMenu: 'Close menu',
      primaryNav: 'Primary navigation',
      mobileNav: 'Mobile navigation',
      home: 'CoreUp — home',
      switchLang: 'Переключить на русский',
      switchLangLabel: 'RU',
      language: 'Site language',
      footerNav: 'Footer navigation',
    },
    hero: {
      eyebrow: 'Web & IT',
      title:
        'More than 4 years of experience. Website and app development, computer systems and technical services',
      primary: 'Discuss a project',
      secondary: 'View projects',
      facts: [
        { value: 'RU / EN', label: 'site languages' },
      ],
      backgroundAlt: 'Wireframe mountain range on a dark background',
    },
    about: {
      eyebrow: 'About',
      titleA: 'CoreUp',
      titleB: 'Web & IT',
      paragraphs: [
        'Hi, my name is David. I configure computer systems, install Windows, select components, assemble and repair PCs and laptops. I also set up routers, networks and CCTV cameras.',
        'More than 4 years of experience in IT. I build web applications, websites and apps, and work on optimisation.',
        'I teach English to children and teenagers.',
      ],
    },
    services: {
      eyebrow: 'Services',
      title: 'What I do',
      intro: 'Five directions — from development to teaching English.',
      items: [
        {
          id: 'development',
          tag: 'WEB',
          title: 'Development',
          description: 'Websites, web applications and apps. Optimisation.',
          action: 'Discuss development',
        },
        {
          id: 'networks',
          tag: 'NET',
          title: 'Technical services',
          description: 'Setup of routers, networks and CCTV cameras.',
          action: 'Discuss setup/configuration',
        },
        {
          id: 'windows',
          tag: 'OS',
          title: 'Windows installation',
          description: 'BIOS, software and system configuration, and more.',
          action: 'Discuss optimisation',
        },
        {
          id: 'systems',
          tag: 'PC',
          title: 'Computer systems',
          description: 'Hardware selection, assembly and repair of PCs and laptops.',
          action: 'Discuss a build or repair',
        },
        {
          id: 'english',
          tag: 'EN',
          title: 'English',
          description: 'I teach English to children and teenagers.',
          action: 'Discuss your learning goal',
        },
      ],
    },
    work: {
      eyebrow: 'Portfolio',
      title: 'Projects',
      intro: 'Swipe to browse. Tap a slide to enlarge it and scroll the site.',
      featured: 'Featured project',
      openAria: 'Open project',
      listLabel: 'Selected projects',
      projects: {
        holyprint: {
          category: 'Print studio',
          alt: 'The Holyprint homepage with a large headline and a photograph of printed products.',
        },
        uyutlav: {
          category: 'Beauty studio',
          alt: 'The UyutLav homepage with a large headline and a photograph of the interior.',
        },
        'your-site': {
          category: 'Barbershop',
          alt: 'The Your Site homepage with large green typography and a photograph of the barbershop.',
        },
      },
    },
    viewer: {
      eyebrow: 'Project preview',
      close: 'Close preview',
      loading: 'Loading the project…',
      iframeTitle: 'Project preview',
      hint: 'This is how the site looks inside the portfolio. Close the window to return.',
    },
    contact: {
      eyebrow: 'Contact',
      title: 'Tell me about your project',
      directTitle: 'Message directly',
      phoneLabel: 'Phone',
      whatsappLabel: 'WhatsApp',
      telegramLabel: 'Telegram',
      vkLabel: 'VK',
      form: {
        nameLabel: 'Your name',
        namePlaceholder: 'Name',
        directionLabel: 'Service',
        directionPlaceholder: 'Choose a service',
        otherOption: 'Other',
        taskLabel: 'Task',
        taskPlaceholder: 'Briefly describe what you need',
        resultLabel: 'Desired result',
        resultOptional: 'Optional',
        resultPlaceholder: 'What should the result look like?',
        linkLabel: 'Link to materials',
        linkOptional: 'Optional',
        linkPlaceholder: 'https://',
        previewLabel: 'Message',
        sendLabel: 'Open messenger',
        buttons: {
          whatsapp: 'WhatsApp',
          telegram: 'Telegram',
          vk: 'VK',
        },
        errors: {
          name: 'Please enter your name.',
          direction: 'Please choose a service.',
          task: 'Please describe the task in a few words.',
          link: 'Check the link: a full address is required, for example https://example.com.',
        },
        status: {
          whatsapp: 'The text is copied. Opening WhatsApp.',
          telegram:
            'The text is copied. Opening Telegram — if it was not prefilled, paste the text from your clipboard.',
          vk: 'The text is copied. Opening VK — paste the message into the chat.',
          copyFailed:
            'Automatic copy failed. The text in the preview is selected — copy it manually.',
        },
        message: {
          greeting: "Hello! I'm writing from the CoreUp website.",
          name: 'Name',
          direction: 'Service',
          task: 'Task',
          result: 'Desired result',
          link: 'Link',
        },
      },
    },
    footer: {
      note: 'Development, IT and English.',
      top: 'Back to top',
      rights: 'All rights reserved.',
    },
  },
} as const;

export const getCopy = (locale: Locale) => COPY[locale];
