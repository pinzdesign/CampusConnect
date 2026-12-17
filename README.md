# CampusConnect

CampusConnect er en fullstack-platform, der forbinder studerende på samme uddannelse og uddannelsesinstitution. Platformen giver studerende mulighed for at dele opslag, interagere gennem likes og kommentarer samt kommunikere via private beskeder i realtid.

Projektet består af en webapplikation og en mobilapplikation, som benytter en fælles backend og database.

Projektet er udviklet i forbindelse med fagene Fullstack Development, Databases II og Environments.

## Live demonstration

- [CampusConnect – Web Live version](https://campusconnectweb-61t0.onrender.com/)

N.B. Render free plan går i dvale, det kane tage nogle få minutter

## Techstack

| Komponent | Teknologier |
|---|---|
| Webfrontend | React, TypeScript, Vite, React Router |
| Mobilfrontend | React Native, Expo, TypeScript |
| Backend | Node.js, NestJS, REST API, Prisma ORM |
| Database | PostgreSQL |
| Autentifikation | JWT, bcrypt, Expo SecureStore |
| Realtidskommunikation | Socket.IO |
| Containerisering | Docker, Docker Compose, Nginx |
| Versionsstyring og deployment | GitHub, Render, Supabase |

## Installation

### Forudsætninger

- Git
- Docker Desktop
- Node.js 24 og npm
- Android Studio med Android-emulator (til mobilapplikationen)

### 1. Klon projektet

Klon dette repository, og åbn projektets rodmappe i en terminal.

### 2. Konfiguration af miljøvariabler

Opret en `.env`-fil i projektets rodmappe:

```powershell
Copy-Item .env.example .env
```

Angiv unikke og sikre værdier for `POSTGRES_PASSWORD`, `APP_DB_PASSWORD` og `JWT_SECRET`

Kør kommandoen separat for hver værdi.

### 3. Start applikationen

Sørg for, at Docker Desktop kører, og udfør følgende kommando fra projektets rodmappe:

```powershell
docker compose up --build -d
```

Databasestruktur, constraints, brugerrettigheder og demodata oprettes automatisk ved første initialisering af databasen.

| Tjeneste | Adresse |
|---|---|
| Webapplikation | http://localhost:5173 |
| Backend API | http://localhost:3000 |
| Database health check | http://localhost:3000/health/database |
| PostgreSQL | localhost:5433 |

### 4. Start mobilapplikationen

Docker-miljøet skal fortsat køre.

```powershell
cd mobile
npm ci
Copy-Item .env.example .env
```

Kontrollér, at `mobile/.env` indeholder:

```env
EXPO_PUBLIC_API_URL=http://localhost:3000
```

Start en Android-emulator gennem Android Studio.

Hvis ADB ikke er tilgængelig i terminalen, kan Android SDK Platform Tools tilføjes til PATH med følgende kommando:

```powershell
$env:Path += ";$env:LOCALAPPDATA\Android\Sdk\platform-tools"
```

Konfigurér port forwarding, og start Expo:

```powershell
adb reverse tcp:3000 tcp:3000
npx expo start
```

Tryk `a` i Expo-terminalen for at åbne applikationen på Android-emulatoren. Emulatoren skal have en kompatibel version af Expo Go installeret.

Port forwarding skal muligvis konfigureres igen efter genstart af emulatoren.

## Demobrugere

Databasen indeholder demobrugere til afprøvning af applikationen.

| Navn | E-mail |
|---|---|
| Mikkel Jensen | mikkel@example.com |
| Emma Nielsen | emma@example.com |

**Adgangskode for begge brugere:** `CampusDemo123!`

Begge brugere tilhører samme uddannelse og uddannelsesinstitution og kan derfor interagere med hinanden.

## Stop applikationen

Udfør følgende kommando fra projektets rodmappe:

```powershell
docker compose down
```

Databasens indhold bevares mellem genstarter.

## Projektstatus

Webapplikationen understøtter registrering, login, opslag, likes, kommentarer, profilredigering og beskeder i realtid.

Mobilapplikationen understøtter på nuværende tidspunkt login, vedvarende sessioner, visning af opslag, søgning, sortering og visning af brugerprofil.

Projektet er fortsat under udvikling.
