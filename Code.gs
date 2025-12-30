/**
 * =====================================================
 * ИИ-ГЕНЕРАТОР КОММЕРЧЕСКИХ ПРЕДЛОЖЕНИЙ
 * =====================================================
 * Автор: Claude для Владимира
 * Версия: 1.0
 * 
 * ИНСТРУКЦИЯ ПО УСТАНОВКЕ:
 * 1. Создайте новую Google Таблицу
 * 2. Расширения → Apps Script
 * 3. Скопируйте весь этот код
 * 4. Добавьте API-ключ OpenAI в свойства скрипта:
 *    Настройки проекта → Свойства скрипта → OPENAI_API_KEY
 * 5. Запустите функцию setupSheet() для создания структуры
 */

// =====================================================
// КОНФИГУРАЦИЯ
// =====================================================
const CONFIG = {
  model: 'gpt-4o-mini', // или 'gpt-4o' для лучшего качества
  temperature: 0.7,
  maxTokens: 2000,
  
  // Названия листов
  sheets: {
    main: 'Заявки',
    services: 'Справочник услуг',
    settings: 'Настройки',
    history: 'История'
  },
  
  // Столбцы основного листа
  columns: {
    company: 1,      // A - Название компании
    contact: 2,      // B - Контактное лицо
    date: 3,         // C - Дата
    need: 4,         // D - Потребность / запрос
    serviceType: 5,  // E - Тип услуги (выпадающий список)
    budget: 6,       // F - Примерный бюджет
    generate: 7,     // G - Чекбокс генерации
    status: 8,       // H - Статус
    docLink: 9       // I - Ссылка на КП
  }
};


