# Emergent Auth Testing Playbook (Manugestor IBPAZ)

## Setup test session
```bash
mongosh --eval "
use('test_database');
var userId = 'test-user-' + Date.now();
var sessionToken = 'test_session_' + Date.now();
db.users.insertOne({
  user_id: userId,
  email: 'admin@ibpaz.test',
  name: 'Admin Teste',
  picture: 'https://via.placeholder.com/150',
  created_at: new Date()
});
db.user_sessions.insertOne({
  user_id: userId,
  session_token: sessionToken,
  expires_at: new Date(Date.now() + 7*24*60*60*1000),
  created_at: new Date()
});
print('Session token: ' + sessionToken);
"
```

## Test backend endpoints
```bash
TOKEN=<paste_session_token>
BASE=https://stock-admin-7.preview.emergentagent.com

# /api/auth/me
curl -H "Authorization: Bearer $TOKEN" $BASE/api/auth/me

# Public order create (no auth)
curl -X POST -H "Content-Type: application/json" $BASE/api/orders \
  -d '{"name":"João","phone":"1199","location":"Sala 1","category":"Eletrica","priority":"Alta","description":"Lampada queimada"}'

# List orders (admin)
curl -H "Authorization: Bearer $TOKEN" $BASE/api/orders

# Update status (admin)
curl -X PATCH -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  $BASE/api/orders/<id> -d '{"status":"em_andamento"}'

# Stats
curl -H "Authorization: Bearer $TOKEN" $BASE/api/dashboard/stats
```
