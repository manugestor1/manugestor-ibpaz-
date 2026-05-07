# Manugestor IBPAZ - PRD

## Overview
Mobile maintenance request management app for Igreja Batista da Paz (Baptist Church of Peace). Members submit service requests publicly; administrators authenticate via Google to manage them.

## Features
- **Public**: Landing screen, maintenance request form, success screen with tracking code, public order tracking by code.
- **Admin (Google Auth required)**: Dashboard with stats, orders list with status tabs (Pendente, Em Andamento, Concluída, Cancelada), order detail with status update / technician assignment / comments, automatic tab transition when status changes.

## Tech Stack
- **Frontend**: Expo SDK 54, React Native, Expo Router, TypeScript, AsyncStorage, lucide-react-native
- **Backend**: FastAPI, MongoDB (Motor), httpx
- **Auth**: Emergent-managed Google Auth (Bearer token via AsyncStorage)

## Routes
- `/` - Public landing
- `/solicitacao` - Service request form
- `/sucesso` - Confirmation screen
- `/rastrear` - Public order tracking
- `/admin/login` - Admin Google login
- `/admin` - Admin dashboard
- `/admin/orders` - Orders list with tabs
- `/admin/orders/[id]` - Order detail with actions

## API Endpoints
- POST `/api/auth/google/session` - Exchange session_id for token
- GET `/api/auth/me` - Current user
- POST `/api/auth/logout`
- POST `/api/orders` - Create order (public)
- GET `/api/orders/track/{code}` - Track by code (public)
- GET `/api/orders` - List (admin) with `?status=` filter
- GET `/api/orders/{id}` - Get one (admin)
- PATCH `/api/orders/{id}` - Update status/technician/comment (admin)
- GET `/api/dashboard/stats` - Stats (admin)

## Categories
Eletrica, Hidraulica, Ar Condicionado, Pintura, Alvenaria, Marcenaria, Limpeza, Jardinagem, TI / Informatica, Outros

## Priorities
Baixa, Media, Alta, Urgente

## Statuses
pendente, em_andamento, concluida, cancelada