// =====================================================
// СПРАВОЧНИК УСЛУГ (ТОП-10 ВОСТРЕБОВАННЫХ)
// =====================================================
const SERVICES_CATALOG = [
  {
    id: 'tg_bot_ai',
    name: 'Telegram-бот с ChatGPT',
    description: 'Разработка чат-бота для Telegram с подключением GPT для автоматизации консультирования и поддержки клиентов',
    priceFrom: 15000,
    priceTo: 80000,
    timeFrom: '3 дня',
    timeTo: '2 недели',
    benefits: [
      'Автоответы на FAQ 24/7',
      'Квалификация лидов',
      'Экономия до 80% времени менеджеров',
      'Интеграция с CRM'
    ],
    techStack: 'Python, python-telegram-bot, OpenAI API'
  },
  {
    id: 'api_integration',
    name: 'Интеграция ChatGPT/Claude API',
    description: 'Подключение API языковых моделей к CRM, сайтам, 1С и внутренним системам компании',
    priceFrom: 25000,
    priceTo: 150000,
    timeFrom: '3 дня',
    timeTo: '3 недели',
    benefits: [
      'Автогенерация контента',
      'Анализ переписки с клиентами',
      'Расшифровка звонков',
      'Автозаполнение карточек'
    ],
    techStack: 'Python/Node.js, REST API, OpenAI/Anthropic API'
  },
  {
    id: 'ai_assistant',
    name: 'AI-ассистент для бизнеса',
    description: 'Создание виртуального AI-сотрудника для консультаций, продаж, обработки заявок с обучением на данных компании',
    priceFrom: 50000,
    priceTo: 300000,
    timeFrom: '2 недели',
    timeTo: '6 недель',
    benefits: [
      'Работа 24/7 без выходных',
      'Обучение на базе знаний компании',
      'Интеграция с CRM и мессенджерами',
      'Квалификация и передача лидов'
    ],
    techStack: 'Python, LangChain, векторные БД, OpenAI API'
  },
  {
    id: 'n8n_automation',
    name: 'Автоматизация на n8n',
    description: 'Настройка workflow-автоматизации на платформе n8n: интеграция сервисов, CRM, мессенджеров, AI-моделей',
    priceFrom: 10000,
    priceTo: 80000,
    timeFrom: '2 дня',
    timeTo: '2 недели',
    benefits: [
      'Автоматизация воронок продаж',
      'Интеграция CRM с мессенджерами',
      'AI-боты с RAG для поддержки',
      'Open-source, возможен self-hosting'
    ],
    techStack: 'n8n, REST API, OpenAI/GigaChat'
  },
  {
    id: 'make_automation',
    name: 'Автоматизация на Make',
    description: 'Визуальная no-code автоматизация бизнес-процессов через Make (Integromat) с 1000+ интеграций',
    priceFrom: 8000,
    priceTo: 50000,
    timeFrom: '1 день',
    timeTo: '2 недели',
    benefits: [
      'Быстрый запуск без программирования',
      '1000+ готовых интеграций',
      'Визуальный конструктор процессов',
      'Масштабируемость'
    ],
    techStack: 'Make.com, Webhooks, API'
  },
  {
    id: 'gas_automation',
    name: 'Автоматизация Google Apps Script',
    description: 'Разработка скриптов для автоматизации Google Workspace: Sheets, Docs, Gmail, Calendar с AI-интеграцией',
    priceFrom: 5000,
    priceTo: 40000,
    timeFrom: '1 день',
    timeTo: '1 неделя',
    benefits: [
      'Бесплатная платформа',
      'Автоматизация рутины в таблицах',
      'Генерация документов и отчётов',
      'Интеграция с OpenAI API'
    ],
    techStack: 'Google Apps Script, JavaScript, OpenAI API'
  },
  {
    id: 'python_automation',
    name: 'Python-автоматизация',
    description: 'Разработка скриптов и приложений на Python для кастомной автоматизации любой сложности',
    priceFrom: 20000,
    priceTo: 200000,
    timeFrom: '1 неделя',
    timeTo: '2 месяца',
    benefits: [
      'Максимальная гибкость',
      'Работа с любыми API и БД',
      'Интеграция с ML/AI',
      'Масштабируемые решения'
    ],
    techStack: 'Python, Django/Flask, PostgreSQL, Redis'
  },
  {
    id: 'parsing_ai',
    name: 'Парсинг с AI-обработкой',
    description: 'Автоматический сбор данных с сайтов с интеллектуальной обработкой через GPT: классификация, структурирование',
    priceFrom: 8000,
    priceTo: 60000,
    timeFrom: '2 дня',
    timeTo: '2 недели',
    benefits: [
      'Сбор данных с любых сайтов',
      'AI-классификация контента',
      'Мониторинг цен конкурентов',
      'Автоматическое обновление'
    ],
    techStack: 'Python, Scrapy/Selenium, OpenAI API'
  },
  {
    id: 'rag_bot',
    name: 'RAG-бот с базой знаний',
    description: 'Чат-бот с архитектурой RAG — AI ищет ответы в базе знаний компании, исключая галлюцинации',
    priceFrom: 80000,
    priceTo: 400000,
    timeFrom: '3 недели',
    timeTo: '2 месяца',
    benefits: [
      'Точные ответы из документации',
      'Отсутствие галлюцинаций',
      'Автоматизация до 80% поддержки',
      'Окупаемость за 3-4 месяца'
    ],
    techStack: 'Python, LangChain, Pinecone/Chroma, OpenAI'
  },
  {
    id: 'doc_automation',
    name: 'AI-автоматизация документооборота',
    description: 'Системы с AI-модулями: OCR-распознавание, классификация входящих, генерация документов по шаблонам',
    priceFrom: 30000,
    priceTo: 250000,
    timeFrom: '2 недели',
    timeTo: '2 месяца',
    benefits: [
      'OCR-распознавание документов',
      'Автоматическая классификация',
      'Генерация по шаблонам',
      'Сокращение обработки в 3-5 раз'
    ],
    techStack: 'Python, Tesseract OCR, OpenAI API, 1С'
  }
];


// =====================================================
// МЕНЮ И ИНИЦИАЛИЗАЦИЯ
// =====================================================
function onOpen() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu('🤖 Генератор КП')
    .addItem('📄 Сгенерировать КП для текущей строки', 'generateCurrentRow')
    .addItem('📑 Сгенерировать все новые', 'generateAllNew')
    .addSeparator()
    .addItem('⚙️ Настроить таблицу', 'setupSheet')
    .addItem('🔑 Проверить API-ключ', 'checkApiKey')
    .addToUi();
}

