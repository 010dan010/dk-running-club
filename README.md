# DK Running Club (`dkrun.club`)

Web application for **Dudley Kingswinford Running Club** (est. 1984, Heathbrook, Swindon Road, Wall Heath DY6 0AW), built for **100% free hosting** on **Azure Static Web Apps**, **Azure Functions (Node.js v4)**, **Azure Table Storage**, and **Cloudflare** (`dkrun.club`).

## Features

### Public Multi-Page Website
- **Home (`/`)**: Club welcome, "blue hoops" heritage (founded 1984 by Dr Dick Blackburn), category navigation cards, and upcoming events preview.
- **Events Calendar (`/events`)**: Full public directory of club runs, track sessions, social runs, and races with search and category filtering.
- **Training & Beginners (`/training`)**: Tuesday & Thursday 6pm/7pm club runs, full 6A–6D & 7A–7D pace group table, Sunday long runs, summer track sessions at The Dell Stadium, April Beginners course, and Cross Country / Sutton Park Road Relays.
- **Our Races & Grand Prix (`/races`)**: DK 10K, Gavin Tipper 5K (Action Heart), New Year's Day Handicap, DK Grand Prix points competition, and London Marathon Club Ballot.
- **Club, Socials & Committee (`/club`)**: Monthly whole-club cob nights, social calendar, clubhouse facilities & member discounts, volunteering, committee directory, and contact details.

### Authenticated Member & Admin Portal (Microsoft Account)
- **Microsoft Account Sign-In (`/signin`)**: Supports any personal (`outlook.com`, `hotmail.com`, `live.com`) or work/school Microsoft account via Microsoft Entra ID (`common` endpoint).
- **Access Request Onboarding**: Unonboarded runners can request access directly from the sign-in screen (or right after signing in with Microsoft). Admins review and admit/decline requests in one click.
- **Runner Dashboard (`/dashboard`)**: Admitted runners can sign up for or withdraw from club events with live capacity tracking.
- **Runner Profile (`/profile`)**: First Name, Last Name, UKA Membership Number, Phone Number, and read-only Microsoft account Email.
- **Admin Portal (`/admin`)**: Admit/decline access requests, add/edit/delete events, view event sign-up rosters & export CSV, and manage member roles.

---

## Run Locally (Zero Azure Setup Required)

```bash
# 1. Install all dependencies (root, frontend, and api)
npm install
npm run install:all

# 2. Start both the local API (port 7071) and React frontend (port 5173)
npm run dev
```

Open **http://localhost:5173**.

In local development:
- A **Local Dev Mode** toolbar appears at the top so you can switch between **Public Visitor**, **Admin (Jan)**, **Runner (Alex)**, **Pending (Sam)**, and **New MS User**.
- Data is persisted to `api/.local-data.json` (git-ignored) and pre-seeded with DK Running Club events and sample members.
- The dev toolbar and local auth header are **automatically disabled in Azure production**.

---

## Deploy Free on Azure Static Web Apps

