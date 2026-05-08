from fastapi import FastAPI, APIRouter, HTTPException, Header, Request
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import uuid
import string
import random
import httpx
import asyncio
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Literal
from datetime import datetime, timezone, timedelta

try:
    import resend  # type: ignore
except Exception:
    resend = None


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

EMERGENT_AUTH_URL = "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data"

RESEND_API_KEY = os.environ.get("RESEND_API_KEY", "").strip()
SENDER_EMAIL = os.environ.get("SENDER_EMAIL", "onboarding@resend.dev").strip()
ADMIN_EMAIL = os.environ.get("ADMIN_EMAIL", "").strip()
APP_NAME = os.environ.get("APP_NAME", "Manugestor IBPAZ").strip()

if RESEND_API_KEY and resend is not None:
    resend.api_key = RESEND_API_KEY

# ==================== Models ====================

CategoryType = Literal[
    "Eletrica", "Hidraulica", "Ar Condicionado", "Pintura",
    "Alvenaria", "Marcenaria", "Limpeza", "Jardinagem",
    "TI / Informatica", "Outros"
]
PriorityType = Literal["Baixa", "Media", "Alta", "Urgente"]
StatusType = Literal["pendente", "em_andamento", "concluida", "cancelada"]


class User(BaseModel):
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    created_at: datetime


class SessionExchangeRequest(BaseModel):
    session_id: str


class AuthMeResponse(BaseModel):
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    session_token: str


class OrderCreate(BaseModel):
    name: str
    phone: str
    location: str
    category: CategoryType
    priority: PriorityType
    description: str
    photos: Optional[List[str]] = None  # base64 data URLs, max 3


class OrderUpdate(BaseModel):
    status: Optional[StatusType] = None
    technician: Optional[str] = None
    comment: Optional[str] = None


class Comment(BaseModel):
    text: str
    author: str
    created_at: datetime


class Order(BaseModel):
    id: str
    tracking_code: str
    name: str
    phone: str
    location: str
    category: str
    priority: str
    description: str
    status: str
    technician: Optional[str] = None
    comments: List[Comment] = []
    photos: List[str] = []
    created_at: datetime
    updated_at: datetime


class StatsResponse(BaseModel):
    total: int
    pendente: int
    em_andamento: int
    concluida: int
    cancelada: int


# ==================== Helpers ====================

def generate_tracking_code() -> str:
    return "MG-" + "".join(random.choices(string.ascii_uppercase + string.digits, k=6))