function onEdit(e) {
  const sheet = e.source.getActiveSheet();
  const range = e.range;
  
  // Проверяем, что это лист заявок и столбец с чекбоксом
  if (sheet.getName() === CONFIG.sheets.main && 
      range.getColumn() === CONFIG.columns.generate && 
      e.value === 'TRUE') {
    
    const row = range.getRow();
    if (row > 1) { // Пропускаем заголовок
      generateKP(row);
      range.setValue(false); // Сбрасываем чекбокс
    }
  }
}


// =====================================================
// НАСТРОЙКА ТАБЛИЦЫ
// =====================================================
function setupSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // 1. Создаём или получаем лист заявок
  let mainSheet = ss.getSheetByName(CONFIG.sheets.main);
  if (!mainSheet) {
    mainSheet = ss.insertSheet(CONFIG.sheets.main);
  } else {
    mainSheet.clear();
  }
  
  // Заголовки
  const headers = [
    'Компания', 'Контактное лицо', 'Дата', 'Потребность/Запрос', 
    'Тип услуги', 'Бюджет (руб)', '🚀 Генерация', 'Статус', 'Ссылка на КП'
  ];
  mainSheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  mainSheet.getRange(1, 1, 1, headers.length)
    .setBackground('#4285f4')
    .setFontColor('#ffffff')
    .setFontWeight('bold');
  
  // Ширина столбцов
  mainSheet.setColumnWidth(1, 180); // Компания
  mainSheet.setColumnWidth(2, 150); // Контакт
  mainSheet.setColumnWidth(3, 100); // Дата
  mainSheet.setColumnWidth(4, 300); // Потребность
  mainSheet.setColumnWidth(5, 200); // Тип услуги
  mainSheet.setColumnWidth(6, 120); // Бюджет
  mainSheet.setColumnWidth(7, 100); // Генерация
  mainSheet.setColumnWidth(8, 120); // Статус
  mainSheet.setColumnWidth(9, 250); // Ссылка
  
  // Чекбоксы для генерации (строки 2-100)
  mainSheet.getRange(2, CONFIG.columns.generate, 99, 1).insertCheckboxes();
  
  // Выпадающий список типов услуг
  const serviceNames = SERVICES_CATALOG.map(s => s.name);
  const serviceRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(serviceNames, true)
    .build();
  mainSheet.getRange(2, CONFIG.columns.serviceType, 99, 1).setDataValidation(serviceRule);
  
  // Формат даты
  mainSheet.getRange(2, CONFIG.columns.date, 99, 1).setNumberFormat('dd.mm.yyyy');
  
  // 2. Создаём лист справочника услуг
  let servicesSheet = ss.getSheetByName(CONFIG.sheets.services);
  if (!servicesSheet) {
    servicesSheet = ss.insertSheet(CONFIG.sheets.services);
  } else {
    servicesSheet.clear();
  }
  
  // Заголовки справочника
  const servHeaders = ['ID', 'Название', 'Описание', 'Цена от', 'Цена до', 'Срок от', 'Срок до', 'Преимущества', 'Технологии'];
  servicesSheet.getRange(1, 1, 1, servHeaders.length).setValues([servHeaders]);
  servicesSheet.getRange(1, 1, 1, servHeaders.length)
    .setBackground('#34a853')
    .setFontColor('#ffffff')
    .setFontWeight('bold');
  
  // Заполняем справочник
  const servData = SERVICES_CATALOG.map(s => [
    s.id, s.name, s.description, s.priceFrom, s.priceTo, 
    s.timeFrom, s.timeTo, s.benefits.join('\n'), s.techStack
  ]);
  servicesSheet.getRange(2, 1, servData.length, servHeaders.length).setValues(servData);
  servicesSheet.setColumnWidths(1, 1, 100);
  servicesSheet.setColumnWidth(2, 200);
  servicesSheet.setColumnWidth(3, 350);
  servicesSheet.setColumnWidth(8, 300);
  servicesSheet.setColumnWidth(9, 250);
  
  // 3. Создаём лист настроек
  let settingsSheet = ss.getSheetByName(CONFIG.sheets.settings);
  if (!settingsSheet) {
    settingsSheet = ss.insertSheet(CONFIG.sheets.settings);
  } else {
    settingsSheet.clear();
  }
  
  // Настройки
  const settings = [
    ['Параметр', 'Значение'],
    ['Название компании', 'ИП Иванов И.И.'],
    ['Контактный телефон', '+7 (999) 123-45-67'],
    ['Email', 'info@example.com'],
    ['Сайт', 'example.com'],
    ['Telegram', '@username'],
    ['Тон общения', 'Деловой, но дружелюбный'],
    ['Акцент в КП', 'Результат и экономия времени клиента'],
    ['', ''],
    ['ШАБЛОН ПРОМПТА', ''],
    ['Системный промпт', getDefaultSystemPrompt()],
    ['Шаблон КП', getDefaultKPTemplate()]
  ];
  settingsSheet.getRange(1, 1, settings.length, 2).setValues(settings);
  settingsSheet.getRange(1, 1, 1, 2)
    .setBackground('#fbbc04')
    .setFontWeight('bold');
  settingsSheet.setColumnWidth(1, 200);
  settingsSheet.setColumnWidth(2, 600);
  settingsSheet.getRange('B11:B12').setWrap(true);
  
  // 4. Создаём лист истории
  let historySheet = ss.getSheetByName(CONFIG.sheets.history);
  if (!historySheet) {
    historySheet = ss.insertSheet(CONFIG.sheets.history);
  } else {
    historySheet.clear();
  }
  
  const histHeaders = ['Дата/время', 'Компания', 'Услуга', 'Статус', 'Токены', 'Ссылка'];
  historySheet.getRange(1, 1, 1, histHeaders.length).setValues([histHeaders]);
  historySheet.getRange(1, 1, 1, histHeaders.length)
    .setBackground('#ea4335')
    .setFontColor('#ffffff')
    .setFontWeight('bold');
  
  // Активируем основной лист
  mainSheet.activate();
  
  SpreadsheetApp.getUi().alert(
    '✅ Настройка завершена!\n\n' +
    '1. Добавьте API-ключ OpenAI:\n' +
    '   Настройки проекта → Свойства скрипта → OPENAI_API_KEY\n\n' +
    '2. Заполните данные о вашей компании на листе "Настройки"\n\n' +
    '3. Добавляйте заявки и нажимайте чекбокс для генерации КП'
  );
}


