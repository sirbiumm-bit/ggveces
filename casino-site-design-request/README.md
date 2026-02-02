# BOFORD — казино (React + Vite + Tailwind)

Этот проект — статический SPA на React/Vite. Его можно разместить на GitHub Pages, Netlify, Vercel, Cloudflare Pages и любом обычном хостинге.

> Важно: проект использует **localStorage** для хранения аккаунтов/сессии. На разных устройствах/браузерах данные не синхронизируются.

## Локальный запуск

```bash
npm install
npm run dev
```

## Сборка

```bash
npm run build
```

Папка сборки: `dist/`.

---

## Деплой на GitHub Pages (2 варианта)

### Вариант A (рекомендуется): `docs/` + ветка `main`

1. Соберите проект:

```bash
npm run build
```

2. Скопируйте содержимое `dist/` в папку `docs/` в корне репозитория.
3. В настройках репозитория: **Settings → Pages → Build and deployment**
   - Source: **Deploy from a branch**
   - Branch: **main**
   - Folder: **/docs**

GitHub Pages будет отдавать `docs/index.html`.

### Вариант B: GitHub Actions (автодеплой)

Добавьте workflow `.github/workflows/deploy.yml` (пример ниже) и включите Pages.

> Если репозиторий не в корне домена, а в подпапке (`https://user.github.io/repo/`), то Vite обычно требует `base: '/repo/'`. В этом проекте `vite.config.ts` менять нельзя, поэтому используйте вариант A (docs) + **кастомный домен**, либо хостинг типа Netlify/Vercel.

---

## Деплой на Netlify (самый простой)

- Build command: `npm run build`
- Publish directory: `dist`

Netlify автоматически правильно настроит SPA-роутинг.

## Деплой на Vercel

- Framework: Vite
- Build command: `npm run build`
- Output directory: `dist`

## Деплой на обычный хостинг + домен

1. Выполните `npm run build`
2. Загрузите **все файлы** из `dist/` в корень сайта на хостинге.
3. Включите SPA fallback (если есть маршруты). Для простого сайта без настоящих URL-роутов обычно достаточно `index.html`.

### SPA fallback примеры

**Nginx**

```nginx
location / {
  try_files $uri $uri/ /index.html;
}
```

**Apache (.htaccess)**

```apache
RewriteEngine On
RewriteBase /
RewriteRule ^index\.html$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]
```

---

## Кастомный домен

На платформах GitHub Pages/Netlify/Vercel:
- добавьте домен в настройках проекта
- включите HTTPS
- укажите DNS записи (A/CNAME) согласно подсказкам платформы

---

## Примечания по путям (assets)

В `index.html` используется `/src/main.tsx`, а в сборке Vite генерирует корректные пути внутри `dist/`. 
Если вы деплоите проект **в корень домена**, всё будет работать без дополнительных настроек.
