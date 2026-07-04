# NewsOrbit

AI-Powered Global News Dashboard with Gemini Summarization

## Overview

NewsOrbit is a modern news experience built with React, Vite, and an Express backend. It helps users stay informed with a clean interface, fast navigation, and smart AI summaries that turn long articles into short, structured briefs.

The experience is designed to feel premium and focused: a refined light/dark theme, category-based browsing, article previews, and a dedicated saved summaries area for keeping important updates organized.

## Why It Stands Out

- Clean, modern UI designed for quick reading and easy scanning
- Smart category filtering for rapid discovery
- Structured AI summaries that feel concise and professional
- A seamless workflow for saving and revisiting important stories

## What This Dashboard Offers

- Fast, modern news browsing with an elegant card-based UI
- Category filtering for Business, Technology, Sports, Health, Science, and Entertainment
- Search and country selection for personalized discovery
- Article detail view with reading mode and share options
- AI-generated summaries that are short, clear, and professional
- Save, copy, export, and share summary actions
- A dedicated “My Summaries” page for reviewing saved briefs

## Core Features

### 1. Elegant User Experience
- Clean, responsive layout for desktop and mobile
- Soft cream-inspired light mode and richer dark mode styling
- Polished cards, hero section, badges, and smooth interactions

### 2. Smart News Discovery
- Browse by category and country
- Quickly scan headlines and article previews
- Search for specific topics or current stories

### 3. AI Summary Engine
- Summaries are delivered in a structured format with:
  - concise bullet points
  - highlights
  - key facts
  - confidence level
- The backend is built to support structured summarization output and graceful fallback behavior

### 4. Saved Summaries Workflow
- Save an article summary for later review
- Revisit saved summaries in one place
- Copy, export, or share summaries instantly

## Preview

A polished dashboard experience with article cards, category pills, and a compact summary workspace.

> Screenshot coming soon. Add a product image to the project assets folder to showcase the interface.

## Tech Stack

### Frontend
- React 18
- Vite
- React Router
- CSS-based UI system with theme-aware styling

### Backend
- Node.js
- Express
- MongoDB integration
- Gemini-based summarization endpoint

## Project Structure

```text
frontend/
  src/
    components/
    hooks/
    pages/
    services/
    styles.css
backend/
  src/
    index.js
```

## Getting Started

### Prerequisites
- Node.js 18+
- npm

### 1. Frontend Setup

1. Open the frontend folder:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
```

3. Create a frontend environment file:

```env
VITE_BACKEND_URL=http://localhost:5000
```

4. Start the frontend:

```bash
npm run dev
```

The app will be available at:

```text
http://localhost:4173
```

### 2. Backend Setup

1. Open the backend folder:

```bash
cd backend
```

2. Install dependencies:

```bash
npm install
```

3. Create a backend environment file:

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_API_URL=https://gemini.googleapis.com/v1/models/gemini-pro:predict
MONGODB_URI=your_mongodb_connection_string
MONGODB_DB=news-dashboard
```

4. Start the backend:

```bash
npm start
```

The API will run at:

```text
http://localhost:5000
```

## Available Scripts

### Frontend
```bash
npm run dev
npm run build
```

### Backend
```bash
npm start
```

## API Overview

### Health Check
```http
GET /api/health
```

### Summarization
```http
POST /api/summarize
```

This endpoint accepts a prompt or article text and returns a structured summary response.

## How to Use the Dashboard

1. Open the homepage and browse top news stories
2. Choose a category or search for a topic
3. Click an article to view details
4. Generate a summary with the summarization action
5. Save important summaries to revisit them later from the My Summaries page

## Notes

- The frontend and backend work together to provide a smooth summary experience
- If the live Gemini endpoint is unavailable, the app can fall back to a polished local summary so the experience remains functional
- MongoDB support is available for persistence when configured properly

## Future Enhancements

- User authentication and personalization
- Bookmarking and topic alerts
- Multi-language summaries
- Better analytics and reading insights
- Cloud deployment and production-ready optimization
