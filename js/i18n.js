/*
  LANGUAGES: English (default) and Ukrainian.
  - English texts live in js/data.js.
  - Ukrainian texts live in THIS file (UK below). To change a Ukrainian text, edit it here.
  - UI = short interface words (menu, buttons, titles) in both languages.
*/

const LANG = (() => {
  try { return localStorage.getItem("lang") === "uk" ? "uk" : "en"; } catch (e) { return "en"; }
})();

const UI = {
  en: {
    "title.home": "Nazar Kleban - Portfolio", "title.cv": "CV - Nazar Kleban", "title.repos": "Repositories - Nazar Kleban",
    "title.project": "Nazar Kleban", "title.404": "Page not found - Nazar Kleban",
    "nav.about": "About", "nav.projects": "Projects", "nav.education": "Education", "nav.certificates": "Certificates and events",
    "nav.skills": "Skills", "nav.beyond": "Beyond code", "nav.contact": "Contact", "nav.cv": "CV", "nav.repos": "Repositories",
    "sec.projects": "Projects", "sec.education": "Education", "sec.certificates": "Certificates and events", "sec.events": "Events and programs",
    "sec.skills": "Skills", "sec.beyond": "Beyond code",
    "btn.cv": "Download CV", "btn.pdf": "Download PDF", "btn.email": "Email", "btn.live": "Live", "btn.details": "Details",
    "btn.projects": "Check out my projects", "badge.team": "Team project",
    "footer.title": "Contact", "footer.text1": "Write to me at", "footer.text2": "or on Telegram",
    "footer.copy": "Template idea: Unemployables Portfolio Template (CC0). Icons: Devicon, Simple Icons, Octicons.",
    "p.notfound": "Project not found.", "p.back": "Back to all projects", "p.does": "What it does", "p.role": "My role",
    "p.result": "Result", "p.tech": "Technologies", "p.gallery": "Gallery", "img.open": "Open image",
    "cert.project": "Project", "cert.link": "Link", "skills.also": "Also:", "skills.langs": "Languages:",
    "cv.interests": "Research interests:", "cv.project": "Project",
    "repos.title": "Repositories", "repos.lead": "My public code on GitHub. Numbers update automatically.",
    "repos.loadingStats": "Loading GitHub data...", "repos.loading": "Loading...",
    "repos.main": "Main project repositories", "repos.other": "Other public repositories",
    "repos.public": "Public repositories", "repos.langs": "Main languages", "repos.projects": "Project repositories", "repos.since": "On GitHub since",
    "repos.note": "Main language of each public repository, live data from GitHub.", "repos.updated": "Updated", "repos.page": "Project page",
    "repos.none": "No other public repositories.", "repos.error": "GitHub data could not be loaded right now.",
    "repos.open": "Open my GitHub profile", "repos.all": "See all repositories on GitHub",
    "nf.title": "Page not found", "nf.text": "This page does not exist or it was moved.", "nf.home": "Back to home", "nf.projects": "See my projects",
    "menu.open": "Open menu", "menu.close": "Close menu", "theme": "Theme", "theme.change": "Change theme",
    "lang.label": "EN", "lang.switch": "Мова: українська",
    "theme.light": "Light", "theme.black": "Black", "theme.emerald": "Emerald night", "date.locale": "en-GB"
  },
  uk: {
    "title.home": "Назар Клебан - Портфоліо", "title.cv": "Резюме - Назар Клебан", "title.repos": "Репозиторії - Назар Клебан",
    "title.project": "Назар Клебан", "title.404": "Сторінку не знайдено - Назар Клебан",
    "nav.about": "Про мене", "nav.projects": "Проєкти", "nav.education": "Освіта", "nav.certificates": "Сертифікати та події",
    "nav.skills": "Навички", "nav.beyond": "Поза кодом", "nav.contact": "Контакти", "nav.cv": "Резюме", "nav.repos": "Репозиторії",
    "sec.projects": "Проєкти", "sec.education": "Освіта", "sec.certificates": "Сертифікати та події", "sec.events": "Події та програми",
    "sec.skills": "Навички", "sec.beyond": "Поза кодом",
    "btn.cv": "Завантажити CV", "btn.pdf": "Завантажити PDF", "btn.email": "Пошта", "btn.live": "Сайт", "btn.details": "Детальніше",
    "btn.projects": "Переглянути проєкти", "badge.team": "Командний проєкт",
    "footer.title": "Контакти", "footer.text1": "Пишіть мені на", "footer.text2": "або в Telegram",
    "footer.copy": "Ідея шаблону: Unemployables Portfolio Template (CC0). Іконки: Devicon, Simple Icons, Octicons.",
    "p.notfound": "Проєкт не знайдено.", "p.back": "До всіх проєктів", "p.does": "Що вміє", "p.role": "Моя роль",
    "p.result": "Результат", "p.tech": "Технології", "p.gallery": "Галерея", "img.open": "Відкрити зображення",
    "cert.project": "Проєкт", "cert.link": "Посилання", "skills.also": "Також:", "skills.langs": "Мови:",
    "cv.interests": "Дослідницькі інтереси:", "cv.project": "Проєкт",
    "repos.title": "Репозиторії", "repos.lead": "Мій відкритий код на GitHub. Цифри оновлюються автоматично.",
    "repos.loadingStats": "Завантажую дані з GitHub...", "repos.loading": "Завантаження...",
    "repos.main": "Репозиторії основних проєктів", "repos.other": "Інші публічні репозиторії",
    "repos.public": "Публічні репозиторії", "repos.langs": "Основні мови", "repos.projects": "Репозиторії проєктів", "repos.since": "На GitHub з",
    "repos.note": "Основна мова кожного публічного репозиторію, актуальні дані з GitHub.", "repos.updated": "Оновлено", "repos.page": "Сторінка проєкту",
    "repos.none": "Інших публічних репозиторіїв немає.", "repos.error": "Зараз не вдалося завантажити дані з GitHub.",
    "repos.open": "Відкрити мій профіль на GitHub", "repos.all": "Усі репозиторії на GitHub",
    "nf.title": "Сторінку не знайдено", "nf.text": "Такої сторінки немає або її перенесли.", "nf.home": "На головну", "nf.projects": "Мої проєкти",
    "menu.open": "Відкрити меню", "menu.close": "Закрити меню", "theme": "Тема", "theme.change": "Змінити тему",
    "lang.label": "UA", "lang.switch": "Language: English",
    "theme.light": "Світла", "theme.black": "Чорна", "theme.emerald": "Смарагдова ніч", "date.locale": "uk-UA"
  }
};
function T(key) { return (UI[LANG] && UI[LANG][key]) || UI.en[key] || key; }

