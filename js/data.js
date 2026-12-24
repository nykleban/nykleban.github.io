/*
  ALL SITE CONTENT LIVES IN THIS FILE.
  To change a text, a link or a photo, edit it here and save. No build step is needed.

  Project fields:
    id        - short name used in the address: project.html?id=...
    category  - ml | software | web | hardware | research
    team      - true for team projects (shows a "Team project" label)
    short     - 1-2 sentences for the card
    about     - paragraphs for the project page
    features  - list "What it does" (optional)
    role      - "My role" text (optional)
    result    - "Result" text (optional)
    tech      - skill ids (see SKILLS below) or plain text
    links     - github, live, drive, videos: [{label, url}], extra: [{label, url}]
               Leave a link out and its button is not shown.
    images    - [{src, caption}] - the first image is the card photo
*/

const PROFILE = {
  name: "Nazar Kleban",
  tagline: "Computer Science student (Robotics and Machine Learning) at Ostroh Academy, Ukraine.",
  email: "nykleban@gmail.com",
  github: "https://github.com/nykleban",
  githubUser: "nykleban",
  linkedin: "https://www.linkedin.com/in/nykleban/",
  telegram: "https://t.me/nykleban",
  telegramHandle: "@nykleban",
  instagram: "https://www.instagram.com/nykleban/",
  photo: "assets/img/profile.webp", // your photo; "assets/img/avatar.svg" = pixel boy
  photoCaption: "Ostroh, Ukraine",
  sideInfo: ["CS student · Robotics and ML", "Ostroh, Ukraine"],
  cv: "files/Nazar_Kleban_CV.pdf",
};

const ABOUT = [
  "I am a third-year Computer Science student at the National University of Ostroh Academy in Ukraine (study program Robotics and Machine Learning). At the same time I study Software Development at IT Step Computer Academy.",
];

/* Blocks under the photo. big = large word, text = the rest, to = section that opens on click,
   hot = green block, long = long thin block. {count} = number of projects */
const HIGHLIGHTS = [
  { big: "Winner", text: "Ideas Shield, a DeepTech hackathon in Lviv (Dec 2026)", to: "certificates", hot: true },
  { big: "3rd place", text: "and a team grant of 150,000 UAH in the Lviv City Council DefenceTech competition", to: "certificates", hot: true },
  { big: "{count} projects", text: "in ML, software, web and embedded systems", to: "projects" },
  { text: "Team project at ML WEEK 2026 (computer vision)", to: "certificates", long: true },
  { text: "Research team lead at Reuse Science School 2025", to: "certificates", long: true },
];

/* The first 3 filters stay on the first row, the rest go to the second row */
const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "hardware", label: "Hardware / Embedded / Robotics" },
  { id: "software", label: "Software Engineering" },
  { id: "ml", label: "Machine Learning / Computer Vision" },
  { id: "web", label: "Web / Frontend" },
  { id: "research", label: "Research" },
];

const DRIVE = {
  rx5808: "https://drive.google.com/drive/folders/1xwzUZn4_jitVzd4QIroIZWnJTRcP2XMP",
  radar: "https://drive.google.com/drive/folders/1PE-nDGWJ72uqw3smyLD-wWdpdvaJMAuh",
  mlweek: "https://drive.google.com/drive/folders/1qdY8dobNCwIJiwoAKC13VzNNphUDzn5O",
  backend: "https://drive.google.com/drive/folders/1S3aDXwFkZFnlIKRdHAgSuYxqEGANGRKI",
  web: "https://drive.google.com/drive/folders/1p_NzVuqT9B57EH3Khbr_BR08RHizan84",
  embedded: "https://drive.google.com/drive/folders/1CBiNAzw3LVZOoFj5dduYEotnpL61eOB-",
};

const P = "assets/img/projects/";
const S = "assets/img/screenshots/";

