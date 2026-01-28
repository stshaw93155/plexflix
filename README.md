# PLEXFLIX - Premium Entertainment Streaming Platform

A Netflix-level streaming platform built with vanilla HTML, CSS, and JavaScript, integrated with The Movie Database (TMDB) API for real movie and TV show data.

## 🚀 Features

### ✨ User Experience
- **Landing Page** with auto-playing hero video and feature highlights
- **Hero Slider** with auto-rotating trending content
- **Netflix-Style Content Rows** with horizontal scrolling and arrow navigation
- **Hover Previews** on content cards with action buttons
- **My List** functionality for saving favorites
- **Search** with live suggestions
- **Authentication** system (mock, client-side for demo)
- **Responsive Design** - mobile-first approach
- **Smooth Animations** throughout the platform

### 🎨 Design
- Premium dark theme inspired by HyperStream and TRVNS
- Glassmorphism effects and backdrop blur
- Micro-animations for enhanced UX
- Custom scrollbars
- Skeleton loaders for better perceived performance

### 🔧 Technical Stack
- **Frontend**: HTML5, CSS3 (with CSS Custom Properties), Vanilla JavaScript (ES6+ modules)
- **API**: TMDB (The Movie Database) API
- **Icons**: Phosphor Icons
- **Fonts**: Inter & Outfit from Google Fonts

## 📋 Setup Instructions

### 1. TMDB API Key (Already Configured)
Your TMDB API key has been configured in `scripts/config.js`. The platform is ready to use!

### 2. Run the Application

#### Option A: Using Live Server (Recommended)
1. Install the Live Server extension in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"

#### Option B: Using Python
```bash
# Python 3
python -m http.server 8000

# Then open http://localhost:8000 in your browser
```

#### Option C: Using Node.js
```bash
# Install http-server globally
npm install -g http-server

# Run server
http-server -p 8000

# Then open http://localhost:8000 in your browser
```

### 3. Navigate the Platform

1. **Landing Page** (index.html) - Opens automatically if not logged in
   - View features and preview content
   - Click "Get Started" to sign up

2. **Sign Up** (signup.html)
   - Create an account (stored in localStorage)
   - Password strength indicator included

3. **Login** (login.html)
   - Sign in with your credentials
   - "Remember me" functionality

4. **Home** (home.html) - Authenticated user dashboard
   - Auto-playing hero slider with trending content
   - Multiple content rows by category
   - Click any content to view details (coming soon)
   - Add content to "My List"

## 📂 Project Structure

```
PLEXFLIX/
├── index.html              # Entry point with redirect logic
├── landing.html            # Pre-login landing page
├── login.html              # Login page
├── signup.html             # Signup page
├── home.html               # Post-login home page
├── styles/
│   ├── variables.css       # Design system (colors, spacing, etc.)
│   ├── global.css          # Global styles and utilities
│   ├── animations.css      # Animation keyframes
│   ├── components.css      # Reusable components
│   ├── navbar.css          # Navigation bar
│   ├── auth.css            # Authentication pages
│   ├── landing.css         # Landing page styles
│   └── home.css            # Home page styles
├── scripts/
│   ├── config.js           # Configuration and constants
│   ├── api.js              # TMDB API integration
│   ├── storage.js          # LocalStorage management
│   ├── utils.js            # Utility functions
│   ├── navbar.js           # Navigation logic
│   ├── auth.js             # Authentication logic
│   ├── landing.js          # Landing page logic
│   ├── home.js             # Home page logic
│   └── components/
│       ├── ContentCard.js  # Content card component
│       ├── ContentRow.js   # Content row component
│       └── HeroSlider.js   # Hero slider component
└── README.md               # This file
```

## 🎯 Current Features Implemented

### ✅ Completed
- [x] Design system with CSS custom properties
- [x] TMDB API integration
- [x] Landing page with features and preview content
- [x] Authentication flow (login/signup)
- [x] Global navigation with search
- [x] Home page with hero slider
- [x] Netflix-style content rows
- [x] Content cards with hover effects
- [x] My List functionality
- [x] Responsive design (mobile/tablet/desktop)
- [x] Smooth animations and transitions

### 🚧 Coming Soon
- [ ] Content detail pages with trailers
- [ ] Movies browse page with filters
- [ ] TV Shows browse page with episodes
- [ ] Search functionality
- [ ] Genres pages
- [ ] Profile and settings page
- [ ] Video player integration

## 🎨 Design Inspiration

- **HyperStream** - Premium dark theme and card layouts
- **TRVNS** - Smooth transitions and modern aesthetics
- **Netflix** - Content organization and user experience patterns

## 🔑 Authentication

**Note**: This is a demo implementation using localStorage. For production:
- Integrate a real backend authentication service (Firebase, Auth0, Supabase)
- Implement secure password hashing
- Add email verification
- Enable password reset functionality

## 📱 Responsive Breakpoints

- **Mobile**: < 640px
- **Tablet**: 640px - 1023px
- **Desktop**: 1024px - 1279px
- **Large Desktop**: 1280px+

## 🎬 TMDB API Information

Using TMDB API v3 for:
- Trending content
- Popular movies and TV shows
- Top rated content
- Genre-based discovery
- Search functionality
- Movie/TV details, cast, and videos

## 🚀 Performance Optimizations

- Lazy loading images
- Skeleton loaders for better UX
- Debounced search input
- Throttled scroll events
- CSS animations with GPU acceleration
- Minimal JavaScript bundle size (no frameworks)

## 🎨 Color Palette

- **Primary**: #e50914 (Netflix Red)
- **Accent**: #00d4ff (Cyan)
- **Background**: #0a0a0a (Deep Black)
- **Surface**: #141414 (Dark Gray)

## 📄 License

This is a demo project for educational purposes. TMDB API is used under their terms of service.

## 🙏 Credits

- **TMDB** for the comprehensive movie database API
- **Phosphor Icons** for beautiful icon set
- **Google Fonts** for Inter and Outfit typefaces

---

**Built with ❤️ for premium streaming experience**
