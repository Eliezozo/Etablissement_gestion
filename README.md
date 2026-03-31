# 🎓 EduQR — Application de Gestion Scolaire par QR Code

MVP complet permettant aux établissements scolaires de gérer les élèves et leurs documents via des QR codes imprimés sur les cartes scolaires.

---

## 📁 Structure du projet

```
eduqr/
├── backend/              # API REST Node.js + Express
│   ├── config/           # Configuration Supabase
│   ├── middleware/        # Auth, upload, gestion erreurs
│   ├── routes/            # Routes API
│   ├── .env.example      # Variables d'environnement
│   ├── server.js          # Point d'entrée
│   └── package.json
├── frontend/              # Interface React
│   ├── public/
│   ├── src/
│   │   ├── components/    # Composants réutilisables
│   │   ├── pages/         # Pages (Admin, Public)
│   │   ├── hooks/         # Custom hooks
│   │   └── utils/         # Utilitaires
│   ├── .env.example
│   └── package.json
├── supabase/
│   └── schema.sql         # Schéma base de données
└── docker-compose.yml     # Dev local (optionnel)
```

---

## 🚀 Installation rapide

### 1. Prérequis

- Node.js >= 18
- Compte Supabase (gratuit sur supabase.com)

### 2. Supabase — Configuration

1. Créer un projet sur [supabase.com](https://supabase.com)
2. Aller dans **SQL Editor** et exécuter `supabase/schema.sql`
3. Créer un bucket Storage nommé `student-documents` (accès public)
4. Récupérer les clés dans **Project Settings > API**

### 3. Backend

```bash
cd backend
cp .env.example .env
# Remplir les variables dans .env
npm install
npm run dev
```

### 4. Frontend

```bash
cd frontend
cp .env.example .env
# Remplir VITE_API_URL=http://localhost:3001
npm install
npm run dev
```

### 5. Accès

- **Admin** : http://localhost:5173/admin  
  Login : `admin` / `admin123`
- **Vue publique** : http://localhost:5173/student/:token

---

## 🔑 Variables d'environnement

### Backend (`backend/.env`)

```
PORT=3001
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_SERVICE_KEY=eyJ...
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
JWT_SECRET=change_me_in_production
```

### Frontend (`frontend/.env`)

```
VITE_API_URL=http://localhost:3001
```

---

## 📡 API Endpoints

| Méthode | Route | Description | Auth |
|---------|-------|-------------|------|
| POST | `/api/auth/login` | Connexion admin | Non |
| GET | `/api/students` | Liste élèves | Oui |
| POST | `/api/students` | Créer élève | Oui |
| PUT | `/api/students/:id` | Modifier élève | Oui |
| DELETE | `/api/students/:id` | Supprimer élève | Oui |
| GET | `/api/students/:id/qr` | QR code PNG | Oui |
| GET | `/api/public/student/:token` | Profil public | Non |
| GET | `/api/documents/:studentId` | Docs d'un élève | Oui |
| POST | `/api/documents/:studentId` | Upload PDF | Oui |
| DELETE | `/api/documents/:id` | Supprimer doc | Oui |

---

## 🔮 Évolutions prévues

- Signed URLs temporaires (sécurité)
- Multi-établissements
- Notifications push
- App mobile React Native
- Statistiques de consultation