const PROJECTS = [
  /* ---------- Machine Learning / Computer Vision ---------- */
  {
    id: "plant-disease",
    title: "Plant Disease Classification",
    subtitle: "ML WEEK 2026 winter school",
    date: "Jan 2026",
    category: "ml",
    team: true,
    short: "A model that tells healthy leaves from sick leaves by photo. We had few labeled images and many unlabeled ones.",
    about: [
      "This is a team project from ML WEEK 2026, a winter school on machine learning in a hackathon format. It took place on 26-30 January 2026 at the National University of Ostroh Academy.",
      "The task was a real agricultural case: Classify leaf photos as healthy or sick when there are only a few labeled images and a large pool of unlabeled images.",
      "We built the full research pipeline in a Jupyter notebook. First we fixed the random seed and made a simple rule: The test set is never used for training, pseudo-labels or choosing the threshold. Then we checked the dataset, counted images in each class and looked at the class imbalance.",
      "The first model (v1) was an ImageNet-pretrained ResNet-18. We trained only the last layer first and then fine-tuned the last block. Next, v1 predicted labels for 5000 unlabeled images. We kept only confident predictions (for example 0.90 or higher), balanced them by class and added them to the training set. The second model (v2) learned from real and pseudo-labeled images, with a smaller weight for pseudo-labels and early stopping.",
      "We also tried CLIP in zero-shot mode with several text prompts and compared it with our CNN.",
    ],
    features: [
      "Classifies leaf images into two classes: healthy and sick.",
      "Chooses the decision threshold on the validation set to get the best F1-score.",
      "Uses pseudo-labeling to learn from 5000 unlabeled images.",
      "Compares Model v1 and Model v2 with ROC/PR curves and confusion matrices.",
      "Compares the CNN with a CLIP zero-shot baseline.",
      "Has a web demo: A user uploads a leaf photo and gets a prediction.",
    ],
    role: "ML and data analysis, the research part, the backend of the web demo and the final presentation.",
    result:
      "Best model: F1 0.96, ROC-AUC 0.99, PR-AUC 0.99, accuracy 0.95, precision 0.97, recall 0.96. The CLIP zero-shot baseline reached accuracy 0.71 and weighted F1 about 0.73, so the fine-tuned model was much better for this task.",
    tech: ["python", "pytorch", "jupyter", "nvidia", "ResNet-18", "CLIP", "Pseudo-labeling"],
    links: {
      github: "https://github.com/anbgou/ml_week",
      videos: [{ label: "Demo video", url: "https://drive.google.com/file/d/1RNUFdS_bP_ZuRhGJOYCZlX35wtzFPTpo/view" }],
      drive: DRIVE.mlweek,
    },
    images: [
      { src: P + "ml_week_technologies_and_dataset.webp", caption: "Technologies and examples from the dataset." },
      { src: P + "ml_week_model_metrics_table.webp", caption: "Comparison of the models." },
      { src: P + "ml_week_resnet_v1_training_curves.webp", caption: "Training curves and ROC/PR curves for the baseline." },
      { src: P + "ml_week_confusion_matrix_comparison.webp", caption: "Confusion matrices for Model v1 and Model v2." },
      { src: P + "ml_week_confusion_matrix_repo.webp", caption: "Confusion matrix from the repository.", whole: true },
    ],
  },

  /* ---------- Software Engineering ---------- */
  {
    id: "bestauction",
    title: "BestAuction",
    subtitle: "Full-stack online auction platform",
    category: "software",
    short: "An online auction with an ASP.NET Core backend and a React frontend. Bids, balance reservation and automatic refunds.",
    about: [
      "BestAuction is a full-stack online auction platform. I built both the ASP.NET Core backend and the React frontend, with an automated test project in the same repository.",
      "Users register and log in, create lots with images, place bids and follow their own lots. Money for a bid is reserved on the user's balance, and if somebody places a higher bid, the money goes back automatically. The balance is simulated, so users can top it up for testing.",
      "The backend has central error handling, CORS settings, Swagger with JWT support and a health endpoint. The database is PostgreSQL, and migrations run automatically. I also prepared a database schema and a blockchain module for future auctions with MetaMask and smart contracts.",
    ],
    features: [
      "Transactional bidding with minimum bid steps, balance reservation and automatic refunds.",
      "JWT registration and login with PBKDF2 password hashing.",
      "Only the owner can edit, delete or complete a lot.",
      "User profile, history of created lots and simulated balance top-ups.",
      "Public catalog with pagination, search and filters by category and status.",
      "Admin pages for categories and lot images.",
      "SonarCloud quality checks and an automated test project.",
    ],
    tech: ["csharp", "dotnetcore", "entityframeworkcore", "postgresql", "react", "docker", "jwt", "swagger", "sonarcloud"],
    links: { github: "https://github.com/Project-Organization-2026/Auction-react-aspnet" },
    images: [],
  },
  {
    id: "steamclone",
    title: "SteamClone",
    subtitle: "Game platform",
    category: "software",
    short: "A clone of the Steam game platform: ASP.NET Core REST API with three layers and a React frontend.",
    about: [
      "A full-stack clone of the Steam game platform.",
      "The backend is an ASP.NET Core REST API with a three-layer architecture: API, business logic (BLL) and data access (DAL). The data model has developers, games, genres and game images. A developer has many games, a game has many images, and games and genres are connected many-to-many.",
      "Data access uses a generic repository and separate repositories for games, developers, genres and images. On the first start, a seeder fills the database with 10 genres and 10 real game studios with their games, for example Rockstar Games, CD Projekt RED and Valve.",
      "The frontend uses React and Vite with Material UI, Redux Toolkit, React Router and Axios. It talks to the API, and CORS is set up for it.",
    ],
    features: [
      "REST API endpoints for games and genres, documented in Swagger.",
      "EF Core migrations and automatic seed data.",
      "Three-layer architecture with repositories.",
      "React frontend with Redux Toolkit state and React Router pages.",
    ],
    tech: ["csharp", "dotnetcore", "entityframeworkcore", "postgresql", "swagger", "react", "vitejs", "redux", "materialui", "axios"],
    links: { github: "https://github.com/nykleban/SteamClone" },
    images: [],
  },
  {
    id: "fastapi-services",
    title: "PythonBackendAlembic",
    subtitle: "FastAPI services",
    category: "software",
    short: "A monorepo of five FastAPI services, from recipes and e-books to a SmartLab inventory API for lab components.",
    about: [
      "A monorepo with my learning backend projects on FastAPI. Each folder is a separate service.",
      "The services are: cuisineLab (recipes and cuisines), lab6books (e-books), movieStudio (film studios, actors and films), SmartLab Inventory API (a list of lab components) and a game catalog that is used by my Telegram bot.",
      "Each project has SQLAlchemy models, Pydantic DTOs, repository and service layers, Alembic migrations, seed scripts with test data and HTTP files for manual API checks. The services run on Uvicorn with PostgreSQL.",
    ],
    features: [
      "Five separate FastAPI services in one repository.",
      "Repository and service layers between the API and the database.",
      "Database changes with Alembic migrations.",
      "Seed scripts and HTTP test files for quick checks.",
    ],
    tech: ["python", "fastapi", "sqlalchemy", "pydantic", "postgresql", "Alembic", "Uvicorn", "restapi"],
    links: { github: "https://github.com/nykleban/PythonBackendAlembic" },
    images: [],
  },
  {
    id: "telegram-bot",
    title: "Telegram Game Catalog Bot",
    subtitle: "Bot on top of a FastAPI service",
    category: "software",
    short: "A Telegram bot for a game catalog: browse games, studios and platforms, edit them with inline buttons and use filters.",
    about: [
      "A bot and backend project inside the PythonBackendAlembic repository. It connects a FastAPI game catalog API with a Telegram bot on aiogram.",
      "The user does not need to know the API: The bot shows menus and inline buttons, sends requests to the API and shows the answers as messages. The bot has commands like /start, /help, /list, /stats and /menu.",
    ],
    features: [
      "Browse games, studios and platforms.",
      "Create, edit and delete records with inline buttons.",
      "Filters by genre, rating, studio, platform and availability, and search.",
      "Statistics by genre and age rating.",
      "Menu and keyboard commands for quick navigation.",
    ],
    tech: ["python", "telegram", "fastapi", "sqlalchemy", "pydantic", "postgresql", "aiogram", "Alembic"],
    links: { github: "https://github.com/nykleban/PythonBackendAlembic/tree/main/tgBot" },
    images: [],
  },
  {
    id: "travelukraine",
    title: "TravelUkraine",
    subtitle: "Tourism web app",
    category: "software",
    short: "A Django web app about tourist places in Ukraine. It runs in Docker and is deployed to Azure App Service.",
    about: [
      "A web app for tourist places in Ukraine: Cities, castles, mountains, parks and other locations that are worth a visit.",
      "Each place has a name, a description, a region, a main image and a gallery of extra photos, a recommended length of stay and the best season (for example summer or any season). The home page has a slider with places and short blocks about cities, nature and history.",
      "Users can see the list of places, open a page with details and a gallery, search places by name and open a random place. They can also add places to favourites. The favourites list is saved in the user session, so no account is needed.",
      "For editing there is a separate admin panel where I can add, edit and delete places. The project is split into two Django apps: places and favourites.",
      "The app runs in Docker with Docker Compose. Gunicorn serves the app, WhiteNoise serves static files, and the site is deployed to Azure App Service.",
    ],
    features: [
      "Home page, list of places and a details page with a photo gallery.",
      'Search by name and a "random place" button.',
      "Favourites saved in the session: add and remove places.",
      "Admin panel with create, edit and delete forms.",
      "Docker, Gunicorn, WhiteNoise and deployment to Azure App Service.",
    ],
    tech: ["python", "django", "sqlite", "html5", "css3", "docker", "gunicorn", "azure", "WhiteNoise"],
    links: {
      github: "https://github.com/nykleban/TravelUkraine_Django",
      live: "https://travelukraineapp.azurewebsites.net/",
      drive: DRIVE.backend,
    },
    images: [
      { src: S + "travelukraine_home.webp", caption: "Home page of the live site." },
      { src: S + "travelukraine_places.webp", caption: "List of tourist places." },
    ],
  },

  /* ---------- Web / Frontend ---------- */
  {
    id: "diasens",
    title: "Diasens",
    subtitle: "Product website",
    category: "web",
    short: "A responsive website for a continuous glucose monitoring product: product pages, an order page and a sensor installation guide.",
    about: [
      "A frontend website for selling a SIBIONICS/Diasens product for continuous glucose monitoring. It was published on a real domain.",
      "The site has four main pages: the home page, a page about the product, an order page and a page with installation instructions for the sensor with embedded videos.",
      "I did the full frontend work: page structure, layout, responsive design for phones, navigation, content and product blocks.",
    ],
    tech: ["html5", "css3", "javascript", "bootstrap", "jquery"],
    links: { drive: DRIVE.web },
    images: [
      { src: P + "diasens_homepage.webp", caption: "Home page." },
      { src: P + "diasens_about_product.webp", caption: "Product page." },
      { src: P + "diasens_installation_instructions.webp", caption: "Sensor installation guide." },
    ],
  },
  {
    id: "memory-card-game",
    title: "MemoryCardGame",
    subtitle: "Browser game",
    category: "web",
    short: "A browser memory game with a timer. Published on GitHub Pages; it got a $15 grant from Hack Club Summer of Making 2025.",
    about: [
      "An interactive browser memory game. The player opens two cards at a time and looks for pairs of company logos. When the logos match, the cards stay open.",
      "The game has a main menu with a new game button, a difficulty setting, sound volume and a record. During the game there is a timer, and the player can go back to the menu at any time. Cards turn with a CSS animation, and the layout works on desktop and on phones.",
      "I made the game for Hack Club Summer of Making 2025 and published it on GitHub Pages. I received a $15 grant for this project.",
    ],
    tech: ["javascript", "html5", "css3", "CSS animations", "GitHub Pages"],
    links: {
      github: "https://github.com/nykleban/MemoryCardGame",
      live: "https://nykleban.github.io/MemoryCardGame/",
      drive: DRIVE.web,
      extra: [{ label: "Hack Club", url: "https://summer.hackclub.com/projects/9763" }],
    },
    images: [
      { src: S + "memorycardgame_board.webp", caption: "Game board in the live demo." },
      { src: S + "memorycardgame_menu.webp", caption: "Main menu." },
      { src: P + "memory_card_game_hackclub_project.webp", caption: "The project page on Hack Club Summer of Making." },
    ],
  },
  {
    id: "react-exam-cars",
    title: "ReactExamCars",
    subtitle: "Car catalog",
    category: "web",
    short: "A React car catalog with filters by maker, year, color, engine size and price, plus details pages and CRUD.",
    about: [
      "A React app for a car catalog. You can see a list of cars, filter it by maker, year, color, engine size and price, open a details page and add, edit or delete records.",
      "Cars for some makers (Tesla, Honda, Toyota, BMW) can be loaded from a public API. Some car details are generated randomly, and car photos come from Unsplash.",
      "The state of the catalog is kept with Redux Toolkit and saved in the browser with localStorage, so the data stays after a page reload. There is also a button to clear all cars.",
    ],
    tech: ["react", "redux", "reactrouter", "bootstrap", "javascript", "localStorage"],
    links: { github: "https://github.com/nykleban/ReactExamCars", drive: DRIVE.web },
    images: [{ src: P + "react_exam_cars_catalog_filters.webp", caption: "Car catalog with filters, cards and CRUD buttons." }],
  },

  /* ---------- Hardware / Embedded / Robotics ---------- */
  {
    id: "rx5808",
    title: "RX5808 5.8 GHz Spectral Analyzer",
    subtitle: "Personal project, 6 months",
    category: "hardware",
    short: "My own four-layer PCB with an RF receiver and a Python tool that shows the signal level (RSSI) in real time.",
    about: [
      "A hardware and software system to receive and analyze an analog FPV video signal in the 5.8 GHz band. It combines my own PCB, the RX5808 RF module, an ATmega328P microcontroller, a power system and a Python interface for real-time RSSI monitoring.",
      "I designed the board in KiCad as a four-layer PCB, 1.6 mm thick. The noisy switching power block with the BQ25703A charger is placed far from the analog RF receiver. RF, MCU, USB/UART and power parts have separate zones, and ground planes help to reduce noise for the analog measurements.",
      "The ATmega328P runs on a 16 MHz crystal. The firmware tunes the RX5808 to a channel over SPI, reads the RSSI level with the ADC, talks to the charger over I2C and prints band, channel, frequency and RSSI to the serial port.",
      "The desktop analyzer in Python reads this data and draws the signal level in real time, so I can compare the signal on different channels. For production I prepared the BOM, component positions, designators and an IPC netlist and ordered the board from JLCPCB.",
    ],
    features: [
      "Receives an analog 5.8 GHz FPV signal with the RX5808 and works with FPV channels from different bands.",
      "Reads RSSI and shows the signal level in real time.",
      "Four-layer PCB with separate RF, MCU, USB/UART and power-management zones.",
      "BQ25703A charge controller (I2C), HY2120 battery protection, current shunts, USB-C, CP2102N USB-UART and an SMA antenna connector.",
      "C/C++ firmware for channel selection (SPI), ADC-based RSSI reading and serial logging.",
      "Production package: BOM, positions, designators and IPC netlist.",
    ],
    role: "I designed the schematic and the PCB layout, prepared BOM and production files, ordered the board and wrote the firmware and the desktop analyzer.",
    result: "The desktop analyzer detects a stable signal on Band F, channel 7 (5860 MHz).",
    tech: ["kicad", "cplusplus", "python", "qt", "atmega", "SPI", "I2C", "UART", "pyqtgraph", "NumPy"],
    links: { github: "https://github.com/nykleban/rx5808-video-receiver", drive: DRIVE.rx5808 },
    images: [
      { src: P + "front_3d_view.webp", caption: "3D render of the front side of the board." },
      { src: P + "back_3d_view.webp", caption: "3D render of the back side of the board." },
      { src: P + "pcb.webp", caption: "PCB layout with traces and components." },
      { src: P + "rf_block_sch.webp", caption: "RF block schematic." },
      { src: P + "atmega328_block_sch.webp", caption: "MCU block on ATmega328P." },
      { src: P + "power_block_sch.webp", caption: "Power-management block schematic." },
      { src: P + "rx5808_rssi_realtime_low_signal.webp", caption: "RSSI window with a low signal." },
      { src: P + "rx5808_rssi_realtime_detected_signal.webp", caption: "Stable signal on Band F, channel 7, 5860 MHz." },
      { src: P + "rx5808_serial_rssi_log.webp", caption: "Serial log with frequency, channel and RSSI." },
    ],
  },
  {
    id: "esp32-radar",
    title: "ESP32 Web Radar System",
    subtitle: "Working physical prototype",
    category: "hardware",
    short: "A servo-mounted ultrasonic sensor scans a sector and sends distance and angle to a browser over WiFi and WebSocket.",
    about: [
      "An embedded radar prototype on ESP32 with an HC-SR04 ultrasonic sensor and an SG90/MG90S servo motor. The servo turns the sensor from 15 to 165 degrees, the sensor measures the distance to objects, and the ESP32 sends the data to a browser over WebSocket.",
      "The ESP32 works in two WiFi modes at the same time: It creates its own network that is always available and also connects to a home router. A web server on the ESP32 gives the page from the LittleFS file system, so no desktop program is needed. Several browsers can watch the radar at the same time.",
      "To make the measurements stable, I measure the echo with an interrupt instead of pulseIn, take three measurements at each angle and use a median filter to remove false hits. The scan loop does not block: The servo makes a step, waits a short time to stop shaking, and only then the sensor measures.",
      "The web interface draws the radar on a canvas with animation and works on phones too. Objects closer than 15 cm are shown in red, closer than 35 cm in orange, and others in green. The page also compares two sweeps to see moving objects and builds a heatmap of all detections.",
    ],
    features: [
      "Scans a 150 degree sector with a servo and measures distance with HC-SR04.",
      "WiFi in AP and STA modes at the same time.",
      "Interrupt-based measurement, median filtering and a non-blocking scan loop.",
      "Three detection zones with different colors and warnings.",
      "Motion tracking between sweeps and a heatmap of detections.",
      "Web interface from LittleFS for several browsers at once; 3D-modeled enclosure.",
    ],
    tech: ["espressif", "platformio", "arduino", "cplusplus", "javascript", "html5", "websocket", "LittleFS", "HC-SR04"],
    links: {
      github: "https://github.com/nykleban/ESP32-WEB-Radar-System",
      videos: [
        { label: "Video 1", url: "https://drive.google.com/file/d/17912ZoQ14buHXk8dufkBtyugsIIwtT4K/view" },
        { label: "Video 2", url: "https://drive.google.com/file/d/1qZF2V6vACU3J_5Rl1kC38B-_8maOcOMc/view" },
      ],
      drive: DRIVE.radar,
    },
    images: [
      { src: P + "esp32_radar_live_test_with_web_interface.webp", caption: "Testing the device with the web interface." },
      { src: P + "esp32_radar_assembled_device_front.webp", caption: "The finished prototype in its case." },
      { src: P + "esp32_radar_ultrasonic_sensor_closeup.webp", caption: "Ultrasonic sensor on the servo." },
      { src: P + "esp32_radar_warning_detection_view.webp", caption: "Radar interface with a close object." },
      { src: P + "esp32_radar_empty_scan_view.webp", caption: "Radar interface without objects." },
      { src: P + "esp32_radar_scan_history.webp", caption: "Scan history with detection points." },
      { src: P + "esp32_radar_wiring_schematic.webp", caption: "Wiring of ESP32, HC-SR04, servo and power." },
      { src: P + "esp32_radar_3d_case_view.webp", caption: "3D model of the case." },
      { src: P + "esp32_radar_3d_model_top_parts.webp", caption: "3D model of the top parts." },
    ],
  },
  {
    id: "ir-robot",
    title: "Autonomous IR Ping-Pong Robot",
    subtitle: "Mecanum-wheel platform",
    category: "hardware",
    short: "An Arduino robot with four motors and mecanum wheels that reacts to infrared obstacle sensors.",
    about: [
      "An autonomous robot on Arduino UNO with four gear motors, mecanum wheels, an L293D motor shield and movement logic based on infrared obstacle sensors. The sensors send an infrared signal and read its reflection, so the robot can react to borders and obstacles.",
    ],
    features: [
      "PWM speed control with smooth acceleration and exponential braking.",
      "Changes direction only after a full stop.",
      "Moves to the side automatically in a STOP situation.",
    ],
    tech: ["arduino", "cplusplus", "L293D", "AFMotor", "IR sensors", "PWM", "Mecanum wheels"],
    links: { github: "https://github.com/nykleban/Ping-Pong-robot", drive: DRIVE.embedded },
    images: [
      { src: P + "ping_pong_robot_architecture_slide.webp", caption: "Architecture." },
      { src: P + "ping_pong_robot_hardware_slide.webp", caption: "Hardware." },
      { src: P + "ping_pong_robot_motion_control_slide.webp", caption: "Motion control." },
      { src: P + "ping_pong_robot_code_and_circuit_slide.webp", caption: "Code and circuit." },
    ],
  },
  {
    id: "bluetooth-robot",
    title: "Bluetooth Omni-Wheel Robot",
    subtitle: "Next version of the IR robot",
    category: "hardware",
    short: "I reworked the IR robot into a Bluetooth-controlled robot with diagonal movement, lights, a buzzer and collision protection.",
    about: ["The next version of the robot platform. I reworked the ping-pong robot into a robot that is controlled over Bluetooth."],
    features: [
      "Manual control: forward, back, left, right and diagonal movement.",
      "Speed control, front and rear lights and a buzzer.",
      "Battery voltage monitoring.",
      "Collision protection with front and rear obstacle sensors.",
    ],
    tech: ["arduino", "cplusplus", "bluetooth", "AFMotor", "Mecanum wheels"],
    links: {
      github: "https://github.com/nykleban/ArduinoLabs/tree/main/Lab3%20bluetooth%20robot",
      videos: [{ label: "Demo video", url: "https://drive.google.com/file/d/1wi5FzWtNmgTk0N2kg8aUQxD4-jRIf4uj/view" }],
      drive: DRIVE.embedded,
    },
    images: [
      { src: P + "bluetooth_omni_robot_outdoor_view.webp", caption: "The robot with mecanum wheels, sensors and power." },
      { src: P + "bluetooth_omni_robot_top_view.webp", caption: "Top view." },
    ],
  },
  {
    id: "led-tetris",
    title: "LED Matrix Tetris Console",
    subtitle: "Physical game console",
    category: "hardware",
    short: "A Tetris console on Arduino UNO with several LED matrix modules, a joystick, sound and a custom enclosure.",
    about: [
      "A physical Tetris console on Arduino UNO and LED matrix modules. The C++ code has separate modules for the game board, blocks, renderer, display, input and sound.",
      "The player moves the blocks with a joystick, the game shows a game over state at the end, and a buzzer plays sounds.",
      "I modeled a separate enclosure for the electronics, the display, the buzzer and the controls.",
    ],
    tech: ["arduino", "cplusplus", "platformio", "LedControl", "Joystick", "3D enclosure"],
    links: {
      github: "https://github.com/nykleban/ArduinoLabs/tree/main/TETRIS%20FINAL",
      videos: [{ label: "Demo video", url: "https://drive.google.com/file/d/1MXNM1v6hbn5Gfh7UYSdDLUNymLqQ4r_i/view" }],
      drive: DRIVE.embedded,
    },
    images: [
      { src: P + "led_matrix_tetris_hardware_test.webp", caption: "Hardware test of the LED matrix and the case." },
      { src: P + "led_tetris_enclosure_exploded_3d_render.webp", caption: "3D model of the enclosure." },
      { src: P + "led_tetris_enclosure_inner_3d_render.webp", caption: "Inside of the enclosure." },
    ],
  },
  {
    id: "imu-stabilizer",
    title: "IMU-Based Servo Stabilization Platform",
    subtitle: "Three-axis stabilizer",
    category: "hardware",
    short: "A three-axis stabilizer on Arduino and MPU6050 that uses quaternion and yaw/pitch/roll data to control three servos.",
    about: [
      "A stabilizer prototype on Arduino, MPU6050 and three servo motors. The system reads orientation from the MPU6050 DMP, gets quaternion and yaw/pitch/roll data, smooths the values and controls the servos on three axes.",
      "I added I2C timeout protection, because noise from the servos sometimes made the I2C bus hang.",
    ],
    tech: ["arduino", "cplusplus", "MPU6050", "DMP", "I2C", "Servo"],
    links: {
      github: "https://github.com/nykleban/ArduinoLabs/tree/main/Lab2_quaternion",
      videos: [{ label: "Demo video", url: "https://drive.google.com/file/d/1MSwLtHwlYB0tYB1g9BMm8oqfrFV6hv82/view" }],
      drive: DRIVE.embedded,
    },
    images: [{ src: P + "imu_servo_stabilizer_prototype.webp", caption: "Prototype with MPU6050, servos and serial output." }],
  },
  {
    id: "esp32-thermostat",
    title: "ESP32 Web Thermostat",
    subtitle: "Temperature and humidity",
    category: "hardware",
    short: "An embedded web server on ESP32 that reads temperature and humidity and switches a relay by a target temperature.",
    about: ["An embedded web server on ESP32 for temperature and humidity monitoring with DHT11 and relay control by a target temperature."],
    features: [
      "Web interface on the ESP32 itself.",
      "JSON API: /readings returns the data, /set-target sets the target temperature.",
      "Switches the relay automatically by the current temperature.",
      "If the WiFi connection fails, the device starts its own access point.",
    ],
    tech: ["espressif", "platformio", "arduino", "cplusplus", "html5", "javascript", "DHT11", "JSON API"],
    links: {
      github: "https://github.com/nykleban/ArduinoLabs/tree/main/EXAM",
      videos: [{ label: "Demo video", url: "https://drive.google.com/file/d/1ih4dPtU5CjZtilmuv4x9y_xm9oroSpiK/view" }],
      drive: DRIVE.embedded,
    },
    images: [],
  },

  /* ---------- Research ---------- */
  {
    id: "turtle-robot",
    title: "Biomimetic Turtle Robot Concept",
    subtitle: "Reuse Science School and Conference 2025 (EU4Youth)",
    date: "Apr - Aug 2025",
    category: "research",
    team: true,
    short: "As team lead, I worked on a concept of a robot to watch the European pond turtle, a rare Red Book species, in nature.",
    about: [
      "Reuse Science School 2025 is a mentored program for young people about doing research with existing data and open sources. I finished the online part, took part in the final stage and led my research team.",
      "Our team designed a concept of a biomimetic robot to monitor the European pond turtle. The robot would swim near the turtles, help researchers watch them, collect data about the environment and find possible threats, while it disturbs the animals as little as possible.",
      "The plan included cameras, thermal imaging, GPS, LiDAR/IMU, temperature, humidity and water-quality sensors and wireless data transfer. We presented the project poster at the Reuse Science Conference 2025.",
    ],
    role: "Team lead.",
    tech: ["Research", "Robotics concept", "Sensors"],
    links: {},
    images: [
      { src: "assets/img/certificates/reuse_2025_poster.webp", caption: "Our team poster at the Reuse Science Conference 2025." },
      { src: "assets/img/certificates/reuse_2025_final.webp", caption: "Certificate for the final stage." },
      { src: "assets/img/certificates/reuse_2025_online.webp", caption: "Certificate for the online part." },
    ],
  },
];