// =====================================================
// ГЕНЕРАЦИЯ КП
// =====================================================
function generateCurrentRow() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const row = sheet.getActiveCell().getRow();
  
  if (sheet.getName() !== CONFIG.sheets.main) {
    SpreadsheetApp.getUi().alert('Перейдите на лист "Заявки"');
    return;
  }
  
  if (row < 2) {
    SpreadsheetApp.getUi().alert('Выберите строку с данными (не заголовок)');
    return;
  }
  
  generateKP(row);
}

function generateAllNew() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(CONFIG.sheets.main);
  const lastRow = sheet.getLastRow();
  
  let generated = 0;
  
  for (let row = 2; row <= lastRow; row++) {
    const status = sheet.getRange(row, CONFIG.columns.status).getValue();
    const company = sheet.getRange(row, CONFIG.columns.company).getValue();
    
    if (company && !status) {
      generateKP(row);
      generated++;
      Utilities.sleep(1000); // Пауза между запросами
    }
  }
  
  SpreadsheetApp.getUi().alert(`Сгенерировано КП: ${generated}`);
}

function generateKP(row) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(CONFIG.sheets.main);
  const settingsSheet = ss.getSheetByName(CONFIG.sheets.settings);
  
  // Получаем данные заявки
  const data = {
    company: sheet.getRange(row, CONFIG.columns.company).getValue(),
    contact: sheet.getRange(row, CONFIG.columns.contact).getValue(),
    date: sheet.getRange(row, CONFIG.columns.date).getValue(),
    need: sheet.getRange(row, CONFIG.columns.need).getValue(),
    serviceType: sheet.getRange(row, CONFIG.columns.serviceType).getValue(),
    budget: sheet.getRange(row, CONFIG.columns.budget).getValue()
  };
  
  // Валидация
  if (!data.company || !data.need) {
    sheet.getRange(row, CONFIG.columns.status).setValue('❌ Нет данных');
    return;
  }
  
  // Устанавливаем статус "в процессе"
  sheet.getRange(row, CONFIG.columns.status).setValue('⏳ Генерация...');
  
  try {
    // Получаем настройки
    const companyInfo = {
      name: settingsSheet.getRange('B2').getValue(),
      phone: settingsSheet.getRange('B3').getValue(),
      email: settingsSheet.getRange('B4').getValue(),
      site: settingsSheet.getRange('B5').getValue(),
      telegram: settingsSheet.getRange('B6').getValue(),
      tone: settingsSheet.getRange('B7').getValue(),
      accent: settingsSheet.getRange('B8').getValue()
    };
    
    // Получаем информацию об услуге
    const service = SERVICES_CATALOG.find(s => s.name === data.serviceType) || SERVICES_CATALOG[0];
    
    // Формируем промпт
    const systemPrompt = settingsSheet.getRange('B11').getValue() || getDefaultSystemPrompt();
    const kpTemplate = settingsSheet.getRange('B12').getValue() || getDefaultKPTemplate();
    
    const userPrompt = buildUserPrompt(data, service, companyInfo, kpTemplate);
    
    // Вызываем OpenAI
    const kpText = callOpenAI(systemPrompt, userPrompt);
    
    // Создаём Google Doc
    const docUrl = createKPDocument(data, kpText, companyInfo);
    
    // Обновляем статус
    sheet.getRange(row, CONFIG.columns.status).setValue('✅ Готово');
    sheet.getRange(row, CONFIG.columns.docLink).setValue(docUrl);
    
    // Логируем в историю
    logToHistory(data, service.name, 'Успешно', docUrl);
    
  } catch (error) {
    sheet.getRange(row, CONFIG.columns.status).setValue('❌ Ошибка');
    logToHistory(data, data.serviceType, `Ошибка: ${error.message}`, '');
    Logger.log(error);
  }
}