/* Tags without an icon: Ukrainian names (technical terms stay in English) */
const TECH_UK = {
  "Pseudo-labeling": "Pseudo-labeling", "Mecanum wheels": "Механум-колеса", "IR sensors": "ІЧ-датчики", "Joystick": "Джойстик",
  "3D enclosure": "3D-корпус", "CSS animations": "CSS-анімації", "Research": "Дослідження", "Robotics concept": "Концепт робота",
  "Sensors": "Сенсори"
};

/* ===================== Ukrainian content ===================== */
const UK = {
  profile: {
    name: "Назар Клебан",
    tagline: "Студент комп'ютерних наук (робототехніка та машинне навчання) в Острозькій академії, Україна.",
    sideInfo: ["Студент · Робототехніка та ML", "Острог, Україна"],
    photoCaption: "Острог, Україна"
  },
  about: [
    "Я студент третього курсу спеціальності «Комп'ютерні науки» в Національному університеті «Острозька академія» (освітня програма «Робототехніка та машинне навчання»). Паралельно навчаюся розробці програмного забезпечення в Комп'ютерній академії IT Step."
  ],
  highlights: [
    "{count} проєктів у машинному навчанні, розробці ПЗ, вебі та вбудованих системах",
    "Командний проєкт на ML WEEK 2026 (комп'ютерний зір)",
    "Лідер дослідницької команди на Reuse Science School 2025"
  ],
  categories: {
    all: "Усі", hardware: "Електроніка / Вбудовані системи / Робототехніка", software: "Розробка ПЗ",
    ml: "Машинне навчання / Комп'ютерний зір", web: "Веб / Frontend", research: "Дослідження"
  },

  projects: {
    "plant-disease": {
      title: "Класифікація хвороб рослин",
      subtitle: "Зимова школа ML WEEK 2026", date: "січ. 2026",
      short: "Модель, яка за фото відрізняє здорове листя від хворого. У нас було мало розмічених зображень і багато нерозмічених.",
      about: [
        "Це командний проєкт з ML WEEK 2026 - зимової школи з машинного навчання у форматі хакатону. Вона проходила 26-30 січня 2026 року в Національному університеті «Острозька академія».",
        "Задача імітувала реальний аграрний кейс: Класифікувати фото листя на здорове та хворе, коли розмічених зображень мало, а нерозмічених дуже багато.",
        "Ми донавчили ResNet-18, попередньо натреновану на ImageNet (transfer learning), використали pseudo-labeling, щоб вчитися на нерозмічених зображеннях, і підібрали поріг рішення на валідаційній вибірці. Також застосовували аугментацію зображень і балансування класів."
      ],
      features: [
        "Класифікує зображення листя на два класи: Здорове (healthy) і хворе (sick).",
        "Порівнює базову модель з покращеною.",
        "Використовує pseudo-labeling для роботи з нерозміченими даними.",
        "Порівнює CNN з базовою моделлю CLIP zero-shot.",
        "Має веб-демо: Користувач завантажує фото листка й отримує прогноз."
      ],
      role: "ML та аналіз даних, дослідницька частина, backend веб-демо і фінальна презентація.",
      result: "Найкраща модель: F1 0.96, ROC-AUC 0.99, PR-AUC 0.99, accuracy 0.95, precision 0.97, recall 0.96. CLIP zero-shot показав accuracy 0.71 і weighted F1 близько 0.73, тож спеціально донавчена модель була значно кращою для цієї задачі.",
      videos: ["Демо-відео"],
      captions: ["Технології та приклади з датасету.", "Порівняння моделей.", "Графіки навчання та ROC/PR-криві для базової моделі.", "Confusion matrix для Model v1 і Model v2.", "Confusion matrix з репозиторію."]
    },
    "bestauction": {
      subtitle: "Full-stack платформа онлайн-аукціонів",
      short: "Онлайн-аукціон з backend на ASP.NET Core і frontend на React. Ставки, резервування балансу й автоматичне повернення коштів.",
      about: ["BestAuction - full-stack платформа онлайн-аукціонів. Я зробив і backend на ASP.NET Core, і frontend на React, а також проєкт з автоматичними тестами в тому самому репозиторії."],
      features: [
        "Транзакційні ставки з мінімальним кроком, резервуванням балансу й автоматичним поверненням коштів.",
        "JWT-автентифікація з хешуванням паролів PBKDF2.",
        "Керувати лотом може тільки його власник. Адмін-сторінки для категорій і зображень.",
        "Публічний каталог з пагінацією, пошуком і фільтрами за категорією та статусом.",
        "Swagger з підтримкою JWT, health endpoint і автоматичні міграції.",
        "Перевірки якості коду в SonarCloud.",
        "Підготовлена гібридна схема розрахунків і блокчейн-модуль для майбутніх аукціонів на смарт-контрактах."
      ]
    },
    "steamclone": {
      subtitle: "Ігрова платформа",
      short: "Клон ігрової платформи Steam: REST API на ASP.NET Core з трьома шарами і frontend на React.",
      about: [
        "Full-stack клон ігрової платформи Steam.",
        "Backend - це REST API на ASP.NET Core з тришаровою архітектурою (API / BLL / DAL), Entity Framework Core, PostgreSQL, міграціями, документацією Swagger і автоматичним seed-заповненням бази.",
        "Frontend зроблений на React і Vite з Material UI, Redux Toolkit, React Router та Axios."
      ]
    },
    "fastapi-services": {
      subtitle: "Сервіси на FastAPI",
      short: "Монорепозиторій з п'яти сервісів на FastAPI: від рецептів і електронних книг до SmartLab Inventory API для лабораторних компонентів.",
      about: [
        "Монорепозиторій з п'ятьма навчальними backend-проєктами на FastAPI: Рецепти й кухні, електронні книги, кіностудії, актори й фільми, а також SmartLab Inventory API для обліку лабораторних компонентів.",
        "Кожен проєкт має моделі, DTO, repository- і service-шари, міграції Alembic, seed-скрипти й тестові HTTP-запити для ручної перевірки API."
      ]
    },
    "telegram-bot": {
      title: "Telegram-бот каталогу ігор",
      subtitle: "Бот поверх сервісу на FastAPI",
      short: "Telegram-бот для каталогу ігор: Перегляд ігор, студій і платформ, редагування через inline-кнопки та фільтри.",
      about: ["Бот і backend у межах репозиторію PythonBackendAlembic. Поєднує API каталогу ігор на FastAPI з Telegram-ботом на aiogram."],
      features: [
        "Перегляд ігор, студій і платформ.",
        "Створення, редагування й видалення записів через inline-кнопки.",
        "Фільтри за жанром, рейтингом, студією, платформою й доступністю, а також пошук.",
        "Статистика за жанрами та віковими рейтингами."
      ]
    },
    "travelukraine": {
      subtitle: "Туристичний веб-застосунок",
      short: "Django-застосунок про туристичні місця України. Працює в Docker і розгорнутий на Azure App Service.",
      about: [
        "Веб-застосунок для перегляду туристичних місць України. Кожне місце має назву, опис, регіон, зображення, рекомендовану тривалість відпочинку та сезон.",
        "У застосунку є сторінки списку, деталей і пошуку, а також CRUD-інтерфейс для створення, редагування й видалення місць. Проєкт контейнеризований через Docker, запускається через Gunicorn і розгорнутий на Azure App Service."
      ],
      captions: ["Головна сторінка live-сайту.", "Список туристичних місць."]
    },
    "diasens": {
      subtitle: "Сайт продукту",
      short: "Адаптивний сайт для продукту безперервного моніторингу глюкози: Сторінки продукту, сторінка замовлення та інструкція зі встановлення сенсора.",
      about: [
        "Frontend-сайт для продажу продукту SIBIONICS/Diasens для безперервного моніторингу рівня глюкози. Він був опублікований на реальному домені.",
        "Я виконав повний цикл frontend-роботи: Структуру сторінок, верстку, адаптацію, навігацію, наповнення, продуктові блоки, сторінку замовлення та інструкції зі встановлення сенсора з вбудованими відео."
      ],
      captions: ["Головна сторінка.", "Сторінка про продукт.", "Інструкції зі встановлення сенсора."]
    },
    "memory-card-game": {
      subtitle: "Браузерна гра",
      short: "Браузерна гра на пам'ять з таймером. Опублікована на GitHub Pages; за неї я отримав грант $15 від Hack Club Summer of Making 2025.",
      about: [
        "Інтерактивна браузерна гра на пам'ять. Гравець відкриває картки й шукає пари логотипів. Є таймер, вибір складності та меню.",
        "Я зробив її для Hack Club Summer of Making 2025 і опублікував на GitHub Pages. За цей проєкт я отримав грант $15."
      ],
      captions: ["Ігрове поле в live-демо.", "Головне меню.", "Сторінка проєкту на Hack Club Summer of Making."]
    },
    "react-exam-cars": {
      subtitle: "Каталог автомобілів",
      short: "Каталог автомобілів на React з фільтрами за виробником, роком, кольором, об'ємом двигуна й ціною, сторінками деталей і CRUD.",
      about: [
        "React-застосунок для роботи з каталогом автомобілів. Можна переглядати список авто, фільтрувати його за виробником, роком, кольором, об'ємом двигуна та ціною, відкривати сторінку деталей, а також додавати, редагувати й видаляти записи.",
        "Дані для окремих виробників можна завантажувати окремо. Стан каталогу зберігається в браузері через localStorage."
      ],
      captions: ["Каталог авто з фільтрами, картками та CRUD-кнопками."]
    },
    "rx5808": {
      title: "Спектральний аналізатор RX5808 5.8 ГГц",
      subtitle: "Особистий проєкт, 6 місяців",
      short: "Моя власна чотиришарова друкована плата з RF-приймачем і Python-програма, яка показує рівень сигналу (RSSI) в реальному часі.",
      about: [
        "Апаратно-програмний комплекс для прийому та аналізу аналогового FPV-відеосигналу в діапазоні 5.8 ГГц. Поєднує власну друковану плату, RF-модуль RX5808, мікроконтролер ATmega328P, систему живлення та Python-інтерфейс для моніторингу RSSI в реальному часі.",
        "Плату я спроєктував у KiCad і замовив через JLCPCB."
      ],
      features: [
        "Приймає аналоговий FPV-сигнал 5.8 ГГц через RX5808 і працює з FPV-каналами різних band-груп.",
        "Зчитує RSSI й показує рівень сигналу в реальному часі.",
        "Чотиришарова плата з окремими зонами RF, MCU, USB/UART і живлення.",
        "Контролер заряду BQ25703A (I2C), USB-C, USB-UART CP2102N і роз'єм антени SMA.",
        "Прошивка на C/C++ для вибору каналу (SPI), зчитування RSSI через ADC і serial-логування."
      ],
      role: "Я спроєктував схему й PCB-layout, підготував BOM і production-файли, замовив плату, написав прошивку та десктопний аналізатор.",
      result: "Десктопний аналізатор стабільно виявляє сигнал на Band F, канал 7 (5860 МГц).",
      captions: ["3D-рендер передньої сторони плати.", "3D-рендер задньої сторони плати.", "PCB-layout з трасуванням і розміщенням компонентів.", "Схема RF-блоку.", "MCU-блок на ATmega328P.", "Схема блоку живлення.", "Вікно RSSI з низьким сигналом.", "Стабільний сигнал на Band F, канал 7, 5860 МГц.", "Serial-лог з частотою, каналом і RSSI."]
    },
    "esp32-radar": {
      title: "Веб-радар на ESP32",
      subtitle: "Робочий фізичний прототип",
      short: "Ультразвуковий датчик на сервоприводі сканує сектор і передає відстань і кут у браузер через WiFi та WebSocket.",
      about: [
        "Embedded-прототип радара на ESP32 з ультразвуковим датчиком HC-SR04 і сервомотором. Пристрій сканує простір, вимірює відстань до об'єктів і передає дані в браузер через WebSocket.",
        "Веб-інтерфейс у реальному часі показує радарну візуалізацію, зони виявлення, історію сканування та heatmap. Встановлювати десктопну програму не потрібно."
      ],
      features: [
        "Сканує сектор сервоприводом і вимірює відстань датчиком HC-SR04.",
        "Працює через WiFi в режимі AP або STA.",
        "Вимірювання відстані через переривання, медіанна фільтрація та неблокуючий цикл сканування.",
        "Веб-інтерфейс з LittleFS: Радар на canvas, попередження про близькі об'єкти, історія сканування та heatmap.",
        "3D-модель корпусу."
      ],
      videos: ["Відео 1", "Відео 2"],
      captions: ["Тестування пристрою разом з веб-інтерфейсом.", "Готовий прототип у корпусі.", "Ультразвуковий датчик на сервоприводі.", "Інтерфейс радара з близьким об'єктом.", "Інтерфейс радара без об'єктів.", "Історія сканування з точками виявлення.", "Схема підключення ESP32, HC-SR04, сервоприводу та живлення.", "3D-модель корпусу.", "3D-модель верхніх елементів."]
    },
    "ir-robot": {
      title: "Автономний IR-робот Ping-Pong",
      subtitle: "Платформа на механум-колесах",
      short: "Робот на Arduino з чотирма моторами й механум-колесами, який реагує на інфрачервоні датчики перешкод.",
      about: ["Автономний робот на Arduino UNO з 4 мотор-редукторами, механум-колесами, Motor Shield L293D і логікою руху за сигналами інфрачервоних датчиків перешкод. Датчики випромінюють інфрачервоний сигнал і зчитують його відбиття, тому робот може реагувати на межі й перешкоди."],
      features: [
        "Керування швидкістю через PWM з плавним розгоном і експоненціальним гальмуванням.",
        "Зміна напрямку тільки після повної зупинки.",
        "Автоматичний від'їзд убік у STOP-ситуації."
      ],
      captions: ["Архітектура.", "Обладнання.", "Керування рухом.", "Код і схема."]
    },
    "bluetooth-robot": {
      title: "Bluetooth-робот на омні-колесах",
      subtitle: "Наступна версія IR-робота",
      short: "Я переробив IR-робота на робота з керуванням через Bluetooth: Рух по діагоналі, фари, звуковий сигнал і захист від зіткнень.",
      about: ["Наступна версія роботизованої платформи. Я переробив пінг-понг робота на робота, яким керують через Bluetooth."],
      features: [
        "Ручне керування: Вперед, назад, вліво, вправо та по діагоналі.",
        "Зміна швидкості, передні й задні фари та звуковий сигнал.",
        "Контроль напруги батареї.",
        "Захист від зіткнень передніми й задніми датчиками перешкод."
      ],
      videos: ["Демо-відео"],
      captions: ["Робот з механум-колесами, датчиками й живленням.", "Вигляд зверху."]
    },
    "led-tetris": {
      title: "Tetris-консоль на LED-матрицях",
      subtitle: "Фізична ігрова консоль",
      short: "Консоль Tetris на Arduino UNO з кількома LED-матрицями, джойстиком, звуком і власним корпусом.",
      about: [
        "Фізична Tetris-консоль на Arduino UNO та LED-матрицях. Код на C++ має окремі модулі для ігрового поля, блоків, renderer, дисплея, введення та звуку.",
        "Гравець керує джойстиком. Окремо я змоделював корпус для електроніки, дисплея, зумера й елементів керування."
      ],
      videos: ["Демо-відео"],
      captions: ["Hardware-тест LED-матриці та корпусу.", "3D-модель корпусу.", "Корпус зсередини."]
    },
    "imu-stabilizer": {
      title: "Стабілізаційна платформа на IMU",
      subtitle: "Стабілізатор на три осі",
      short: "Стабілізатор на три осі на Arduino та MPU6050, який за даними quaternion і yaw/pitch/roll керує трьома сервоприводами.",
      about: [
        "Прототип стабілізатора на Arduino, MPU6050 і трьох сервоприводах. Система зчитує орієнтацію через MPU6050 DMP, отримує дані quaternion і yaw/pitch/roll, згладжує значення та керує сервоприводами по трьох осях.",
        "Я додав захист від зависання шини I2C (timeout), бо шум від сервоприводів інколи вішав шину."
      ],
      videos: ["Демо-відео"],
      captions: ["Прототип з MPU6050, сервоприводами та serial-виводом."]
    },
    "esp32-thermostat": {
      title: "Веб-термостат на ESP32",
      subtitle: "Температура та вологість",
      short: "Вбудований веб-сервер на ESP32, який зчитує температуру й вологість і вмикає реле за цільовою температурою.",
      about: ["Вбудований веб-сервер на ESP32 для моніторингу температури та вологості через DHT11 і керування реле за цільовою температурою."],
      features: [
        "Веб-інтерфейс працює на самому ESP32.",
        "JSON API: /readings повертає дані, /set-target задає цільову температуру.",
        "Автоматично перемикає реле залежно від поточної температури.",
        "Якщо підключитися до WiFi не вдається, пристрій запускає власну точку доступу."
      ],
      videos: ["Демо-відео"]
    },
    "turtle-robot": {
      title: "Концепт біоміметичного робота-черепахи",
      date: "квіт. - серп. 2025",
      short: "Як лідер команди, я працював над концептом робота для спостереження за європейською болотною черепахою, рідкісним червонокнижним видом, у природі.",
      about: [
        "Reuse Science School 2025 - освітній науковий проєкт для молоді про те, як робити дослідження з уже наявними даними та відкритими джерелами за підтримки менторів. Я пройшов онлайн-частину, взяв участь у фінальному етапі й був лідером своєї дослідницької команди.",
        "Наша команда розробила концепт біоміметичного робота для спостереження за європейською болотною черепахою. Робот мав би плавати поруч із черепахами, допомагати дослідникам спостерігати за ними, збирати дані про середовище й виявляти можливі загрози, при цьому якомога менше турбуючи тварин.",
        "План передбачав камери, тепловізор, GPS, LiDAR/IMU, сенсори температури, вологості та якості води і бездротову передачу даних. Ми представили постер проєкту на Reuse Science Conference 2025."
      ],
      role: "Лідер команди.",
      captions: ["Постер нашої команди на Reuse Science Conference 2025.", "Сертифікат за фінальний етап.", "Сертифікат за онлайн-частину."]
    }
  },

  education: [
    { school: "Національний університет «Острозька академія»", degree: "Бакалавр, «Комп'ютерні науки», освітня програма «Робототехніка та машинне навчання»", place: "Острог, Україна", dates: "вер. 2024 - черв. 2028 (очікувано)" },
    { school: "Комп'ютерна академія IT Step", degree: "Професійна комп'ютерна освіта, розробка програмного забезпечення", place: "Рівне, Україна", dates: "груд. 2024 - груд. 2026 (очікувано)" }
  ],

  events: [
    { org: "Острозька академія", date: "січ. 2026", note: "Зимова школа з машинного навчання у форматі хакатону. Командний проєкт." },
    { org: "Київська школа економіки та ГО «ГМО»", date: "жовт. 2026", note: "Учасник фінального етапу в Тернополі." },
    { date: "квіт. - серп. 2025", note: "Лідер дослідницької команди. Постер на конференції." },
    { note: "Грант $15 за MemoryCardGame." },
    { org: "Модуль Жана Моне програми Erasmus+, Острозька академія", date: "квіт. 2024", note: "Учасник." }
  ],

  courses: [
    { date: "лип. 2026", note: "Оцінка 100%" },
    { date: "серп. 2026", note: "18 годин" },
    { date: "серп. 2026", note: "3 години" },
    { date: "трав. 2025", note: "Бейдж" },
    { title: "Технології Artificial Intelligence в розробці програмного забезпечення", date: "лист. 2024", note: "44 години" },
    { date: "лют. 2026", note: "2 години" },
    { date: "бер. 2026", note: "4 години" },
    { date: "бер. 2026", note: "4 години" },
    { date: "квіт. 2026", note: "4 години" },
    { date: "серп. 2026", note: "7 годин" },
    { title: "Основи backend-розробки на Python з акцентом на цифрову доступність", org: "ГО «Практика інноваційного досвіду»", date: "лип. 2025", note: "Ознайомчий тренінг" },
    { date: "квіт. 2025", note: "Курс" },
    { date: "серп. 2026", note: "Сертифікація" },
    { title: "SMM: Фундамент", date: "жовт. 2023", note: "Онлайн-курс" }
  ],
  courseGroups: { ml: "Машинне навчання та ШІ", dev: "Розробка ПЗ та бази даних", other: "Інше" },

  skillGroups: [
    { label: "Програмування" },
    { label: "Машинне навчання та комп'ютерний зір", more: ["Transfer learning", "Fine-tuning", "Pseudo-labeling", "Оцінювання моделей (F1, ROC/PR, confusion matrix)"] },
    { label: "Backend" },
    { label: "Frontend" },
    { label: "Дані та DevOps" },
    { label: "Вбудовані системи та електроніка", more: ["4-шарова PCB", "SPI", "I2C", "UART", "ADC", "PWM", "Переривання"] }
  ],
  skillNames: { restapi: "REST API" },
  languages: [
    { name: "Українська", level: "Рідна" },
    { name: "Англійська", level: "Intermediate (B1+), вивчаю до рівня B2" }
  ],
  beyond: [
    { title: "Волейбол", text: "Граю у волейбол з 2017 року. У сезоні 2025-26 я капітан команди в Другій лізі України. Також допомагав організовувати місцеві турніри." },
    { title: "Волонтерство", text: "З травня по серпень 2025 року я як волонтер зробив сайт для грантового проєкту «Data Analytics Bootcamp for Developers»." }
  ],

  repos: {
    "nykleban/rx5808-video-receiver": "Приймач FPV 5.8 ГГц і аналізатор RSSI: Плата в KiCad, прошивка та Python-програма.",
    "anbgou/ml_week": "Командний проєкт з ML WEEK 2026: Класифікація хвороб рослин на ResNet-18.",
    "nykleban/ESP32-WEB-Radar-System": "Радар на ESP32 з ультразвуковим датчиком і веб-інтерфейсом у реальному часі.",
    "Project-Organization-2026/Auction-react-aspnet": "BestAuction: Онлайн-аукціон на ASP.NET Core і React.",
    "nykleban/SteamClone": "Ігрова платформа на зразок Steam: API на ASP.NET Core і frontend на React.",
    "nykleban/PythonBackendAlembic": "П'ять сервісів на FastAPI і Telegram-бот каталогу ігор.",
    "nykleban/TravelUkraine_Django": "Django-застосунок про туристичні місця України, розгорнутий на Azure.",
    "nykleban/ArduinoLabs": "Лабораторні на Arduino та ESP32: Bluetooth-робот, LED Tetris, IMU-стабілізатор, термостат.",
    "nykleban/Ping-Pong-robot": "Автономний робот на механум-колесах з IR-датчиками перешкод.",
    "nykleban/MemoryCardGame": "Браузерна гра на пам'ять з таймером, опублікована на GitHub Pages.",
    "nykleban/ReactExamCars": "Каталог авто на React з фільтрами та CRUD."
  },

  cv: {
    location: "Острог, Україна",
    interests: "Комп'ютерний зір, навчання з малою кількістю розмічених даних, машинне навчання для робототехніки та сигналів сенсорів.",
    sections: [
      { title: "Освіта", items: [
        { title: "Національний університет «Острозька академія», Україна", date: "вер. 2024 - черв. 2028 (очікувано)",
          sub: "Бакалавр, «Комп'ютерні науки», освітня програма «Робототехніка та машинне навчання» · 3 курс",
          points: ["Середній бал: 92.2 / 100 (1-2 курси, 120 кредитів ECTS).",
            "Профільні дисципліни: Основи математики для машинного навчання (92), Теорія ймовірностей та математична статистика (93), Дискретна математика (92), Основи алгоритмізації (99), Реляційні та нереляційні бази даних (99), Веброзробка на Python (100), Основи робототехніки та сучасної електроніки (98), Цифрова електроніка і робототехніка (97)."] },
        { title: "Комп'ютерна академія IT Step, Рівне, Україна", date: "груд. 2024 - груд. 2026 (очікувано)",
          sub: "Професійна комп'ютерна освіта, розробка програмного забезпечення",
          points: ["Найвищі оцінки (12/12) на всіх іспитах дотепер: C#/.NET, ASP.NET Core, EF Core / ADO.NET / Dapper, React, JavaScript, Python, C++, теорія баз даних, мережеве та системне програмування, HTML/CSS."] }
      ] },
      { title: "Машинне навчання та комп'ютерний зір", items: [
        { title: "Класифікація хвороб рослин - зимова школа ML WEEK 2026 (командний проєкт)", date: "січ. 2026",
          points: ["Задача: Класифікувати фото листя на здорове та хворе, коли розмічених зображень мало, а нерозмічених багато (реальний аграрний кейс).",
            "Ми донавчили ResNet-18, попередньо натреновану на ImageNet (transfer learning), використали pseudo-labeling для навчання на нерозмічених зображеннях і підібрали поріг рішення на валідаційній вибірці. Також застосовували аугментацію зображень і балансування класів.",
            "Найкраща модель: F1 0.96, ROC-AUC 0.99, PR-AUC 0.99, accuracy 0.95, precision 0.97, recall 0.96. Ми оцінювали її за ROC/PR-кривими та confusion matrix і порівнювали базову модель з покращеною.",
            "Порівняли з CLIP zero-shot (accuracy 0.71, weighted F1 близько 0.73): Донавчена модель була значно кращою для цієї задачі.",
            "Зробили веб-демо: Користувач завантажує фото листка й отримує прогноз.",
            "Моя роль: ML та аналіз даних, дослідницька частина, backend веб-демо і фінальна презентація."] },
        { title: "Курси з ML та ШІ", date: "2024 - 2026",
          points: ["OpenCV Bootcamp, OpenCV University (оцінка 100%, лип. 2026) · Deep Learning in Python, DataCamp (18 год, серп. 2026) · Machine Learning Crash Course: Linear Regression, Google (трав. 2025) · Технології Artificial Intelligence в розробці ПЗ, IT Step (44 год, лист. 2024)."] }
      ] },
      { title: "Дослідницькі програми", items: [
        { title: "Reuse Science School and Conference 2025 (EU4Youth) - лідер дослідницької команди", date: "квіт. - серп. 2025",
          points: ["Керував студентською командою в менторській програмі про те, як робити дослідження з наявними даними та відкритими джерелами.",
            "Наша команда розробила концепт біоміметичного робота для спостереження за європейською болотною черепахою, рідкісним червонокнижним видом. Робот мав би використовувати камери, тепловізор, GPS, LiDAR/IMU, сенсори температури, вологості та якості води й бездротово передавати дані.",
            "Представив постер проєкту на Reuse Science Conference 2025."] },
        { title: "Reuse Science School 2026 (Київська школа економіки та ГО «ГМО») - учасник фінального етапу", date: "жовт. 2026" }
      ] },
      { title: "Розробка програмного забезпечення", items: [
        { title: "BestAuction - full-stack платформа онлайн-аукціонів",
          points: ["Зробив і backend на ASP.NET Core, і frontend на React, а також проєкт з автоматичними тестами в тому самому репозиторії.",
            "Транзакційні ставки з мінімальним кроком, резервуванням балансу й автоматичним поверненням коштів.",
            "JWT-автентифікація з хешуванням паролів PBKDF2; керування лотом тільки власником; адміністрування категорій і зображень.",
            "Публічний каталог з пагінацією, пошуком і фільтрами за категорією та статусом; Swagger з підтримкою JWT, health endpoint і автоматичні міграції.",
            "Перевірки якості в SonarCloud; підготовлена гібридна схема розрахунків і блокчейн-модуль для майбутніх аукціонів на смарт-контрактах."] },
        { title: "SteamClone - ігрова платформа",
          points: ["REST API з тришаровою архітектурою (API / BLL / DAL), міграціями EF Core, автоматичними seed-даними та документацією Swagger.",
            "Frontend на React + Vite з Material UI, Redux Toolkit, React Router і Axios."] },
        { title: "PythonBackendAlembic - сервіси на FastAPI",
          points: ["Монорепозиторій з п'яти сервісів на FastAPI: Рецепти й кухні, електронні книги, кіностудії, актори й фільми, а також SmartLab Inventory API для лабораторних компонентів.",
            "Моделі, DTO, repository/service-шари, міграції Alembic, seed-скрипти й тестові HTTP-файли для ручної перевірки API."] },
        { title: "Telegram-бот каталогу ігор",
          points: ["Telegram-бот поверх каталогу ігор на FastAPI: Перегляд ігор, студій і платформ; CRUD через inline-кнопки.",
            "Фільтри за жанром, рейтингом, студією, платформою й доступністю, пошук і статистика за жанрами та віковими рейтингами."] },
        { title: "TravelUkraine - туристичний веб-застосунок",
          points: ["Сторінки списку, деталей і пошуку та CRUD-інтерфейс для туристичних місць (регіон, зображення, сезон, рекомендована тривалість).",
            "Контейнеризований через Docker, працює на Gunicorn і розгорнутий на Azure App Service."] },
        { title: "Diasens - сайт продукту",
          points: ["Зробив повністю адаптивний frontend для продукту безперервного моніторингу глюкози: Структура сторінок, навігація, сторінки продукту, сторінка замовлення, інструкція зі встановлення сенсора та вбудовані відео."] },
        { title: "Менші frontend-проєкти",
          points: ["ReactExamCars (React, Redux Toolkit, React Router, Bootstrap): Каталог авто з фільтрами за виробником, роком, кольором, об'ємом двигуна й ціною; сторінки деталей, CRUD і localStorage.",
            "MemoryCardGame (JavaScript, CSS-анімації): Браузерна гра на пам'ять з таймером, опублікована на GitHub Pages; отримала грант $15 від Hack Club Summer of Making 2025."] }
      ] },
      { title: "Електроніка, вбудовані системи та обробка сигналів", items: [
        { title: "Спектральний аналізатор RX5808 5.8 ГГц - особистий проєкт (6 місяців)",
          points: ["Спроєктував схему й чотиришарову плату в KiCad з окремими зонами RF, MCU, USB/UART і живлення; підготував BOM і production-файли та замовив плату в JLCPCB.",
            "Інтегрував приймач RX5808 (налаштування через SPI), ATmega328P (16 МГц), контролер заряду BQ25703A (I2C), USB-C, USB-UART CP2102N і роз'єм антени SMA.",
            "Написав прошивку на C/C++ для вибору каналу, зчитування RSSI через ADC і serial-логування.",
            "Зробив десктопний аналізатор на Python, який будує графік RSSI в реальному часі; він виявляє стабільний сигнал на Band F, канал 7 (5860 МГц)."] },
        { title: "Веб-радар на ESP32", sub: "ESP32, HC-SR04, сервопривід, PlatformIO, ESPAsyncWebServer, WebSocket, LittleFS",
          points: ["Робочий фізичний прототип: Ультразвуковий датчик на сервоприводі сканує сектор і передає відстань і кут у браузер через WiFi (AP/STA) та WebSocket.",
            "Вимірювання відстані через переривання, медіанна фільтрація та неблокуючий цикл сканування.",
            "Веб-інтерфейс з LittleFS: Радар на canvas, попередження про близькі об'єкти, історія сканування та heatmap; 3D-модель корпусу."] },
        { title: "Стабілізаційна платформа на IMU", sub: "Arduino, MPU6050 (DMP), I2C, сервоприводи",
          points: ["Стабілізатор на три осі, який керується даними quaternion і yaw/pitch/roll з MPU6050 зі згладжуванням сигналу.",
            "Додав захист від зависання шини I2C (timeout), яке спричиняв шум від сервоприводів."] },
        { title: "Роботи на механум-колесах: Автономний IR-робот і Bluetooth-робот", sub: "Arduino UNO, motor shield L293D, 4 DC-мотори, механум-колеса, IR-датчики, Bluetooth",
          points: ["Автономна платформа з чотирма моторами, яка реагує на IR-датчики перешкод, з PWM-керуванням швидкістю, плавним розгоном, експоненціальним гальмуванням і автоматичним від'їздом убік.",
            "Переробив її на робота з керуванням через Bluetooth: Рух по діагоналі, зміна швидкості, фари, зумер, контроль напруги батареї та захист від зіткнень спереду й ззаду."] },
        { title: "Інші embedded-проєкти",
          points: ["Веб-термостат на ESP32 (ESP32, DHT11, реле): Вбудований веб-сервер з JSON API (/readings, /set-target), керування реле за цільовою температурою та власна точка доступу, якщо WiFi недоступний.",
            "Tetris-консоль на LED-матрицях (Arduino UNO, C++, PlatformIO): Компонентна архітектура (поле, renderer, дисплей, введення, звук), керування джойстиком, кілька LED-матриць і власний корпус."] }
      ] },
      { title: "Інші курси", items: [
        { points: ["DataCamp: Introduction to SQL, Intermediate SQL, Joining Data in SQL, Introduction to NoSQL (лют. - квіт. 2026); Git Fundamentals (7 год, серп. 2026) · ITVDN: JavaScript Starter (квіт. 2025) · Тренінг з Python backend і цифрової доступності (2025)."] }
      ] },
      { title: "Навички", items: [
        { points: ["Програмування: Python, C/C++, C#, JavaScript, SQL",
          "ML і комп'ютерний зір: PyTorch, transfer learning, fine-tuning, pseudo-labeling, оцінювання моделей (F1, ROC/PR, confusion matrix), OpenCV, NumPy, Jupyter",
          "Backend: ASP.NET Core, Entity Framework Core, FastAPI, Django, SQLAlchemy, Alembic, REST API, JWT, Swagger/OpenAPI",
          "Frontend: React, Redux Toolkit, Vite, Material UI, Bootstrap, HTML5/CSS3",
          "Дані та DevOps: PostgreSQL, SQLite, основи NoSQL, Git/GitHub, Docker, Docker Compose, Azure App Service, SonarCloud, Gunicorn",
          "Вбудовані системи та електроніка: ESP32, ATmega328P, Arduino, PlatformIO, KiCad (4-шарова PCB), SPI, I2C, UART, ADC, PWM, переривання, WiFi, WebSocket, Bluetooth; інструменти на PyQt5",
          "Мови: Українська (рідна), англійська (Intermediate, B1+; вивчаю до рівня B2)"] }
      ] },
      { title: "Інше", items: [
        { points: ["Волонтер-веброзробник для грантового проєкту «Data Analytics Bootcamp for Developers» (трав. - серп. 2025): Зробив сайт проєкту.",
          "Волейбол з 2017 року: Капітан команди в Другій лізі України (сезон 2025-26)."] }
      ] },
      { title: "Бажана роль", items: [
        { points: ["Шукаю роль research engineer у машинному навчанні або комп'ютерному зорі. Також із задоволенням працюватиму software engineer або інженером у hardware та embedded-проєктах, бо ці напрями мені теж дуже цікаві."] }
      ] }
    ]
  }
};

