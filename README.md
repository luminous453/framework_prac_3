# ISS/OSDR Dashboard - Распределённый Монолит

Система мониторинга космических данных с интеграцией NASA API, ISS tracking и OSDR datasets.

## 🚀 Архитектура

Проект состоит из 5 микросервисов:

- **node_web** - Node.js/Express веб-приложение (порт 8080)
- **rust_iss** - Rust сервис для сбора космических данных (порт 8081)
- **pascal_legacy** - Legacy модуль на Pascal для генерации CSV
- **postgres** - База данных PostgreSQL (порт 5432)
- **redis** - Redis для rate limiting и кэширования (порт 6379)

## ✨ Изменения в Практической Работе №3

### Миграция с PHP Laravel на Node.js

**Выполнено:**
- ✅ Полная замена PHP Laravel на Node.js + Express
- ✅ Портирование Blade шаблонов в EJS
- ✅ Сохранены все API эндпоинты (совместимость с тестами)
- ✅ Добавлен Redis для rate limiting и кэширования
- ✅ Реализована валидация входных данных через отдельные классы
- ✅ Добавлен Rate Limiting (100 req/min per IP)
- ✅ MVC архитектура с разделением на Controllers/Services/Views
- ✅ Кэширование API-ответов (JWST, Astro Events, CMS)
- ✅ Обновлены все Dockerfile для корректного запуска

### Технологический стек Node.js сервиса

- **Express.js** - веб-фреймворк
- **EJS** - шаблонизатор
- **pg** - PostgreSQL клиент
- **ioredis** - Redis клиент
- **express-rate-limit** - Rate Limiting
- **express-validator** - валидация данных
- **axios** - HTTP клиент
- **helmet** - security headers
- **compression** - gzip сжатие

## 📋 Требования

- Docker Desktop (Windows/Mac) или Docker + Docker Compose (Linux)
- 4GB RAM минимум
- Порты 5432, 6379, 8080, 8081 должны быть свободны

## 🔧 Установка и запуск

### 1. Клонирование репозитория

```bash
git clone <repository_url>
cd framework_prac_3
```

### 2. Конфигурация переменных окружения

Файл `.env` уже настроен с необходимыми API ключами.

### 3. Запуск всех сервисов

```bash
docker-compose up --build
```

При первом запуске:
- Скачаются все образы
- Соберутся Rust, Node.js и Pascal сервисы
- Инициализируется PostgreSQL
- Запустится Redis

### 4. Доступ к приложению

После успешного запуска:

- **Web Dashboard**: http://localhost:8080
- **Rust API**: http://localhost:8081
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379

## 📡 API Эндпоинты

### Веб-страницы
- `GET /` - Редирект на dashboard
- `GET /dashboard` - Главная страница с МКС картой и JWST галереей
- `GET /osdr` - Страница с OSDR datasets

### API
- `GET /api/iss/last` - Последняя позиция МКС
- `GET /api/iss/trend` - Данные о движении МКС
- `GET /api/jwst/feed` - Галерея изображений JWST
- `GET /api/astro/events` - Астрономические события

## 🎯 Реализованные требования из ПР №3

### ✅ Доработка бэкенд-части
- **Rate-Limit**: Реализован через express-rate-limit + Redis (100 req/min)
- **Redis**: Добавлен для rate limiting и кэширования API-ответов
- **Валидация данных**: Отдельные классы валидаторов в `src/validators/`

### ✅ Паттерны и оптимизации
- **MVC архитектура**: Controllers, Services, Helpers
- **Caching Strategy**: Redis кэширование с настраиваемым TTL
- **Repository Pattern**: Централизованная работа с БД через `helpers/database.js`
- **Middleware Pattern**: Rate limiting, validation, error handling
- **Singleton Pattern**: Контроллеры и хелперы
- **Strategy Pattern**: Разные источники данных (JWST API, Rust service, DB)

### ✅ Сохранение API совместимости
Все эндпоинты остались идентичными PHP версии - готовые тесты будут работать без изменений.

## 🐳 Docker Services

### node_web
```yaml
- Порт: 8080:3000
- Образ: Node.js 20 Alpine
- Зависимости: PostgreSQL, Redis, Rust
- Health check: встроенный
```

### rust_iss
```yaml
- Порт: 8081:3000
- Сбор данных: NASA API, ISS tracking
- Периодичность: настраиваемая
```

### redis
```yaml
- Порт: 6379
- Persistence: appendonly
- Health check: redis-cli ping
```

### postgres
```yaml
- Порт: 5432
- База: monolith
- Health check: pg_isready
```

## 📊 Кэширование

- **JWST Feed**: 5 минут
- **Astro Events**: 30 минут  
- **CMS Pages**: 10 минут
- **CMS Blocks**: 10 минут

## 🔒 Безопасность

- Helmet middleware для HTTP headers
- Rate limiting на API эндпоинты
- Валидация всех входных данных
- Non-root user в Docker контейнерах
- Environment variables для sensitive data

## 🛠️ Разработка

### Локальный запуск Node.js сервиса

```bash
cd services/node-web
npm install
npm run dev
```

### Логи сервисов

```bash
# Все сервисы
docker-compose logs -f

# Конкретный сервис
docker-compose logs -f node_web
docker-compose logs -f rust_iss
```

### Остановка

```bash
docker-compose down

# С удалением volumes
docker-compose down -v
```

## 📁 Структура проекта

```
framework_prac_3/
├── docker-compose.yml          # Оркестрация всех сервисов
├── .env                        # Переменные окружения
├── db/
│   └── init.sql               # Инициализация PostgreSQL
└── services/
    ├── node-web/              # Node.js веб-приложение (НОВОЕ)
    │   ├── src/
    │   │   ├── server.js
    │   │   ├── routes/
    │   │   ├── controllers/
    │   │   ├── validators/
    │   │   ├── middleware/
    │   │   └── helpers/
    │   ├── views/
    │   ├── package.json
    │   └── Dockerfile
    ├── rust-iss/              # Rust сервис (обновлен)
    │   ├── src/
    │   ├── Cargo.toml
    │   └── Dockerfile
    └── pascal-legacy/         # Pascal Legacy (обновлен)
        ├── legacy.pas
        └── Dockerfile
```

## 🎓 Выполненные задачи

1. ✅ Переписан PHP Laravel сервис на Node.js/Express
2. ✅ Портированы все Blade views в EJS
3. ✅ Добавлен Redis для кэширования и rate limiting
4. ✅ Реализованы валидаторы для входных данных
5. ✅ Добавлен rate limiting (100 req/min per IP)
6. ✅ Исправлены все Dockerfile для корректной работы
7. ✅ Обновлен docker-compose.yml
8. ✅ Сохранена полная совместимость API эндпоинтов

## 📝 Примечания

- Все API ключи уже настроены в `.env`
- При первом запуске может потребоваться 2-3 минуты для инициализации
- Rust сервис начнёт собирать данные автоматически
- Pascal legacy генерирует CSV каждые 5 минут

## 🆘 Troubleshooting

### Порт уже занят
```bash
# Windows
netstat -ano | findstr :8080
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:8080 | xargs kill -9
```

### Проблемы с Docker
```bash
docker-compose down -v
docker system prune -a
docker-compose up --build
```

### Логи для отладки
```bash
docker-compose logs --tail=100 node_web
docker-compose logs --tail=100 rust_iss
```

## 👥 Авторы

Практическая работа №3 - Переход с PHP Laravel на Node.js/Express

---

**Статус**: ✅ Готово к тестированию и деплою