const EDUCATION = [
  {
    school: "National University of Ostroh Academy",
    logo: "assets/img/logos/ostroh-academy.webp",
    url: "https://www.oa.edu.ua/en/", // you can replace it with the LinkedIn page of the university
    place: "Ostroh, Ukraine",
    degree: 'B.Sc. in Computer Science, study program "Robotics and Machine Learning"',
    dates: "Sep 2024 - Jun 2028 (expected)",
  },
  {
    school: "IT Step Computer Academy",
    logo: "assets/img/logos/it-step.webp",
    url: "https://rivne.itstep.org/", // you can replace it with the LinkedIn page of IT Step
    place: "Rivne, Ukraine",
    degree: "Professional Computer Education, Software Development",
    dates: "Dec 2024 - Dec 2026 (expected)",
  },
];

const C = "assets/img/certificates/";

/* award = a big green card. The first award is wired to the second one */
const EVENTS = [
  {
    title: "Ideas Shield",
    award: "Winner",
    org: "Ideas Center of the Ukrainian Catholic University",
    date: "Dec 2026",
    note: "Three-day DeepTech hackathon in Lviv with Sine Engineering and SkyFall. Participants aged 18-24 worked on real tasks from defense-tech companies.",
    img: C + "ideas_shield_2026_badge.webp",
    pos: "50% 38%",
  },
  {
    title: "DefenceTech grant competition",
    award: "3rd place",
    org: "Lviv City Council",
    date: "Dec 2026",
    note: "Competition for early-stage DefenceTech startups. Our team won a grant of 150,000 UAH for a project connected with Ideas Shield.",
    img: C + "lviv_defencetech_grant_2026.webp",
  },
  {
    title: "Winter Omics Hackathon 2026",
    org: 'Kyiv School of Economics and NGO "GMO"',
    date: "Dec 2026",
    note: "Bioinformatics hackathon in Kyiv. Participant, team project.",
    img: C + "winter_omics_2026.webp",
  },
  {
    title: "ML WEEK 2026",
    org: "Ostroh Academy",
    date: "Jan 2026",
    note: "Winter school on machine learning in a hackathon format. Team project.",
    img: C + "ml_week_badge.webp",
    project: "plant-disease",
  },
  {
    title: "Reuse Science School 2026",
    org: 'Kyiv School of Economics and NGO "GMO"',
    date: "Oct 2026",
    note: "Participant in Ternopil.",
    img: C + "reuse_2026_final.webp",
  },
  {
    title: "Reuse Science School and Conference 2025",
    org: "EU4Youth",
    date: "Apr - Aug 2025",
    note: "Research team lead. Poster at the conference.",
    img: C + "reuse_2025_poster.webp",
    project: "turtle-robot",
  },
  {
    title: "Hack Club Summer of Making 2025",
    org: "Hack Club",
    date: "2025",
    note: "$15 grant for MemoryCardGame.",
    img: "assets/img/screenshots/memorycardgame_board.webp",
    url: "https://summer.hackclub.com/projects/9763",
    project: "memory-card-game",
  },
  {
    title: 'EU Camp "Open EU: Education and Information"',
    org: "Erasmus+ Jean Monnet module, Ostroh Academy",
    date: "Apr 2024",
    note: "Participant.",
    img: C + "open_eu_camp.webp",
  },
];