async def get_current_user(authorization: Optional[str] = Header(None)) -> dict:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing authorization")
    token = authorization.replace("Bearer ", "").strip()
    session = await db.user_sessions.find_one({"session_token": token}, {"_id": 0})
    if not session:
        raise HTTPException(status_code=401, detail="Invalid session")
    expires_at = session["expires_at"]
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Session expired")
    user = await db.users.find_one({"user_id": session["user_id"]}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    user["session_token"] = token
    return user


def serialize_order(doc: dict) -> dict:
    doc.pop("_id", None)
    return doc


# ==================== Email helper ====================

async def send_admin_new_order_email(order: dict) -> None:
    """Notify admin via Resend when a new order is created. No-ops if not configured."""
    if not RESEND_API_KEY or resend is None or not ADMIN_EMAIL:
        logger.info("[email-mock] Nova ordem %s — admin email não configurado", order.get("tracking_code"))
        return
    photos_count = len(order.get("photos") or [])
    html = f"""
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#1A1C1B">
      <div style="background:#233D30;color:#fff;padding:20px;border-radius:12px 12px 0 0">
        <div style="font-size:11px;letter-spacing:2px;opacity:.8">{APP_NAME.upper()}</div>
        <h2 style="margin:6px 0 0 0">Nova solicitação aberta</h2>
      </div>
      <div style="background:#F9F8F6;padding:20px;border-radius:0 0 12px 12px;border:1px solid #E5E1DA;border-top:none">
        <p style="margin:0 0 16px 0">Uma nova ordem de serviço foi registrada no sistema.</p>
        <table style="width:100%;border-collapse:collapse;font-size:14px">
          <tr><td style="padding:6px 0;color:#5C635F;width:120px">Código</td><td style="padding:6px 0;font-weight:700;color:#233D30">{order['tracking_code']}</td></tr>
          <tr><td style="padding:6px 0;color:#5C635F">Solicitante</td><td style="padding:6px 0">{order['name']}</td></tr>
          <tr><td style="padding:6px 0;color:#5C635F">Telefone</td><td style="padding:6px 0">{order['phone']}</td></tr>
          <tr><td style="padding:6px 0;color:#5C635F">Local</td><td style="padding:6px 0">{order['location']}</td></tr>
          <tr><td style="padding:6px 0;color:#5C635F">Categoria</td><td style="padding:6px 0">{order['category']}</td></tr>
          <tr><td style="padding:6px 0;color:#5C635F">Prioridade</td><td style="padding:6px 0;font-weight:700">{order['priority']}</td></tr>
          {f'<tr><td style="padding:6px 0;color:#5C635F">Fotos</td><td style="padding:6px 0">{photos_count} anexada(s)</td></tr>' if photos_count else ''}
        </table>
        <div style="margin-top:18px;padding:14px;background:#fff;border-radius:8px;border:1px solid #E5E1DA">
          <div style="font-size:11px;font-weight:700;letter-spacing:1.2px;color:#8A928D;margin-bottom:6px">DESCRIÇÃO</div>
          <div style="font-size:14px;line-height:1.5">{order['description']}</div>
        </div>
        <p style="margin:24px 0 0 0;font-size:12px;color:#8A928D">Acesse o painel administrativo para gerenciar esta ordem.</p>
      </div>
    </div>
    """
    try:
        await asyncio.to_thread(
            resend.Emails.send,
            {
                "from": SENDER_EMAIL,
                "to": [ADMIN_EMAIL],
                "subject": f"[{APP_NAME}] Nova ordem {order['tracking_code']} — {order['priority']}",
                "html": html,
            },
        )
        logger.info("Admin email sent for order %s", order["tracking_code"])
    except Exception as e:
        logger.warning("Failed to send admin email: %s", e)


# ==================== Auth ====================

@api_router.post("/auth/google/session", response_model=AuthMeResponse)
async def auth_google_session(payload: SessionExchangeRequest):
    """Exchange Emergent session_id for our session_token (mobile-friendly: returns token)."""
    async with httpx.AsyncClient(timeout=15.0) as http:
        try:
            resp = await http.get(EMERGENT_AUTH_URL, headers={"X-Session-ID": payload.session_id})
        except Exception as e:
            raise HTTPException(status_code=502, detail=f"Auth provider unreachable: {e}")
    if resp.status_code != 200:
        raise HTTPException(status_code=401, detail="Invalid session_id")
    data = resp.json()
    email = data["email"]
    name = data.get("name", email)
    picture = data.get("picture")
    session_token = data["session_token"]

    existing = await db.users.find_one({"email": email}, {"_id": 0})
    if existing:
        user_id = existing["user_id"]
        await db.users.update_one({"email": email}, {"$set": {"name": name, "picture": picture}})
    else:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        await db.users.insert_one({
            "user_id": user_id,
            "email": email,
            "name": name,
            "picture": picture,
            "created_at": datetime.now(timezone.utc),
        })

    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    await db.user_sessions.update_one(
        {"session_token": session_token},
        {"$set": {
            "user_id": user_id,
            "session_token": session_token,
            "expires_at": expires_at,
            "created_at": datetime.now(timezone.utc),
        }},
        upsert=True,
    )

    return AuthMeResponse(
        user_id=user_id, email=email, name=name, picture=picture, session_token=session_token
    )


@api_router.get("/auth/me", response_model=AuthMeResponse)
async def auth_me(user: dict = None, authorization: Optional[str] = Header(None)):
    user = await get_current_user(authorization)
    return AuthMeResponse(
        user_id=user["user_id"],
        email=user["email"],
        name=user["name"],
        picture=user.get("picture"),
        session_token=user["session_token"],
    )


@api_router.post("/auth/logout")
async def logout(authorization: Optional[str] = Header(None)):
    if authorization and authorization.startswith("Bearer "):
        token = authorization.replace("Bearer ", "").strip()
        await db.user_sessions.delete_one({"session_token": token})
    return {"ok": True}


# ==================== Orders (Public) ====================

@api_router.post("/orders", response_model=Order)
async def create_order(payload: OrderCreate):
    now = datetime.now(timezone.utc)
    photos = (payload.photos or [])[:3]
    order = {
        "id": str(uuid.uuid4()),
        "tracking_code": generate_tracking_code(),
        "name": payload.name.strip(),
        "phone": payload.phone.strip(),
        "location": payload.location.strip(),
        "category": payload.category,
        "priority": payload.priority,
        "description": payload.description.strip(),
        "status": "pendente",
        "technician": None,
        "comments": [],
        "photos": photos,
        "created_at": now,
        "updated_at": now,
    }
    await db.orders.insert_one(order.copy())
    # Fire and forget admin notification
    asyncio.create_task(send_admin_new_order_email(order))
    return Order(**serialize_order(order))


@api_router.get("/orders/track/{tracking_code}", response_model=Order)
async def track_order(tracking_code: str):
    order = await db.orders.find_one({"tracking_code": tracking_code.upper()}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Ordem nao encontrada")
    return Order(**order)


# ==================== Orders (Admin) ====================

@api_router.get("/orders", response_model=List[Order])
async def list_orders(
    status: Optional[str] = None,
    authorization: Optional[str] = Header(None),
):
    await get_current_user(authorization)
    query = {}
    if status:
        query["status"] = status
    cursor = db.orders.find(query, {"_id": 0}).sort("created_at", -1)
    docs = await cursor.to_list(1000)
    return [Order(**d) for d in docs]


@api_router.get("/orders/{order_id}", response_model=Order)
async def get_order(order_id: str, authorization: Optional[str] = Header(None)):
    await get_current_user(authorization)
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Ordem nao encontrada")
    return Order(**order)


@api_router.patch("/orders/{order_id}", response_model=Order)
async def update_order(
    order_id: str,
    payload: OrderUpdate,
    authorization: Optional[str] = Header(None),
):
    user = await get_current_user(authorization)
    update: dict = {"updated_at": datetime.now(timezone.utc)}
    push: dict = {}
    if payload.status is not None:
        update["status"] = payload.status
    if payload.technician is not None:
        update["technician"] = payload.technician.strip() or None
    if payload.comment:
        push["comments"] = {
            "text": payload.comment.strip(),
            "author": user["name"],
            "created_at": datetime.now(timezone.utc),
        }

    ops: dict = {"$set": update}
    if push:
        ops["$push"] = push

    from pymongo import ReturnDocument
    result = await db.orders.find_one_and_update(
        {"id": order_id}, ops, projection={"_id": 0}, return_document=ReturnDocument.AFTER
    )
    if not result:
        # motor returns updated doc when return_document=True (ReturnDocument.AFTER expected)
        # fallback fetch
        result = await db.orders.find_one({"id": order_id}, {"_id": 0})
        if not result:
            raise HTTPException(status_code=404, detail="Ordem nao encontrada")
    return Order(**result)


# ==================== Dashboard ====================

@api_router.get("/dashboard/stats", response_model=StatsResponse)
async def dashboard_stats(authorization: Optional[str] = Header(None)):
    await get_current_user(authorization)
    pipeline = [{"$group": {"_id": "$status", "count": {"$sum": 1}}}]
    counts = {"pendente": 0, "em_andamento": 0, "concluida": 0, "cancelada": 0}
    total = 0
    async for row in db.orders.aggregate(pipeline):
        if row["_id"] in counts:
            counts[row["_id"]] = row["count"]
        total += row["count"]
    return StatsResponse(total=total, **counts)


@api_router.get("/")
async def root():
    return {"message": "Manugestor IBPAZ API"}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
