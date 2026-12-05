# Karigar — Pakistan's Smart Home Services Platform

Karigar is a mobile marketplace that connects households in Pakistan with **CNIC-verified home service workers**: electricians, plumbers, AC technicians, carpenters and painters.

Instead of fixed prices, customers post a job and nearby workers **compete through real-time bidding**. Bids are ranked by price, rating, distance and trust score, and safety features such as a **4-digit door OTP**, live tracking and an **SOS button** protect customers, especially women and elderly users.

> Final Year Project (BSCS 2023–2027), Department of Computer Science & IT, The University of Lahore.
> Supervisor: Mr. Majid Hussain

## Team

| Name | SAP ID |
| --- | --- |
| Aamat E Mustafa | 70148752 |
| Hafiza Maha Hamid | 70151456 |
| Noor ul Qamar | 70148753 |

## Current status (FYP Phase I)

The customer flow works end to end with mock data:

| Screen | What works |
| --- | --- |
| Welcome | Choose Customer or Worker |
| Register / Log in | Name and Pakistani mobile number validation |
| Verify code | 6-digit code entry with resend timer (demo: any 6 digits) |
| Home | Service categories, AI assistant banner, active request or booking |
| Post request | Category, problem description, budget, AI suggested price range |
| Live bidding | 5-minute bidding window, bids from nearby workers arrive in real time |
| AI-ranked bids | Bids scored on price, rating, distance and trust; sort by best match, price or distance |
| Booking confirmed | Accept a bid and get a 4-digit door OTP |

**Planned for Phase II:** worker app screens, Firebase phone login, Node.js/Express backend with MongoDB, live GPS tracking, chat, SOS alerts, JazzCash/Easypaisa payments, ratings and reviews, Urdu voice input, scikit-learn ranking and fraud-detection models, and the admin dashboard.

## Tech stack

- **React Native with Expo** (TypeScript, Expo Router) — customer and worker app
- **Node.js + Express**, **MongoDB** — backend (Phase II)
- **Firebase** — authentication and push notifications (Phase II)
- **Google Maps SDK** — location and live tracking (Phase II)
- **JazzCash / Easypaisa** — payments (Phase II)
- **Python + scikit-learn** — bid ranking, price suggestion, fraud detection (Phase II)

UI designs (Customer app, Worker app, Admin portal) are in Figma.

## Run it locally

You need **Node.js (LTS)** and **Git**. To run on a phone, install **Expo Go** from the App Store or Play Store.

```bash
git clone https://github.com/aamat-alt/karigar-smart-home-service-app.git
cd karigar-smart-home-service-app
npm install
npx expo start
```

- **Phone:** scan the QR code with Expo Go (Android) or the Camera app (iPhone), or enter the `exp://` address manually in Expo Go.
- **Browser:** press `w` in the terminal.

## Project structure

```
src/
  app/                 Screens (Expo Router: one file = one screen)
    index.tsx          Welcome & role
    register.tsx       Register / log in
    verify.tsx         SMS code
    home.tsx           Customer home
    new-request.tsx    Post a service request
    bidding.tsx        Live bidding
    bids.tsx           AI-ranked bids
    confirmed.tsx      Booking confirmed + door OTP
  components/k/ui.tsx  Shared UI components (Button, TopBar, Field, Chip…)
  constants/karigar.ts Colours and text styles from the Figma design
  data/mock.ts         Mock categories, workers and bids
  lib/ranking.ts       Bid ranking score
  store/app-store.tsx  App state (current request and booking)
```

## License

MIT