const COURSES = [
  { title: "OpenCV Bootcamp", org: "OpenCV University", date: "Jul 2026", note: "Grade 100%", img: C + "opencv_bootcamp.webp", group: "ml" },
  { title: "Deep Learning in Python", org: "DataCamp", date: "Aug 2026", note: "18 hours", img: C + "datacamp_deep_learning.webp", group: "ml" },
  { title: "Introduction to LLMs in Python", org: "DataCamp", date: "Aug 2026", note: "3 hours", img: C + "datacamp_llms_python.webp", group: "ml" },
  {
    title: "Machine Learning Crash Course: Linear Regression",
    org: "Google",
    date: "May 2025",
    note: "Badge",
    img: C + "google_mlcc_badge.webp",
    url: "https://developers.google.com/profile/badges/playlists/machine-learning-crash-course/linear-regression",
    group: "ml",
  },
  {
    title: "Artificial Intelligence Technologies in Software Development",
    org: "IT Step",
    date: "Nov 2024",
    note: "44 hours",
    img: C + "itstep_ai.webp",
    group: "ml",
  },
  { title: "Introduction to SQL", org: "DataCamp", date: "Feb 2026", note: "2 hours", img: C + "datacamp_intro_sql.webp", group: "dev" },
  { title: "Intermediate SQL", org: "DataCamp", date: "Mar 2026", note: "4 hours", img: C + "datacamp_intermediate_sql.webp", group: "dev" },
  { title: "Joining Data in SQL", org: "DataCamp", date: "Mar 2026", note: "4 hours", img: C + "datacamp_joining_sql.webp", group: "dev" },
  { title: "Introduction to NoSQL", org: "DataCamp", date: "Apr 2026", note: "4 hours", img: C + "datacamp_nosql.webp", group: "dev" },
  { title: "Git Fundamentals", org: "DataCamp", date: "Aug 2026", note: "7 hours", img: C + "datacamp_git.webp", group: "dev" },
  {
    title: "Python Backend and Digital Accessibility",
    org: 'NGO "Practice of Innovative Experience"',
    date: "Jul 2025",
    note: "Introductory training",
    img: C + "python_backend_accessibility.webp",
    group: "dev",
  },
  { title: "JavaScript Starter", org: "ITVDN", date: "Apr 2025", note: "Course", img: C + "itvdn_javascript.webp", group: "dev" },
  { title: "Content Marketing", org: "HubSpot Academy", date: "Aug 2026", note: "Certification", img: C + "content_marketing.webp", group: "other" },
  { title: "SMM: Foundation", org: "Prometheus", date: "Oct 2023", note: "Online course", img: C + "prometheus_smm.webp", group: "other" },
];