// =====================================================
// РАБОТА С OPENAI API
// =====================================================
function callOpenAI(systemPrompt, userPrompt) {
  const apiKey = PropertiesService.getScriptProperties().getProperty('OPENAI_API_KEY');
  
  if (!apiKey) {
    throw new Error('API-ключ не найден. Добавьте OPENAI_API_KEY в свойства скрипта.');
  }
  
  const payload = {
    model: CONFIG.model,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ],
    temperature: CONFIG.temperature,
    max_tokens: CONFIG.maxTokens
  };
  
  const options = {
    method: 'post',
    headers: {
      'Authorization': 'Bearer ' + apiKey,
      'Content-Type': 'application/json'
    },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };
  
  const response = UrlFetchApp.fetch('https://api.openai.com/v1/chat/completions', options);
  const json = JSON.parse(response.getContentText());
  
  if (json.error) {
    throw new Error(json.error.message);
  }
  
  return json.choices[0].message.content;
}

function checkApiKey() {
  const apiKey = PropertiesService.getScriptProperties().getProperty('OPENAI_API_KEY');
  
  if (!apiKey) {
    SpreadsheetApp.getUi().alert(
      '❌ API-ключ не найден!\n\n' +
      'Добавьте ключ:\n' +
      '1. Файл → Настройки проекта\n' +
      '2. Свойства скрипта → Добавить свойство\n' +
      '3. Имя: OPENAI_API_KEY\n' +
      '4. Значение: ваш ключ от OpenAI'
    );
    return;
  }
  
  // Проверяем работоспособность
  try {
    const test = callOpenAI('Ты помощник.', 'Скажи "OK"');
    SpreadsheetApp.getUi().alert('✅ API-ключ работает!\n\nОтвет: ' + test);
  } catch (e) {
    SpreadsheetApp.getUi().alert('❌ Ошибка API: ' + e.message);
  }
}


