# Artist Portfolio & CMS for CindyNight 🎨

Учебный проект персонального сайта-визитки для художника с интегрированной панелью управления. Приложение построено на **Next.js** с использованием **TypeScript**, где фронтенд и бэкенд объединены в одном репозитории.

## 📖 Описание проекта

Сайт демонстрирует творческие работы и контакты художника. Контент обновляется через административную панель. Данные хранятся в локальных JSON-файлах в `src/data`, изображения работ — в `public/uploads` (загрузка из админки).

**Основные функции:**

- **Визитка:** главная страница с именем, ролью, био и блоком навыков.
- **Портфолио:** галерея карточек работ из JSON.
- **Админ-панель:** только по прямому URL `/admin` (в шапке ссылки нет). Вход: `/admin/login`; пароль и секрет — в `.env.local` (см. ниже).
- **Обратная связь / заказы:** форма на главной (блок «Предложение работы»): контакты, описание задачи, бюджет, до 3 файлов ТЗ. Заявки пишутся в `src/data/feedback.json`, файлы — в `public/uploads/briefs/`. Просмотр и обработка — вкладка **Заявки** в админке: фильтры «Все / Активные / Выполненные», перенос в выполненные и обратно (`PATCH`), удаление с подтверждением (`DELETE`, вложения из `uploads/briefs/` удаляются с диска).
- **Футер:** ссылки на контакты — иконки email, GitHub и Telegram (если указан в профиле), с подсказками и `aria-label` для доступности.

## 🛠 Технологический стек

- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **Данные:** JSON + `public/uploads`
- **Frontend:** React, Tailwind CSS

## 📂 Структура проекта

```text
├── src/
│   ├── middleware.ts                 # защита /admin и CMS API (JWT cookie)
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── login/route.ts   # POST — выдача httpOnly cookie
│   │   │   │   └── logout/route.ts  # POST — сброс сессии
│   │   │   ├── feedback/route.ts     # POST заявка (публично), GET список (админ)
│   │   │   └── feedback/[id]/route.ts  # PATCH completed, DELETE + очистка вложений
│   │   │   ├── upload/route.ts       # POST загрузка изображения
│   │   │   └── works/
│   │   │       ├── route.ts          # GET список, POST создать
│   │   │       └── [id]/route.ts     # GET / PUT / DELETE по id
│   │   ├── admin/
│   │   │   ├── login/page.tsx        # страница входа
│   │   │   └── page.tsx              # панель (после авторизации)
│   │   ├── layout.tsx
│   │   ├── page.tsx                  # публичное портфолио
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/                       # кнопки, поля ввода
│   │   ├── Feedback/                 # форма заявок на главной
│   │   ├── Admin/                    # формы админки
│   │   └── Layout/                   # шапка, футер, hero
│   ├── lib/
│   │   ├── storage.ts
│   │   └── types.ts
│   └── data/
│       ├── works.json
│       ├── feedback.json
│       └── profile.json
├── public/
│   └── uploads/                      # превью работ + briefs/ (ТЗ из формы)
├── next.config.ts
├── package.json
└── tsconfig.json
```

## 🚀 Установка и запуск

Требуется [Bun](https://bun.sh).

```bash
cd practice_next
cp .env.example .env.local
# Заполните ADMIN_PASSWORD и AUTH_SECRET (≥32 символов), затем:
bun install
bun run dev
```

Сборка и прод:

```bash
bun run build
bun run start
```

Линт:

```bash
bun run lint
```

Сайт: [http://localhost:3000](http://localhost:3000) — секции **Hero**, **Портфолио**, **Заявка** переключаются в шапке (`?section=hero|portfolio|feedback`), без прокрутки всей страницы. Панель: [http://localhost:3000/admin?tab=profile](http://localhost:3000/admin?tab=profile) — вкладки **Профиль**, **Работы**, **Заявки** в шапке (`?tab=profile|works|submissions`).

### Переменные окружения

| Переменная | Назначение |
|------------|------------|
| `ADMIN_PASSWORD` | Пароль для входа в панель |
| `AUTH_SECRET` | Ключ HMAC для JWT (минимум **32** символа; для генерации: `openssl rand -base64 32`) |

Cookie сессии: **httpOnly**, **SameSite=Lax**, в production добавляется **Secure**. API изменения данных (`/api/profile`, `/api/works`, `/api/upload`) и **все методы `/api/feedback` кроме POST на корень** (в т.ч. `GET`, `PATCH/DELETE /api/feedback/[id]`) требуют сессии; **POST `/api/feedback`** открыт для отправки формы с главной (лимит запросов по IP). Лимит неудачных попыток входа с одного IP — отдельно для `/api/auth/login`.

### API заявок (кратко)

| Метод и путь | Доступ | Назначение |
|--------------|--------|------------|
| `POST /api/feedback` | публично (rate limit) | новая заявка, поле `completed: false` |
| `GET /api/feedback` | только админ | список заявок |
| `PATCH /api/feedback/[id]` | только админ | тело `{ "completed": true \| false }` |
| `DELETE /api/feedback/[id]` | только админ | удаление записи; файлы вложений по URL из `public/uploads/briefs/` снимаются с диска |

> Не публикуйте `.env.local` и не используйте простой пароль в продакшене.

## ⚙️ Техническая логика

- **Rendering:** Server Components на главной для данных из JSON.
- **Auth:** JWT (библиотека `jose`) в cookie, проверка в `src/middleware.ts`; пароль сравнивается через SHA-256 и `timingSafeEqual`.
- **API Routes:** эндпоинты в `src/app/api` обновляют `src/data/*.json` и пишут файлы в `public/uploads` (после входа в панель).
- **Storage:** изменения из админки сохраняются на диск в каталоге проекта; заявки читаются/пишутся целиком через `Storage.getFeedbackRequests` / `setFeedbackRequests`, у старых JSON-записей без поля `completed` при чтении подставляется `false`.
