# Pokédex PWA

A modern Progressive Web App (PWA) built with **React**, **Vite**, **Tailwind CSS**, and the **PokéAPI**. Explore the original 151 Pokémon with beautiful animations, dark mode, and offline support.

## 🚀 Features

- **PWA Ready**: Works offline, installable on mobile/desktop.
- **Responsive Design**: Mobile-first approach with Tailwind CSS.
- **Search & Filter**: Find Pokémon by name, ID, or type instantly.
- **Detailed View**: Animated stats bars, evolution chains, and official artwork.
- **Favorites System**: Save your favorite Pokémon (persisted locally).
- **Dark Mode**: Automatic or manual toggle.
- **Infinite Scroll**: Seamless browsing experience.

## 🛠️ Tech Stack

- **Framework**: React 18 + Vite 5
- **Styling**: Tailwind CSS + Framer Motion (Animations)
- **Data**: Axios + PokéAPI
- **State**: React Context API
- **Routing**: React Router DOM v6
- **PWA**: vite-plugin-pwa (Service Worker + Manifest)

## 📦 Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Run Development Server**
   ```bash
   npm run dev
   ```

3. **Build for Production**
   ```bash
   npm run build
   ```

4. **Preview PWA**
   ```bash
   npm run preview
   ```

## 📱 PWA Explanation

This app uses `vite-plugin-pwa` to cache resources:
- **Service Worker**: Caches the application shell (JS, CSS, HTML) and API requests to `pokeapi.co`.
- **Manifest**: Allows adding to home screen with custom icons and theme colors.
- **Offline Mode**: Favorites and previously visited pages work without internet.

## 🌐 Deployment

### Vercel (Recommended)
1. Push to GitHub.
2. Import project in Vercel.
3. Keep default settings (Framework Preset: Vite).
4. Deploy!

### Netlify
1. Drag and drop `dist` folder (after build) or connect to Git.
2. Build command: `npm run build`
3. Publish directory: `dist`

## 📄 License
MIT
