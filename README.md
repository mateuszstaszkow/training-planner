# Trening Planner

Mobilna (mobile-first), responsywna aplikacja React do zarządzania treningami,
harmonogramem, celami, parametrami ciała oraz dietą. Aplikacja jest automatycznie
deployowana na **GitHub Pages** przez **GitHub Actions**.

> **Tryb bez logowania:** aplikacja jest otwarta dla każdego — nie wymaga konta.
> Dane są zapisywane lokalnie w przeglądarce (`localStorage`), więc działają na
> jednym urządzeniu i nie są współdzielone. Sekcja o Firebase poniżej opisuje, jak
> w przyszłości włączyć logowanie i wspólną bazę danych w chmurze.

## Funkcje

- 🏋️ **Treningi** – zapisuj ćwiczenia, serie, powtórzenia, ciężar i ocenę
  trudności (1–5). Jednym kliknięciem wysyłasz raport trenerce (e-mail).
- 🗓️ **Harmonogram** – planuj treningi na każdy dzień tygodnia, oznaczaj jako
  wykonane / pominięte.
- 🎯 **Cele długoterminowe** – wyznaczaj cele z wartością startową i docelową,
  śledź postęp na pasku.
- ❤️ **Parametry ciała** – wzrost, waga, tkanka tłuszczowa i mięśniowa, woda,
  talia + wykres postępu.
- 🍎 **Odżywianie** – posiłki na każdy dzień, zliczanie kcal, białka,
  węglowodanów i tłuszczów względem celów dziennych.
- 💊 **Suplementacja** – witaminy, elektrolity itp. z podziałem na pory dnia i
  odhaczaniem przyjęcia.

## Stack

- React 18 + TypeScript + Vite
- Tailwind CSS (mobile-first)
- React Router (HashRouter — działa na GitHub Pages bez dodatkowej konfiguracji)
- Firebase Auth + Cloud Firestore
- Recharts (wykresy)

## Uruchomienie lokalne

```bash
npm install
cp .env.example .env   # uzupełnij danymi z Firebase
npm run dev
```

## Konfiguracja Firebase

1. Wejdź na [console.firebase.google.com](https://console.firebase.google.com) i
   utwórz nowy projekt.
2. **Authentication → Sign-in method →** włącz **Email/Password**.
3. **Firestore Database →** utwórz bazę (tryb produkcyjny).
4. Wklej reguły z pliku [`firestore.rules`](./firestore.rules) w zakładce
   **Firestore → Rules** i opublikuj.
5. **Project settings → General → Your apps →** dodaj aplikację Web i skopiuj
   wartości konfiguracyjne do pliku `.env` (zobacz `.env.example`).

Struktura danych w Firestore:

```
users/{uid}/meta/profile        # profil + cele dzienne
users/{uid}/workouts/{id}       # zapisane treningi
users/{uid}/schedule/{id}       # zaplanowane treningi
users/{uid}/goals/{id}          # cele długoterminowe
users/{uid}/bodyMetrics/{id}    # pomiary ciała
users/{uid}/meals/{id}          # posiłki
users/{uid}/supplements/{id}    # suplementacja
```

## Deploy na GitHub Pages (GitHub Actions)

1. Wypchnij kod na GitHub (branch `main`).
2. W repozytorium: **Settings → Pages → Build and deployment → Source: GitHub
   Actions**.
3. W **Settings → Secrets and variables → Actions** dodaj sekrety (te same co w
   `.env`):
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
4. Każdy push na `main` uruchomi workflow [`deploy.yml`](.github/workflows/deploy.yml),
   który zbuduje aplikację (z poprawnym `base path = /<nazwa-repo>/`) i wdroży ją
   na GitHub Pages.
5. Po wdrożeniu w **Firebase → Authentication → Settings → Authorized domains**
   dodaj domenę `*.github.io`.

> Aplikacja używa `HashRouter`, więc odświeżanie podstron na GitHub Pages działa
> bez konfiguracji przekierowań 404.