const COURSE_GROUPS = [
  { id: "ml", label: "Machine learning and AI" },
  { id: "dev", label: "Software and databases" },
  { id: "other", label: "Other" },
];

/* Skills with an icon. id = file name in assets/icons/skills/<id>.svg */
const SKILLS = {
  python: "Python",
  c: "C",
  cplusplus: "C++",
  csharp: "C#",
  javascript: "JavaScript",
  pytorch: "PyTorch",
  opencv: "OpenCV",
  numpy: "NumPy",
  jupyter: "Jupyter",
  nvidia: "CUDA",
  dotnetcore: "ASP.NET Core",
  entityframeworkcore: "EF Core",
  fastapi: "FastAPI",
  django: "Django",
  sqlalchemy: "SQLAlchemy",
  pydantic: "Pydantic",
  swagger: "Swagger",
  jwt: "JWT",
  telegram: "Telegram Bot API",
  react: "React",
  redux: "Redux Toolkit",
  vitejs: "Vite",
  materialui: "Material UI",
  reactrouter: "React Router",
  axios: "Axios",
  bootstrap: "Bootstrap",
  html5: "HTML5",
  css3: "CSS3",
  jquery: "jQuery",
  postgresql: "PostgreSQL",
  sqlite: "SQLite",
  git: "Git",
  github: "GitHub",
  docker: "Docker",
  azure: "Azure",
  gunicorn: "Gunicorn",
  arduino: "Arduino",
  espressif: "ESP32",
  platformio: "PlatformIO",
  kicad: "KiCad",
  qt: "PyQt5",
  sql: "SQL",
  restapi: "REST APIs",
  openapi: "OpenAPI",
  nosql: "NoSQL",
  sonarcloud: "SonarCloud",
  atmega: "ATmega328P",
  wifi: "WiFi",
  websocket: "WebSocket",
  bluetooth: "Bluetooth",
};

const SKILL_GROUPS = [
  { label: "Programming", icons: ["python", "c", "cplusplus", "csharp", "javascript", "sql"], more: [] },
  {
    label: "Machine learning and vision",
    icons: ["pytorch", "opencv", "numpy", "jupyter", "nvidia"],
    more: ["Transfer learning", "Fine-tuning", "Pseudo-labeling", "Model evaluation (F1, ROC/PR, confusion matrix)"],
  },
  {
    label: "Backend",
    icons: ["dotnetcore", "entityframeworkcore", "fastapi", "django", "sqlalchemy", "pydantic", "restapi", "swagger", "openapi", "jwt", "telegram"],
    more: ["Alembic", "aiogram"],
  },
  { label: "Frontend", icons: ["react", "redux", "vitejs", "materialui", "reactrouter", "bootstrap", "html5", "css3", "jquery"], more: [] },
  {
    label: "Data and DevOps",
    icons: ["postgresql", "sqlite", "nosql", "git", "github", "docker", "azure", "gunicorn", "sonarcloud"],
    more: ["Docker Compose", "Azure App Service"],
  },
  {
    label: "Embedded and hardware",
    icons: ["arduino", "espressif", "atmega", "platformio", "kicad", "qt", "wifi", "bluetooth", "websocket"],
    more: ["4-layer PCB", "SPI", "I2C", "UART", "ADC", "PWM", "Interrupts"],
  },
];

const LANGUAGES = [
  { name: "Ukrainian", level: "Native" },
  { name: "English", level: "Intermediate (B1+), studying towards B2" },
];

const BEYOND = [
  {
    title: "Volleyball",
    text: "I have played volleyball since 2017. In the 2025-26 season I am the team captain in Ukraine's Second League. I also helped to organize local tournaments.",
  },
  {
    title: "Volunteering",
    text: 'From May to August 2025 I built a website for the grant project "Data Analytics Bootcamp for Developers" as a volunteer.',
  },
];

/* Repositories page: repositories shown first (others are loaded from GitHub automatically) */
const FEATURED_REPOS = [
  { repo: "nykleban/rx5808-video-receiver", desc: "5.8 GHz FPV receiver and RSSI analyzer: KiCad PCB, firmware and Python tool.", project: "rx5808" },
  { repo: "anbgou/ml_week", desc: "Team project from ML WEEK 2026: plant disease classification with ResNet-18.", project: "plant-disease" },
  { repo: "nykleban/ESP32-WEB-Radar-System", desc: "ESP32 radar with an ultrasonic sensor and a real-time web interface.", project: "esp32-radar" },
  { repo: "Project-Organization-2026/Auction-react-aspnet", desc: "BestAuction: online auction on ASP.NET Core and React.", project: "bestauction" },
  { repo: "nykleban/SteamClone", desc: "Steam-like game platform: ASP.NET Core API and React frontend.", project: "steamclone" },
  { repo: "nykleban/PythonBackendAlembic", desc: "Five FastAPI services and a Telegram game catalog bot.", project: "fastapi-services" },
  { repo: "nykleban/TravelUkraine_Django", desc: "Django app about tourist places in Ukraine, deployed to Azure.", project: "travelukraine" },
  { repo: "nykleban/ArduinoLabs", desc: "Arduino and ESP32 labs: Bluetooth robot, LED Tetris, IMU stabilizer, thermostat.", project: "led-tetris" },
  { repo: "nykleban/Ping-Pong-robot", desc: "Autonomous mecanum-wheel robot with IR obstacle sensors.", project: "ir-robot" },
  { repo: "nykleban/MemoryCardGame", desc: "Browser memory game with a timer, published on GitHub Pages.", project: "memory-card-game" },
  { repo: "nykleban/ReactExamCars", desc: "React car catalog with filters and CRUD.", project: "react-exam-cars" },
];

