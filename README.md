# Nazar Kleban - Portfolio

Personal portfolio website: https://nykleban.github.io

Static site: HTML + CSS + a little JavaScript. No build step, no frameworks.

## Структура

```
index.html          головна сторінка (About, Projects, Education, Certificates, Skills, Beyond code)
project.html        сторінка одного проєкту: project.html?id=<id проєкту>
cv.html             CV як сторінка (текст у CV в js/data.js)
repositories.html   сторінка репозиторіїв (дані з GitHub підтягуються автоматично)
js/data.js          ВЕСЬ ТЕКСТ САЙТУ: проєкти, сертифікати, навички, посилання
js/main.js          код, який будує сторінки з data.js
js/icons.js         маленькі іконки (GitHub, Drive, пошта тощо)
css/style.css       стилі
assets/img/projects      фото проєктів (WebP)
assets/img/screenshots   скріншоти live-демо (зроблені 29.11.2026)
assets/img/certificates  сертифікати й фото з подій
assets/icons/skills      кольорові іконки технологій
files/Nazar_Kleban_CV.pdf  CV для кнопки Download CV (без телефону)
```

## Як змінити текст або додати проєкт

1. Відкрий `js/data.js`.
2. Знайди потрібний проєкт у `PROJECTS` і зміни текст.
3. Щоб додати проєкт, скопіюй блок `{ id: ..., ... }` іншого проєкту і заміни дані.
   - `category`: `ml`, `software`, `web`, `hardware` або `research`.
   - Якщо посилання немає, просто не пиши його, і кнопка не з'явиться.
   - Фото поклади в `assets/img/projects/` і додай у `images`.
4. Збережи і відкрий `index.html` у браузері, щоб перевірити.

Технологія з іконкою пишеться коротким id (наприклад `"python"`, `"react"`), список є в `SKILLS`.
Будь-який інший текст (наприклад `"Alembic"`) показується як звичайний тег без іконки.

## Стиснути нове фото

Фото краще тримати до ~300 КБ. Найпростіше: https://squoosh.app (формат WebP, якість 75-80).

## Ліцензії

- Ідея шаблону: Unemployables Portfolio Template by ndoherty-xyz (CC0).
- Іконки: Devicon (MIT), Simple Icons (CC0), GitHub Octicons (MIT).
- Шрифт: Inter (SIL Open Font License).