/* Puts the Ukrainian texts into the data from data.js (runs before the page is drawn) */
function localizeData() {
  document.documentElement.lang = LANG === "uk" ? "uk" : "en";
  if (LANG !== "uk") return;
  const set = (target, src) => { if (target && src) Object.keys(src).forEach(k => { if (src[k] !== undefined) target[k] = src[k]; }); };

  set(PROFILE, UK.profile);
  ABOUT.splice(0, ABOUT.length, ...UK.about);
  HIGHLIGHTS.splice(0, HIGHLIGHTS.length, ...UK.highlights);
  CATEGORIES.forEach(c => { if (UK.categories[c.id]) c.label = UK.categories[c.id]; });

  PROJECTS.forEach(p => {
    const u = UK.projects[p.id];
    if (!u) return;
    ["title", "subtitle", "date", "short", "about", "features", "role", "result"].forEach(k => { if (u[k] !== undefined) p[k] = u[k]; });
    (u.captions || []).forEach((c, i) => { if (p.images[i]) p.images[i].caption = c; });
    (u.videos || []).forEach((l, i) => { if (p.links.videos && p.links.videos[i]) p.links.videos[i].label = l; });
  });

  EDUCATION.forEach((e, i) => set(e, UK.education[i]));
  EVENTS.forEach((e, i) => set(e, UK.events[i]));
  COURSES.forEach((c, i) => set(c, UK.courses[i]));
  COURSE_GROUPS.forEach(g => { if (UK.courseGroups[g.id]) g.label = UK.courseGroups[g.id]; });
  SKILL_GROUPS.forEach((g, i) => set(g, UK.skillGroups[i]));
  set(SKILLS, UK.skillNames);
  LANGUAGES.forEach((l, i) => set(l, UK.languages[i]));
  BEYOND.forEach((b, i) => set(b, UK.beyond[i]));
  FEATURED_REPOS.forEach(r => { if (UK.repos[r.repo]) r.desc = UK.repos[r.repo]; });

  CV.location = UK.cv.location;
  CV.interests = UK.cv.interests;
  CV.sections.forEach((s, i) => {
    const u = UK.cv.sections[i];
    if (!u) return;
    s.title = u.title;
    s.items.forEach((it, j) => set(it, u.items[j]));
  });
}