/* CV page (cv.html). Text is the same as in files/Nazar_Kleban_CV.pdf, without the phone number. */
const CV = {
  location: "Ostroh, Ukraine",
  interests: "Computer vision, learning with limited labeled data, machine learning for robotics and sensor signals.",
  sections: [
    {
      title: "Education",
      items: [
        {
          title: "National University of Ostroh Academy, Ukraine",
          date: "Sep 2024 - Jun 2028 (expected)",
          sub: 'B.Sc. in Computer Science, study program "Robotics and Machine Learning" · 3rd year',
          points: [
            "Average grade: 92.2 / 100 (years 1-2, 120 ECTS credits).",
            "Relevant courses: Mathematics for Machine Learning (92), Probability Theory and Mathematical Statistics (93), Discrete Mathematics (92), Fundamentals of Algorithms (99), Relational and Non-relational Databases (99), Web Development with Python (100), Fundamentals of Robotics and Modern Electronics (98), Digital Electronics and Robotics (97).",
          ],
        },
        {
          title: "IT Step Computer Academy, Rivne, Ukraine",
          date: "Dec 2024 - Dec 2026 (expected)",
          sub: "Professional Computer Education, Software Development",
          points: [
            "Top marks (12/12) in all exams so far: C#/.NET, ASP.NET Core, EF Core / ADO.NET / Dapper, React, JavaScript, Python, C++, database theory, network and system programming, HTML/CSS.",
          ],
        },
      ],
    },
    {
      title: "Awards",
      items: [
        {
          title: "Lviv City Council DefenceTech grant competition - 3rd place",
          date: "Dec 2026, Lviv",
          points: [
            "Competition for early-stage DefenceTech startups. Our team won a grant of 150,000 UAH for a project connected with Ideas Shield.",
          ],
        },
        {
          title: "Ideas Shield - Winner",
          date: "Dec 2026, Lviv",
          points: [
            "Three-day DeepTech hackathon by Ideas Center of the Ukrainian Catholic University with Sine Engineering and SkyFall. Participants aged 18-24 worked on real tasks from defense-tech companies.",
          ],
        },
      ],
    },
    {
      title: "Machine Learning and Computer Vision",
      items: [
        {
          title: "Plant Disease Classification - ML WEEK 2026 winter school (team project)",
          date: "Jan 2026",
          sub: "Python, PyTorch, ResNet-18, CLIP, Jupyter, CUDA",
          project: "plant-disease",
          points: [
            "Task: Classify leaf photos as healthy or sick when there are few labeled images and a large pool of unlabeled images (a real agricultural use case).",
            "We fine-tuned an ImageNet-pretrained ResNet-18 (transfer learning), used pseudo-labeling to learn from the unlabeled images, and tuned the decision threshold on the validation set. We also used image augmentation and class balancing.",
            "Best model: F1 0.96, ROC-AUC 0.99, PR-AUC 0.99, accuracy 0.95, precision 0.97, recall 0.96. We evaluated it with ROC/PR curves and confusion matrices and compared a baseline model with the improved one.",
            "Compared it with a CLIP zero-shot baseline (accuracy 0.71, weighted F1 about 0.73): The fine-tuned model was much better for this task.",
            "Built a web demo: A user uploads a leaf photo and gets a prediction.",
            "My role: ML and data analysis, the research part, the backend of the web demo, and the final presentation.",
          ],
        },
        {
          title: "Courses in ML and AI",
          date: "2024 - 2026",
          points: [
            "OpenCV Bootcamp, OpenCV University (grade 100%, Jul 2026) · Deep Learning in Python, DataCamp (18 h, Aug 2026) · Introduction to LLMs in Python, DataCamp (3 h, Aug 2026) · Machine Learning Crash Course: Linear Regression, Google (May 2025) · Artificial Intelligence Technologies in Software Development, IT Step (44 h, Nov 2024).",
          ],
        },
      ],
    },
    {
      title: "Research Programs",
      items: [
        {
          title: 'Winter Omics Hackathon 2026, bioinformatics (KSE and NGO "GMO") - participant, Kyiv',
          date: "Dec 2026",
          points: [],
        },
        {
          title: 'Reuse Science School 2026 (Kyiv School of Economics and NGO "GMO") - participant, Ternopil',
          date: "Oct 2026",
          points: [],
        },
        {
          title: "Reuse Science School and Conference 2025 (EU4Youth) - Research team lead",
          date: "Apr - Aug 2025",
          project: "turtle-robot",
          points: [
            "Led a student team in a mentored program on how to do research with existing data and open sources.",
            "Our team designed a concept of a biomimetic robot to monitor the European pond turtle, a rare Red Book species. The robot would use cameras, thermal imaging, GPS, LiDAR/IMU, temperature, humidity and water-quality sensors, and send data wirelessly.",
            "Presented the project poster at the Reuse Science Conference 2025.",
          ],
        },
      ],
    },
    {
      title: "Software Engineering",
      items: [
        {
          title: "BestAuction - full-stack online auction platform",
          sub: "React, ASP.NET Core (.NET 10), EF Core, PostgreSQL, Docker Compose, SonarCloud",
          project: "bestauction",
          points: [
            "Built both the ASP.NET Core backend and the React frontend, with an automated test project in the same repository.",
            "Transactional bidding with minimum bid steps, balance reservation and automatic refunds.",
            "JWT authentication with PBKDF2 password hashing; owner-only lot management; category and image administration.",
            "Public catalog with pagination, search and category/status filters; Swagger with JWT support, health endpoint and automatic migrations.",
            "SonarCloud quality checks; prepared a hybrid settlement schema and a blockchain module for future smart-contract auctions.",
          ],
        },
        {
          title: "SteamClone - game platform",
          sub: "C#, ASP.NET Core, EF Core, PostgreSQL, Npgsql, Swagger, React, Vite, Redux Toolkit, Material UI",
          project: "steamclone",
          points: [
            "REST API with a three-layer architecture (API / BLL / DAL), EF Core migrations, automatic seed data and Swagger documentation.",
            "React + Vite frontend with Material UI, Redux Toolkit, React Router and Axios.",
          ],
        },
        {
          title: "PythonBackendAlembic - FastAPI services",
          sub: "Python, FastAPI, SQLAlchemy, Alembic, Pydantic, PostgreSQL, Uvicorn",
          project: "fastapi-services",
          points: [
            "Monorepo of five FastAPI services: Recipes and cuisines, e-books, film studios, actors and films, and a SmartLab inventory API for lab components.",
            "Models, DTOs, repository/service layers, Alembic migrations, seed scripts and HTTP test files for manual API checks.",
          ],
        },
        {
          title: "Telegram Game Catalog Bot",
          sub: "Python, aiogram, FastAPI, SQLAlchemy, PostgreSQL, Telegram Bot API",
          project: "telegram-bot",
          points: [
            "Telegram bot on top of a FastAPI game catalog: Browse games, studios and platforms; CRUD with inline buttons.",
            "Filters by genre, rating, studio, platform and availability, search, and statistics by genre and age rating.",
          ],
        },
        {
          title: "TravelUkraine - tourism web app",
          sub: "Python, Django, SQLite, Docker, Docker Compose, Gunicorn, WhiteNoise, Azure App Service",
          project: "travelukraine",
          points: [
            "List, detail and search pages and a CRUD interface for tourist places (region, image, season, recommended stay).",
            "Containerized with Docker, served with Gunicorn and deployed to Azure App Service.",
          ],
        },
        {
          title: "Diasens - product website",
          sub: "HTML, CSS, JavaScript, Bootstrap, jQuery",
          project: "diasens",
          points: [
            "Built the full responsive frontend for a continuous glucose monitoring product: Page structure, navigation, product pages, order page, sensor installation guide and embedded videos.",
          ],
        },
        {
          title: "Smaller frontend projects",
          points: [
            "ReactExamCars (React, Redux Toolkit, React Router, Bootstrap): Car catalog with filters by maker, year, color, engine size and price; details pages, CRUD and localStorage.",
            "MemoryCardGame (JavaScript, CSS animations): Browser memory game with a timer, published on GitHub Pages; received a $15 grant from Hack Club Summer of Making 2025.",
          ],
        },
      ],
    },
    {
      title: "Hardware, Embedded and Signal Processing",
      items: [
        {
          title: "RX5808 5.8 GHz Spectral Analyzer - personal project (6 months)",
          sub: "KiCad, C/C++, Python, PyQt5, pyqtgraph, pyserial, NumPy",
          project: "rx5808",
          points: [
            "Designed the schematic and a four-layer PCB in KiCad with separate RF, MCU, USB/UART and power-management zones; prepared BOM and production files and ordered the board from JLCPCB.",
            "Integrated the RX5808 receiver (SPI tuning), ATmega328P (16 MHz), BQ25703A charge controller (I2C), USB-C, CP2102N USB-UART and an SMA antenna connector.",
            "Wrote C/C++ firmware for channel selection, ADC-based RSSI reading and serial logging.",
            "Built a Python desktop analyzer that plots RSSI in real time; it detects a stable signal on Band F, channel 7 (5860 MHz).",
          ],
        },
        {
          title: "ESP32 Web Radar System",
          sub: "ESP32, HC-SR04, servo, PlatformIO, ESPAsyncWebServer, WebSocket, LittleFS",
          project: "esp32-radar",
          points: [
            "Working physical prototype: A servo-mounted ultrasonic sensor sweeps a sector and streams distance and angle to the browser over WiFi (AP/STA) and WebSocket.",
            "Interrupt-based distance measurement, median filtering and a non-blocking scan loop.",
            "Web interface served from LittleFS: Radar canvas, proximity warnings, scan history and heatmap; 3D-modeled enclosure.",
          ],
        },
        {
          title: "IMU-Based Servo Stabilization Platform",
          sub: "Arduino, MPU6050 (DMP), I2C, servo motors",
          project: "imu-stabilizer",
          points: [
            "Three-axis stabilizer driven by MPU6050 quaternion and yaw/pitch/roll data with signal smoothing.",
            "Added I2C timeout protection to recover from bus hangs caused by servo noise.",
          ],
        },
        {
          title: "Mecanum-Wheel Robots: Autonomous IR Robot and Bluetooth Robot",
          sub: "Arduino UNO, L293D motor shield, 4 DC motors, mecanum wheels, IR sensors, Bluetooth",
          project: "ir-robot",
          points: [
            "Autonomous four-motor platform that reacts to IR obstacle sensors, with PWM speed control, smooth acceleration, exponential braking and automatic evasive movement.",
            "Reworked it into a Bluetooth-controlled robot with diagonal movement, speed control, lights, buzzer, battery voltage monitoring and front/rear collision protection.",
          ],
        },
        {
          title: "Other embedded projects",
          points: [
            "ESP32 Web Thermostat (ESP32, DHT11, relay): Embedded web server with a JSON API (/readings, /set-target), relay control by target temperature, and access-point fallback when WiFi is not available.",
            "LED Matrix Tetris Console (Arduino UNO, C++, PlatformIO): Component-based architecture (board, renderer, display, input, sound), joystick control, several LED matrix modules and a custom enclosure.",
          ],
        },
      ],
    },
    {
      title: "Other Courses",
      items: [
        {
          points: [
            "DataCamp: Introduction to SQL, Intermediate SQL, Joining Data in SQL, Introduction to NoSQL (Feb - Apr 2026); Git Fundamentals (7 h, Aug 2026) · ITVDN: JavaScript Starter (Apr 2025) · Python Backend and Digital Accessibility training (2025).",
          ],
        },
      ],
    },
    {
      title: "Skills",
      items: [
        {
          points: [
            "Programming: Python, C/C++, C#, JavaScript, SQL",
            "ML and vision: PyTorch, transfer learning, fine-tuning, pseudo-labeling, model evaluation (F1, ROC/PR, confusion matrix), OpenCV, NumPy, Jupyter",
            "Backend: ASP.NET Core, Entity Framework Core, FastAPI, Django, SQLAlchemy, Alembic, REST APIs, JWT, Swagger/OpenAPI",
            "Frontend: React, Redux Toolkit, Vite, Material UI, Bootstrap, HTML5/CSS3",
            "Data and DevOps: PostgreSQL, SQLite, NoSQL basics, Git/GitHub, Docker, Docker Compose, Azure App Service, SonarCloud, Gunicorn",
            "Embedded and hardware: ESP32, ATmega328P, Arduino, PlatformIO, KiCad (4-layer PCB), SPI, I2C, UART, ADC, PWM, interrupts, WiFi, WebSocket, Bluetooth; PyQt5 tools",
            "Languages: Ukrainian (native), English (intermediate, B1+; studying towards B2)",
          ],
        },
      ],
    },
    {
      title: "Other",
      items: [
        {
          points: [
            'Volunteer web developer for the grant project "Data Analytics Bootcamp for Developers" (May - Aug 2025): Built the project website.',
            "Volleyball since 2017: Team captain in Ukraine's Second League (season 2025-26).",
          ],
        },
      ],
    },
    {
      title: "Role Interests",
      items: [
        {
          points: [
            "I am looking for a role as a research engineer in machine learning or computer vision. I would also be glad to work as a software engineer or as an engineer on hardware and embedded projects, because these areas are also very interesting to me.",
          ],
        },
      ],
    },
  ],
};

