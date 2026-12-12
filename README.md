# KharchaMate

Student expense tracker with budgets, charts, receipt scanning, savings goals and AI money tips.

## Setup

You need **Node.js 22+** and MongoDB (local, or a free MongoDB Atlas cluster).

```bash
npm run install:all                      # root, server and client dependencies
cp server/.env.example server/.env       # Windows: copy server\.env.example server\.env
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"   # paste into JWT_SECRET
npm run dev                              # API on :5000, app on http://localhost:5173
```

No local MongoDB? Either put your Atlas connection string in `MONGO_URI`, or run `docker run -d -p 27017:27017 mongo:8`.

On macOS, port 5000 is often taken by AirPlay Receiver. If so, set `PORT=5050` in `server/.env` and change the proxy target in `client/vite.config.js` to match.

```bash
npm test                                 # unit tests
npm run build                            # production build of the client
NODE_ENV=production npm start            # one server for API and app, on PORT
```

In production, serve over HTTPS (the login cookie is marked `Secure`), set `CLIENT_URL` to your address, and if a reverse proxy sits in front, add `app.set('trust proxy', 1)` in `server/app.js` so rate limits see real client addresses.

## Environment variables (`server/.env`)

| Name | Required | Purpose |
|---|---|---|
| `MONGO_URI` | yes | Database connection string |
| `JWT_SECRET` | yes | At least 32 characters |
| `JWT_EXPIRES_IN` | no | Default `7d` (the cookie itself lasts 7 days) |
| `PORT` | no | Default `5000` |
| `CLIENT_URL` | no | Default `http://localhost:5173` |
| `GEMINI_API_KEY` | no | Without it, tips are rule-based and receipts are parsed locally |
| `GEMINI_MODEL` | no | Default `gemini-3.8-flash` |

The client needs no environment variables.

## Folder structure

```
kharchamate/
├── client/
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js
│   │   ├── components/
│   │   │   ├── AIAdvisorCard.jsx
│   │   │   ├── AlertBanner.jsx
│   │   │   ├── BudgetProgress.jsx
│   │   │   ├── CategoryBadge.jsx
│   │   │   ├── ExpenseFormModal.jsx
│   │   │   ├── ExpenseTable.jsx
│   │   │   ├── HealthScore.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProfileModal.jsx
│   │   │   ├── SavingsGoals.jsx
│   │   │   ├── SpendingCharts.jsx
│   │   │   └── StatCards.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── ToastContext.jsx
│   │   ├── lib/
│   │   │   └── ocr.js
│   │   ├── pages/
│   │   │   ├── AuthPage.jsx
│   │   │   └── Dashboard.jsx
│   │   ├── utils/
│   │   │   ├── categories.js
│   │   │   ├── format.js
│   │   │   ├── receiptParser.js
│   │   │   └── trend.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── tests/
│   │   └── client.test.js
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── config/
│   │   ├── db.js
│   │   └── env.js
│   ├── controllers/
│   │   ├── aiController.js
│   │   ├── authController.js
│   │   ├── budgetController.js
│   │   ├── expenseController.js
│   │   └── goalController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── errors.js
│   ├── models/
│   │   ├── Budget.js
│   │   ├── Expense.js
│   │   ├── SavingsGoal.js
│   │   └── User.js
│   ├── routes/
│   │   ├── aiRoutes.js
│   │   ├── authRoutes.js
│   │   ├── budgetRoutes.js
│   │   ├── expenseRoutes.js
│   │   └── goalRoutes.js
│   ├── services/
│   │   ├── gemini.js
│   │   └── summaryService.js
│   ├── tests/
│   │   ├── core.test.js
│   │   └── validation.test.js
│   ├── utils/
│   │   ├── alerts.js
│   │   ├── categories.js
│   │   ├── dates.js
│   │   ├── health.js
│   │   ├── money.js
│   │   ├── snapshot.js
│   │   ├── stats.js
│   │   ├── summary.js
│   │   └── tips.js
│   ├── validators/
│   │   └── schemas.js
│   ├── .env.example
│   ├── app.js
│   ├── package.json
│   └── server.js
├── .gitignore
└── package.json
```

## API

All routes except register, login, logout and health need the login cookie.

| Method and path | What it does |
|---|---|
| `POST /api/auth/register`, `/login`, `/logout` | Account and session |
| `GET /api/auth/me`, `PATCH /api/auth/profile` | Current user, name and allowance |
| `GET /api/expenses?month=&category=&q=` | List |
| `POST /api/expenses`, `PUT` / `DELETE /api/expenses/:id` | Create, edit, delete |
| `GET /api/expenses/summary?period=week\|month&today=` | Stats, trend, budgets, alerts, forecast, health score |
| `GET /api/budgets?month=`, `PUT /api/budgets` | Limits for a month |
| `GET` / `POST /api/goals`, `PUT` / `DELETE /api/goals/:id` | Savings goals |
| `POST /api/goals/:id/contributions` | Add money, or withdraw with a negative amount |
| `POST /api/ai/insights` | 3–4 saving tips |
| `POST /api/ai/parse-receipt` | Structure receipt text with Gemini |

## How the numbers work

- **Remaining pocket money** = allowance − spent this month − money moved to goals this month. Unspent money does not roll over to the next month.
- **Forecast** = spent so far ÷ days elapsed × days in the month. A large one-off early in the month (books, a bus pass) inflates it.
- **Health score** = budget adherence (50) + savings rate (30) + consistency (20). Parts without data are left out and the rest rescaled. See `server/utils/health.js`.
- **Alerts** start at 80% of a limit and turn red at 100%.
- **Weeks** run Monday to Sunday.

## Choices that differ from the original brief

- **Gemini SDK:** uses `@google/genai`, because `@google/generative-ai` is deprecated.
- **Token storage:** JWT in an HTTP-only cookie, not `localStorage`, so page scripts cannot read it.

## Privacy and limits

- Receipt photos stay in the browser. With "Improve with AI" ticked, the recognised **text** is sent to Gemini, and may include anything printed on the receipt.
- AI insights send only numbers: allowance, category totals and limits, weekly totals and the forecast.
- On first scan, Tesseract.js downloads its engine and English language data, so it needs internet. OCR can misread `₹` as a digit, so check the amount.
- No password reset or email verification.
- Two savings allocations sent at exactly the same moment to different goals could together exceed the leftover amount.