// =====================================================
// СОЗДАНИЕ ДОКУМЕНТА
// =====================================================
function createKPDocument(data, kpText, companyInfo) {
  const date = data.date ? Utilities.formatDate(new Date(data.date), 'Europe/Moscow', 'dd.MM.yyyy') : 
               Utilities.formatDate(new Date(), 'Europe/Moscow', 'dd.MM.yyyy');
  
  const docName = `КП_${data.company}_${date}`;
  const doc = DocumentApp.create(docName);
  const body = doc.getBody();
  
  // Заголовок
  body.appendParagraph('КОММЕРЧЕСКОЕ ПРЕДЛОЖЕНИЕ')
    .setHeading(DocumentApp.ParagraphHeading.HEADING1)
    .setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  
  body.appendParagraph(`для ${data.company}`)
    .setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  
  body.appendParagraph(`${date}`)
    .setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  
  body.appendParagraph('');
  
  // Основной текст КП
  body.appendParagraph(kpText);
  
  body.appendParagraph('');
  body.appendHorizontalRule();
  
  // Контакты
  body.appendParagraph('Контакты')
    .setHeading(DocumentApp.ParagraphHeading.HEADING2);
  
  const contacts = [
    companyInfo.name,
    `📞 ${companyInfo.phone}`,
    `✉️ ${companyInfo.email}`,
    `🌐 ${companyInfo.site}`,
    `💬 Telegram: ${companyInfo.telegram}`
  ].filter(c => c && !c.includes('undefined'));
  
  body.appendParagraph(contacts.join('\n'));
  
  doc.saveAndClose();
  
  return doc.getUrl();
}


// =====================================================
// ПРОМПТЫ
// =====================================================
function getDefaultSystemPrompt() {
  return `Ты — опытный менеджер по продажам IT-услуг и автоматизации бизнес-процессов. 
Твоя задача — создавать короткие, убедительные коммерческие предложения.

ПРАВИЛА:
- Пиши кратко, по делу, без воды
- Максимум 300-400 слов
- Используй конкретные цифры и выгоды
- Обращайся на "вы"
- Заканчивай призывом к действию
- НЕ используй шаблонные фразы типа "рады предложить", "спешим сообщить"
- Пиши как живой человек, а не робот`;
}

function getDefaultKPTemplate() {
  return `СТРУКТУРА КП:

1. ПРИВЕТСТВИЕ
Краткое обращение к контактному лицу (если указано) или компании.

2. СУТЬ ПРЕДЛОЖЕНИЯ (2-3 предложения)
Что предлагаем и зачем это нужно клиенту.

3. ЧТО ПОЛУЧИТ КЛИЕНТ (3-5 пунктов)
Конкретные результаты и выгоды с цифрами.

4. КАК ЭТО РАБОТАЕТ (2-3 предложения)
Кратко о процессе и технологиях.

5. СТОИМОСТЬ И СРОКИ
Диапазон цен и сроков реализации.

6. СЛЕДУЮЩИЙ ШАГ
Конкретный призыв к действию (созвон, встреча, демо).`;
}

function buildUserPrompt(data, service, companyInfo, template) {
  return `Создай короткое коммерческое предложение.

ДАННЫЕ ЗАЯВКИ:
- Компания клиента: ${data.company}
- Контактное лицо: ${data.contact || 'не указано'}
- Потребность: ${data.need}
- Интересующая услуга: ${service.name}
- Бюджет клиента: ${data.budget ? data.budget + ' руб.' : 'не указан'}

ИНФОРМАЦИЯ ОБ УСЛУГЕ:
- Описание: ${service.description}
- Стоимость: от ${service.priceFrom.toLocaleString()} до ${service.priceTo.toLocaleString()} руб.
- Сроки: ${service.timeFrom} — ${service.timeTo}
- Ключевые преимущества: ${service.benefits.join(', ')}
- Технологии: ${service.techStack}

МОЯ КОМПАНИЯ:
- Название: ${companyInfo.name}
- Тон общения: ${companyInfo.tone}
- Акцент: ${companyInfo.accent}

${template}

Напиши КП, адаптированное под потребность клиента. Используй информацию об услуге, но подавай её через призму конкретной задачи клиента.`;
}


// =====================================================
// ЛОГИРОВАНИЕ
// =====================================================
function logToHistory(data, service, status, docUrl) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let historySheet = ss.getSheetByName(CONFIG.sheets.history);
  
  if (!historySheet) {
    historySheet = ss.insertSheet(CONFIG.sheets.history);
    historySheet.getRange(1, 1, 1, 6).setValues([['Дата/время', 'Компания', 'Услуга', 'Статус', 'Токены', 'Ссылка']]);
  }
  
  const lastRow = historySheet.getLastRow() + 1;
  historySheet.getRange(lastRow, 1, 1, 6).setValues([[
    new Date(),
    data.company,
    service,
    status,
    '-',
    docUrl
  ]]);
}
