# Manugestor IBPAZ - PRD

## Overview
Mobile maintenance request management app for Igreja Batista da Paz. Public users submit service requests; admins manage them via Google login.

## Features
### Public
- Landing screen (with professional cathedral hero image)
- Maintenance request form: Nome, Telefone, Local, Categoria, Prioridade, Descrição, **+ até 3 Fotos (base64)**
- Success screen with tracking code
- Public order tracking by tracking code

### Admin (Google Auth)
- Dashboard with stats (Pendente, Em Andamento, Concluída, Cancelada)
- Orders list with status tabs and automatic transitions
- Order detail: status update, technician assignment, comments, **photo gallery with zoom modal**

### Notifications
- **Email para admin** (`ibpazmanutencao@gmail.com`) ao criar nova ordem — via Resend
  - Ativa quando `RESEND_API_KEY` for definida em `/app/backend/.env`
  - Sem a chave: log graceful no-op (`[email-mock] Nova ordem MG-XXXX`)

## Tech Stack
- **Frontend**: Expo SDK 54, React Native, Expo Router, TypeScript, AsyncStorage, lucide-react-native, expo-image-picker
- **Backend**: FastAPI, MongoDB (Motor), httpx, resend
- **Auth**: Emergent Google Auth (Bearer token via AsyncStorage)

## API Endpoints
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/google/session` | – | Exchange session_id for token |
| GET  | `/api/auth/me` | Bearer | Current user |
| POST | `/api/auth/logout` | Bearer | Logout |
| POST | `/api/orders` | – | Create order (public, accepts photos[]≤3) |
| GET  | `/api/orders/track/{code}` | – | Public tracking |
| GET  | `/api/orders` | Bearer | List with `?status=` filter |
| GET  | `/api/orders/{id}` | Bearer | Get one |
| PATCH| `/api/orders/{id}` | Bearer | Update status / technician / comment |
| GET  | `/api/dashboard/stats` | Bearer | Stats |

## Environment (backend/.env)
- `MONGO_URL`, `DB_NAME` (already set)
- `RESEND_API_KEY` — opcional (empty = mock)
- `SENDER_EMAIL` (default: `onboarding@resend.dev`)
- `ADMIN_EMAIL` = `ibpazmanutencao@gmail.com`
- `APP_NAME` = `Manugestor IBPAZ`

## Constants
- Categories: Eletrica, Hidraulica, Ar Condicionado, Pintura, Alvenaria, Marcenaria, Limpeza, Jardinagem, TI / Informatica, Outros
- Priorities: Baixa, Media, Alta, Urgente
- Statuses: pendente, em_andamento, concluida, cancelada

## Tests
- 21/21 backend pytest passing (auth, orders, photos, email-mock, dashboard)
- Frontend flows verified: public form (with photos), admin login redirect, dashboard stats, orders tabs, order detail with photo zoom