### 1. Create an Azure Static Web App (Free Tier)
1. In the [Azure Portal](https://portal.azure.com), create a **Static Web App**.
2. Choose **Plan type: Free**.
3. Under **Deployment details**, select **GitHub** and connect this repository (`main` branch):
   - **App location**: `/frontend`
   - **Api location**: `/api`
   - **Output location**: `dist`
4. Azure automatically adds `AZURE_STATIC_WEB_APPS_API_TOKEN` to your GitHub repo secrets and deploys on every push to `main`.

### 2. Create an Azure Storage Account (Table Storage)
1. Create a **Storage account** (Standard, LRS) in the Azure Portal.
2. Under **Security + networking → Access keys**, copy the **Connection string**.
3. Tables (`Runners`, `Events`, `Registrations`) are created automatically on first request.

### 3. Register a Free Microsoft Account App (Entra ID)
1. In the Azure Portal, open **Microsoft Entra ID → App registrations → New registration**.
2. Name: `DK Running Club`.
3. **Supported account types**: select **"Accounts in any organizational directory (Any Microsoft Entra ID tenant - Multitenant) and personal Microsoft accounts"**.
4. **Redirect URI**: select **Web** and add:
   ```
   https://dkrun.club/.auth/login/aad/callback
   ```
   *(You can also add your temporary `https://<app-name>.azurestaticapps.net/.auth/login/aad/callback` URI for testing before DNS cutover.)*
5. Copy the **Application (client) ID**, then go to **Certificates & secrets → New client secret** and copy the secret **Value**.

### 4. Configure Environment Variables in Azure Static Web Apps
In your Static Web App → **Settings → Environment variables**, add:

| Name | Value |
| --- | --- |
| `AZURE_CLIENT_ID` | Application (client) ID from step 3 |
| `AZURE_CLIENT_SECRET` | Client secret value from step 3 |
| `AZURE_STORAGE_CONNECTION_STRING` | Storage account connection string from step 2 |
| `ADMIN_EMAILS` | Your Microsoft account email (comma-separated for multiple bootstrap admins) |

---

## Custom Domain (`dkrun.club`) via 123-reg + Cloudflare (Remove `www.` + Analytics)

### 1. Move DNS from 123-reg.co.uk to Cloudflare (Free Plan)
1. Sign in to [Cloudflare](https://dash.cloudflare.com) and click **Add a domain** → enter `dkrun.club` → select the **Free** plan.
2. Cloudflare will give you two nameservers (e.g. `ada.ns.cloudflare.com` and `bob.ns.cloudflare.com`).
3. Log in to **123-reg.co.uk** → **Manage Domains** → `dkrun.club` → **Change Nameservers** → replace with your two Cloudflare nameservers and save.

### 2. Connect `dkrun.club` (Apex Domain) to Azure Static Web Apps
1. In Azure Portal → your Static Web App → **Settings → Custom domains** → **+ Add** → **Custom domain on other DNS**.
2. Enter `dkrun.club` (without `www.`).
3. Azure will give you a **TXT record** for validation. Add that TXT record in Cloudflare DNS (`Type: TXT`, `Name: @`, `Content: <azure-token>`).
4. In Cloudflare DNS, add the apex **CNAME** record (Cloudflare automatically flattens apex CNAMEs for free):
   - `Type`: `CNAME`
   - `Name`: `@`
   - `Target`: `<your-app>.azurestaticapps.net`
   - `Proxy status`: Start with **DNS only (grey cloud)** until Azure validates and issues the free SSL certificate, then switch to **Proxied (orange cloud)** with Cloudflare **SSL/TLS mode = Full (strict)**.

### 3. Remove `www.` (`www.dkrun.club` → `https://dkrun.club`)
1. In Cloudflare DNS, add a placeholder proxied record for `www`:
   - `Type`: `AAAA` (or `CNAME`)
   - `Name`: `www`
   - `Content`: `100::` (dummy IPv6 address — Cloudflare intercepts it before origin)
   - `Proxy status`: **Proxied (orange cloud)**
2. In Cloudflare → **Rules → Redirect Rules → Create rule**:
   - **Rule name**: `Remove www`
   - **When incoming requests match**: `Hostname equals www.dkrun.club`
   - **Type**: `Dynamic`
   - **Expression**: `concat("https://dkrun.club", http.request.uri.path)`
   - **Status code**: `301` (Permanent Redirect)
   - **Preserve query string**: Checked (`On`)
3. Save and deploy. Every visit to `http://www.dkrun.club/...` or `https://www.dkrun.club/...` now permanently redirects to `https://dkrun.club/...`.

### 4. Enable Cloudflare Web Analytics (Free & Privacy-First)
You have two zero-cost options:
- **Option A — Automatic (Recommended when proxied via orange cloud)**:
  In Cloudflare Dashboard → **Analytics & Logs → Web Analytics** → click **Enable Web Analytics** for `dkrun.club`. Cloudflare automatically injects the lightweight privacy-first beacon (no cookies, no banner required).
- **Option B — Manual Beacon Token (Works even if DNS-only)**:
  In Cloudflare Web Analytics, create a site for `dkrun.club`, copy the `token`, and add `VITE_CLOUDFLARE_ANALYTICS_TOKEN=<your-token>` as a GitHub Actions repository variable / build env var — `frontend/src/main.tsx` will automatically load `static.cloudflareinsights.com/beacon.min.js`.