/* Europass CV page (cv.html?type=europass). Text is the same as in files/Nazar_Kleban_Europass_CV.pdf,
   without date of birth, place of birth and gender. */
const EUROPASS = {
  pdf: "files/Nazar_Kleban_Europass_CV.pdf",
  info: [
    { label: "Nationality", value: "Ukrainian" },
    { label: "Email address", value: "nykleban@gmail.com", url: "mailto:nykleban@gmail.com" },
    { label: "Website", value: "https://nykleban.github.io/", url: "https://nykleban.github.io/" },
    { label: "LinkedIn", value: "Nazar Kleban", url: "https://www.linkedin.com/in/nykleban/" },
    { label: "Instagram", value: "nykleban", url: "https://www.instagram.com/nykleban/" },
    { label: "GitHub", value: "nykleban", url: "https://github.com/nykleban" },
    { label: "Address", value: "Ostroh, Ukraine (Home)" },
  ],
  about:
    "I am third-year Computer Science student in Robotics and Machine Learning at the National University of Ostroh Academy, Ukraine. I build complete systems: PCB design, microcontroller firmware, software and machine learning models. Main interests: robotics, robot perception and embedded systems. Strong software developer: ASP.NET Core, FastAPI, React, Docker.",
  sections: [
    {
      title: "Education and training",
      items: [
        {
          date: "01/09/2024 - CURRENT",
          place: "Ostroh, Ukraine",
          title: "Bachelor's degree in Computer Science",
          org: "National University of Ostroh Academy",
          text: [
            "Study programme: Robotics and Machine Learning. Expected graduation: June 2028.",
            "Main courses: Fundamentals of Robotics and Modern Electronics, Digital Electronics and Robotics, Robotics Based on ESP32/Arduino, Fundamentals of Mathematics for Machine Learning, Probability Theory and Mathematical Statistics, Discrete Mathematics, Fundamentals of Algorithms, Relational and Non-relational Databases, Web Development with Python (years 1-2; studies continue in year 3).",
            "Level in EQF: EQF level 6",
          ],
        },
        {
          date: "01/12/2024 - CURRENT",
          place: "Rivne, Ukraine",
          title: "Professional computer education - Software development",
          org: "IT Step Computer Academy",
          text: [
            "Two-year software development programme. Expected completion: December 2026.",
            "Top marks (12/12) in all exams so far: C#/.NET, ASP.NET Core, EF Core / ADO.NET / Dapper, React, JavaScript, Python, C++, database theory, network and system programming, HTML/CSS.",
          ],
        },
      ],
    },
    {
      title: "Projects",
      items: [
        {
          title: "Plant Disease Classification - ML WEEK 2026 winter school (team project)",
          sub: "Python, PyTorch, ResNet-18, CLIP, Jupyter, CUDA. January 2026.",
          project: "plant-disease",
          link: "https://github.com/anbgou/ml_week",
          bullets: [
            "Task: Classify leaf photos as healthy or sick with few labeled images and many unlabeled images.",
            "We fine-tuned an ImageNet-pretrained ResNet-18, used pseudo-labeling for the unlabeled images, image augmentation and class balancing, and tuned the decision threshold on the validation set.",
            "Best team model: F1 0.96, ROC-AUC 0.99, accuracy 0.95. A CLIP zero-shot baseline reached accuracy 0.71.",
            "Built a web demo: A user uploads a leaf photo and gets a prediction.",
            "My role: ML and data analysis, the research part, the web demo backend and the final presentation.",
          ],
        },
        {
          title: "RX5808 5.8 GHz Spectral Analyzer - personal project (6 months)",
          sub: "KiCad, C/C++, Python, PyQt5, pyqtgraph, pyserial, NumPy.",
          project: "rx5808",
          link: "https://github.com/nykleban/rx5808-video-receiver",
          bullets: [
            "Designed the schematic and a four-layer PCB in KiCad with separate RF, MCU, USB/UART and power zones; prepared BOM and production files and ordered the board from JLCPCB.",
            "Integrated the RX5808 receiver (SPI), ATmega328P, BQ25703A charge controller (I2C), USB-C, CP2102N USB-UART and an SMA antenna connector.",
            "Wrote C/C++ firmware for channel selection, ADC-based RSSI reading and serial logging.",
            "Built a Python desktop tool that plots signal strength (RSSI) in real time; it detects a stable signal on 5860 MHz.",
          ],
        },
        {
          title: "ESP32 Web Radar System",
          sub: "ESP32, HC-SR04, servo, PlatformIO, ESPAsyncWebServer, WebSocket, LittleFS.",
          project: "esp32-radar",
          bullets: [
            "Working prototype: An ultrasonic sensor on a servo scans a sector and sends distance and angle to the browser over WiFi and WebSocket.",
            "Interrupt-based distance measurement, median filtering and a non-blocking scan loop.",
            "Web interface: Radar view, proximity warnings, scan history and heatmap; 3D-modeled enclosure.",
          ],
        },
        {
          title: "Mecanum-Wheel Robots: Autonomous IR Robot and Bluetooth Robot",
          sub: "Arduino UNO, L293D motor shield, 4 DC motors, mecanum wheels, IR sensors, Bluetooth.",
          project: "ir-robot",
          bullets: [
            "Autonomous four-motor robot that reacts to IR obstacle sensors, with PWM speed control, smooth acceleration, braking and automatic evasive movement.",
            "Next version: Bluetooth control, diagonal movement, lights, buzzer, battery voltage monitoring and front/rear collision protection.",
          ],
        },
        {
          title: "IMU-Based Servo Stabilization Platform",
          sub: "Arduino, MPU6050 (DMP), I2C, servo motors.",
          project: "imu-stabilizer",
          bullets: [
            "Three-axis stabilizer that uses MPU6050 orientation data (quaternion, yaw/pitch/roll) with signal smoothing.",
            "Added I2C timeout protection to recover from bus hangs caused by servo noise.",
          ],
        },
        {
          title: "Other Embedded Projects: ESP32 Web Thermostat and LED Matrix Tetris Console",
          bullets: [
            "ESP32 Web Thermostat (ESP32, DHT11, relay): Web server with a JSON API, relay control by target temperature and access-point fallback when WiFi is not available.",
            "LED Matrix Tetris Console (Arduino UNO, C++, PlatformIO): Modular code (board, renderer, display, input, sound), joystick control, several LED matrix modules and a 3D-modeled enclosure.",
          ],
        },
        {
          title: "BestAuction - Full-Stack Online Auction Platform",
          sub: "React, ASP.NET Core (.NET 10), EF Core, PostgreSQL, Docker Compose, SonarCloud.",
          project: "bestauction",
          link: "https://github.com/Project-Organization-2026/Auction-react-aspnet",
          bullets: [
            "Built both the ASP.NET Core backend and the React frontend, with an automated test project in the same repository.",
            "Transactional bidding with minimum bid steps, balance reservation and automatic refunds.",
            "JWT authentication with PBKDF2 password hashing; owner-only lot management; category and image administration.",
            "Public catalog with pagination, search and filters; Swagger with JWT support, health endpoint, automatic migrations and SonarCloud quality checks.",
          ],
        },
        {
          title: "SteamClone - Game Platform",
          sub: "C#, ASP.NET Core, EF Core, PostgreSQL, Swagger, React, Vite, Redux Toolkit, Material UI.",
          project: "steamclone",
          link: "https://github.com/nykleban/SteamClone",
          bullets: [
            "REST API with a three-layer architecture (API / BLL / DAL), EF Core migrations, automatic seed data and Swagger documentation.",
            "React + Vite frontend with Material UI, Redux Toolkit, React Router and Axios.",
          ],
        },
        {
          title: "PythonBackendAlembic - FastAPI Services",
          sub: "Python, FastAPI, SQLAlchemy, Alembic, Pydantic, PostgreSQL, Uvicorn.",
          project: "fastapi-services",
          link: "https://github.com/nykleban/PythonBackendAlembic",
          bullets: [
            "Monorepo of five FastAPI services: Recipes and cuisines, e-books, film studios, films and actors, and a SmartLab inventory API for lab components.",
            "Models, DTOs, repository and service layers, Alembic migrations, seed scripts and HTTP test files.",
          ],
        },
        {
          title: "Telegram Game Catalog Bot",
          sub: "Python, aiogram, FastAPI, SQLAlchemy, PostgreSQL, Telegram Bot API.",
          project: "telegram-bot",
          bullets: [
            "Telegram bot on top of a FastAPI game catalog: Browse games, studios and platforms; CRUD with inline buttons.",
            "Filters by genre, rating, studio, platform and availability, search, and statistics.",
          ],
        },
        {
          title: "TravelUkraine - Tourism Web App",
          sub: "Python, Django, SQLite, Docker, Docker Compose, Gunicorn, WhiteNoise, Azure App Service.",
          project: "travelukraine",
          link: "https://travelukraineapp.azurewebsites.net/",
          bullets: [
            "List, detail and search pages and a CRUD interface for tourist places (region, image, season, recommended stay).",
            "Containerized with Docker, served with Gunicorn and deployed to Azure App Service.",
          ],
        },
        {
          title: "Diasens - Product Website",
          sub: "HTML, CSS, JavaScript, Bootstrap, jQuery.",
          project: "diasens",
          bullets: [
            "Built the full responsive frontend for a continuous glucose monitoring product: Navigation, product pages, order page, sensor installation guide and embedded videos.",
            "The website was published on a real domain.",
          ],
        },
        {
          title: "Smaller Frontend Projects: ReactExamCars and MemoryCardGame",
          bullets: [
            "ReactExamCars (React, Redux Toolkit, React Router, Bootstrap): Car catalog with filters by maker, year, color, engine size and price; details pages, CRUD and localStorage.",
            "MemoryCardGame (JavaScript, CSS animations): Browser memory game with a timer, published on GitHub Pages; received a $15 grant from Hack Club Summer of Making 2025.",
          ],
        },
      ],
    },
    {
      title: "Skills",
      skills: [
        { label: "Programming languages", items: ["Python", "C/C++", "C#", "JavaScript", "SQL"] },
        {
          label: "Machine learning and computer vision",
          items: ["PyTorch", "OpenCV", "NumPy", "Jupyter", "Transfer learning", "Pseudo-labeling", "Model evaluation (F1, ROC/PR)"],
        },
        {
          label: "Embedded systems and hardware",
          items: ["ESP32", "ATmega328P", "Arduino", "PlatformIO", "KiCad (4-layer PCB design)", "SPI, I2C, UART, ADC, PWM", "PyQt5"],
        },
        {
          label: "Software development",
          items: ["ASP.NET Core", "Entity Framework Core", "FastAPI", "Django", "REST APIs", "React", "Redux Toolkit", "HTML/CSS"],
        },
        { label: "Databases and DevOps", items: ["PostgreSQL", "Git/GitHub", "Docker", "Azure App Service", "SonarCloud"] },
      ],
    },
    {
      title: "Certifications",
      items: [
        {
          date: "08/2026",
          org: "DataCamp",
          title: "Deep Learning in Python",
          text: [
            "Online track (18 hours) about neural networks in Python: How to build, train and evaluate deep learning models, including models for images and text.",
          ],
        },
        {
          date: "08/2026",
          org: "DataCamp",
          title: "Introduction to LLMs in Python",
          text: ["Short course (3 hours) about large language models: How they work and how to use pre-trained models in Python for text tasks."],
        },
        {
          date: "08/2026",
          org: "DataCamp",
          title: "Git Fundamentals",
          text: ["Course (7 hours) about version control with Git: Commits, branches, merging and work with remote repositories."],
        },
        {
          date: "07/2026",
          org: "OpenCV University",
          title: "OpenCV Bootcamp",
          text: [
            "Free course about computer vision with OpenCV in Python: Image processing, filtering, feature detection, object tracking and object detection. Final grade: 100%.",
          ],
        },
        {
          date: "04/2026",
          org: "DataCamp",
          title: "SQL and NoSQL courses: Introduction to SQL, Intermediate SQL, Joining Data in SQL, Introduction to NoSQL",
          text: [
            "Four online courses (February - April 2026): Writing SQL queries, filtering and aggregating data, joining tables, and an introduction to NoSQL databases.",
          ],
        },
        {
          date: "07/2025",
          org: 'NGO "Practice of Innovative Experience"',
          title: "Python Backend and Digital Accessibility",
          text: [
            "Training about backend development in Python and about making web services accessible for people with disabilities. Supported by the US Embassy fund.",
          ],
        },
        {
          date: "05/2025",
          org: "Google",
          title: "Machine Learning Crash Course: Linear Regression",
          text: [
            "Module of the Google Machine Learning Crash Course about linear regression: Loss functions, gradient descent and hyperparameters. Completion badge.",
          ],
        },
        {
          date: "04/2025",
          org: "ITVDN",
          title: "JavaScript Starter",
          text: ["Online course about JavaScript basics: Variables, data types, conditions, loops, functions and arrays."],
        },
        {
          date: "11/2024",
          org: "IT Step Computer Academy",
          title: "Artificial Intelligence Technologies in Software Development",
          text: ["Course (44 hours) about using artificial intelligence tools in software development."],
        },
      ],
    },
    {
      title: "Conferences and seminars",
      items: [
        {
          date: "06/10/2026 - 08/10/2026",
          place: "Ternopil, Ukraine",
          title: "Reuse Science School 2026",
          text: ['Participant. Organised by the NGO "GMO" and the Kyiv School of Economics (KSE).'],
        },
        {
          date: "26/01/2026 - 30/01/2026",
          place: "Ostroh, Ukraine",
          title: "ML WEEK 2026 (winter machine learning school)",
          project: "plant-disease",
          text: [
            "Winter machine learning school in a team hackathon format at Ostroh Academy. Our team built a computer vision model that tells healthy and sick plant leaves apart (see Projects).",
          ],
        },
        {
          date: "01/04/2025 - 31/08/2025",
          place: "Ukraine",
          title: "Reuse Science School and Conference 2025 (EU4Youth)",
          project: "turtle-robot",
          text: [
            "Research team lead. Our team designed a concept of a biomimetic robot to monitor the European pond turtle, a rare Red Book species. The robot would use cameras, thermal imaging, GPS, LiDAR/IMU, temperature, humidity and water-quality sensors, and send data wirelessly. We presented the project poster at the Reuse Science Conference 2025.",
          ],
        },
        {
          date: "04/04/2024",
          place: "Ostroh, Ukraine",
          title: 'EU Camp "Open EU: Education and Information" (Erasmus+ Jean Monnet)',
          text: [
            "Educational event at the National University of Ostroh Academy about European education opportunities, information resources, rights and digital skills.",
          ],
        },
      ],
    },
    {
      title: "Language skills",
      languages: {
        mother: "Ukrainian",
        others: [
          { name: "English", listening: "B2", reading: "B1", production: "B1", interaction: "B1", writing: "B1" },
          { name: "Polish", listening: "A2", reading: "A2", production: "A1", interaction: "A1", writing: "A1" },
        ],
        note: "Levels: A1 and A2: Basic user; B1 and B2: Independent user; C1 and C2: Proficient user",
      },
    },
    {
      title: "Volunteering",
      items: [
        {
          date: "01/05/2025 - 31/08/2025",
          place: "Ukraine",
          title: "Volunteer web developer",
          org: 'Grant project "Data Analytics Bootcamp for Developers"',
          bullets: ["Built the project website"],
        },
        {
          date: "01/01/2022 - CURRENT",
          place: "Netishyn, Ukraine",
          title: "Volunteer at youth volleyball tournaments",
          org: "Netishyn KDYuSSh USO (sports school)",
          bullets: [
            "Helped my coach and other coaches to organise youth volleyball tournaments and competitions",
            "Helped the coach at training sessions and showed girls (aged 14-19) how to improve their attack technique",
          ],
        },
      ],
    },
    {
      title: "Honours and awards",
      items: [
        {
          date: "12/2026",
          title: "Ideas Shield - Winner",
          org: "Ideas Center of the Ukrainian Catholic University",
          text: [
            "Three-day DeepTech hackathon in Lviv by Ideas Center of the Ukrainian Catholic University with Sine Engineering and SkyFall. Participants aged 18-24 worked on real tasks from defense-tech companies.",
          ],
        },
        {
          title: "Team captain, Ukraine's Second League (volleyball) - Netishyn KDYuSSh USO",
          text: ["Season 2025-26. Team captain from the start of the season; played in all 3 rounds."],
        },
        { title: "Player, Ukraine's Second League (volleyball) - KhAES-NAEK", text: ["Season 2023-24."] },
        { date: "2019", title: "5th place, youth beach-volleyball competition in Ukraine", text: ["Age category: players born in 2007."] },
        {
          title: "40+ volleyball medals, cups and best player awards",
          text: [
            "More than 40 medals, several cups for 1st and 2nd places and several best player awards at volleyball tournaments in different regions of Ukraine.",
          ],
        },
      ],
    },
    {
      title: "Hobbies and interests",
      items: [
        {
          title: "Sport and technology",
          text: [
            "Indoor and beach volleyball (since 2017; team captain in Ukraine's Second League, season 2025-26), building robots and electronics.",
          ],
        },
      ],
    },
  ],
};
