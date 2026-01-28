/**
 * PLEXFLIX - Configuration & Constants
 */

// TMDB API Configuration
export const TMDB_CONFIG = {
  // API key will be set by user
  API_KEY: '1933ad3025845c6ca612b5e7f2a28f07',
  BASE_URL: 'https://api.themoviedb.org/3',
  IMAGE_BASE_URL: 'https://image.tmdb.org/t/p',

  // Image sizes
  IMAGE_SIZES: {
    backdrop: {
      small: 'w780',
      medium: 'w1280',
      large: 'original'
    },
    poster: {
      small: 'w342',
      medium: 'w500',
      large: 'w780'
    },
    profile: {
      small: 'w185',
      medium: 'h632'
    },
    logo: {
      small: 'w92',
      medium: 'w185',
      large: 'w500'
    }
  }
};

// API Endpoints
export const API_ENDPOINTS = {
  // Trending
  TRENDING_ALL_DAY: '/trending/all/day',
  TRENDING_ALL_WEEK: '/trending/all/week',
  TRENDING_MOVIES_DAY: '/trending/movie/day',
  TRENDING_MOVIES_WEEK: '/trending/movie/week',
  TRENDING_TV_DAY: '/trending/tv/day',
  TRENDING_TV_WEEK: '/trending/tv/week',

  // Movies
  MOVIE_POPULAR: '/movie/popular',
  MOVIE_TOP_RATED: '/movie/top_rated',
  MOVIE_NOW_PLAYING: '/movie/now_playing',
  MOVIE_UPCOMING: '/movie/upcoming',
  MOVIE_DETAILS: '/movie', // + /{movie_id}
  MOVIE_VIDEOS: '/movie', // + /{movie_id}/videos
  MOVIE_CREDITS: '/movie', // + /{movie_id}/credits
  MOVIE_SIMILAR: '/movie', // + /{movie_id}/similar
  MOVIE_RECOMMENDATIONS: '/movie', // + /{movie_id}/recommendations

  // TV Shows
  TV_POPULAR: '/tv/popular',
  TV_TOP_RATED: '/tv/top_rated',
  TV_ON_AIR: '/tv/on_the_air',
  TV_AIRING_TODAY: '/tv/airing_today',
  TV_DETAILS: '/tv', // + /{tv_id}
  TV_VIDEOS: '/tv', // + /{tv_id}/videos
  TV_CREDITS: '/tv', // + /{tv_id}/credits
  TV_SIMILAR: '/tv', // + /{tv_id}/similar
  TV_RECOMMENDATIONS: '/tv', // + /{tv_id}/recommendations
  TV_SEASON_DETAILS: '/tv', // + /{tv_id}/season/{season_number}

  // Search
  SEARCH_MULTI: '/search/multi',
  SEARCH_MOVIE: '/search/movie',
  SEARCH_TV: '/search/tv',
  SEARCH_PERSON: '/search/person',

  // Discover
  DISCOVER_MOVIE: '/discover/movie',
  DISCOVER_TV: '/discover/tv',

  // Genres
  GENRE_MOVIE_LIST: '/genre/movie/list',
  GENRE_TV_LIST: '/genre/tv/list'
};

// Genre mappings (will be populated from API, but here's a fallback)
export const GENRES = {
  movies: [
    { id: 28, name: 'Action' },
    { id: 12, name: 'Adventure' },
    { id: 16, name: 'Animation' },
    { id: 35, name: 'Comedy' },
    { id: 80, name: 'Crime' },
    { id: 99, name: 'Documentary' },
    { id: 18, name: 'Drama' },
    { id: 10751, name: 'Family' },
    { id: 14, name: 'Fantasy' },
    { id: 36, name: 'History' },
    { id: 27, name: 'Horror' },
    { id: 10402, name: 'Music' },
    { id: 9648, name: 'Mystery' },
    { id: 10749, name: 'Romance' },
    { id: 878, name: 'Science Fiction' },
    { id: 10770, name: 'TV Movie' },
    { id: 53, name: 'Thriller' },
    { id: 10752, name: 'War' },
    { id: 37, name: 'Western' }
  ],
  tv: [
    { id: 10759, name: 'Action & Adventure' },
    { id: 16, name: 'Animation' },
    { id: 35, name: 'Comedy' },
    { id: 80, name: 'Crime' },
    { id: 99, name: 'Documentary' },
    { id: 18, name: 'Drama' },
    { id: 10751, name: 'Family' },
    { id: 10762, name: 'Kids' },
    { id: 9648, name: 'Mystery' },
    { id: 10763, name: 'News' },
    { id: 10764, name: 'Reality' },
    { id: 10765, name: 'Sci-Fi & Fantasy' },
    { id: 10766, name: 'Soap' },
    { id: 10767, name: 'Talk' },
    { id: 10768, name: 'War & Politics' },
    { id: 37, name: 'Western' }
  ]
};

// App Configuration
export const APP_CONFIG = {
  APP_NAME: 'PLEXFLIX',
  APP_TAGLINE: 'Unlimited movies, TV shows, and more',

  // Pagination
  ITEMS_PER_PAGE: 20,
  ITEMS_PER_ROW_DESKTOP: 6,
  ITEMS_PER_ROW_TABLET: 4,
  ITEMS_PER_ROW_MOBILE: 2,

  // Hero Slider
  HERO_SLIDE_DURATION: 5000, // 5 seconds
  HERO_SLIDE_COUNT: 5,

  // Animation Delays
  CARD_HOVER_DELAY: 1000, // 1 second before preview plays
  SEARCH_DEBOUNCE_DELAY: 300, // 300ms

  // Storage Keys
  STORAGE_KEYS: {
    AUTH_TOKEN: 'plexflix_auth_token',
    USER_DATA: 'plexflix_user_data',
    MY_LIST: 'plexflix_my_list',
    CONTINUE_WATCHING: 'plexflix_continue_watching',
    PREFERENCES: 'plexflix_preferences',
    API_KEY: 'plexflix_tmdb_api_key'
  },

  // Routes
  ROUTES: {
    LANDING: '/landing.html',
    LOGIN: '/login.html',
    SIGNUP: '/signup.html',
    HOME: '/home.html',
    MOVIES: '/movies.html',
    TV_SHOWS: '/tvshows.html',
    GENRES: '/genres.html',
    SEARCH: '/search.html',
    MY_LIST: '/mylist.html',
    PROFILE: '/profile.html',
    DETAIL: '/detail.html',
    RANDOM: '/random.html'
  }
};

// Content Row Configurations for Home Page
export const HOME_ROWS = [
  {
    id: 'continue-watching',
    title: 'Continue Watching',
    type: 'custom',
    source: 'localStorage' // Will be loaded from localStorage
  },
  {
    id: 'trending-now',
    title: 'Trending Now',
    type: 'trending',
    endpoint: API_ENDPOINTS.TRENDING_ALL_WEEK
  },
  {
    id: 'top-rated-movies',
    title: 'Top Rated Movies',
    type: 'movie',
    endpoint: API_ENDPOINTS.MOVIE_TOP_RATED
  },
  {
    id: 'popular-tv',
    title: 'Popular TV Shows',
    type: 'tv',
    endpoint: API_ENDPOINTS.TV_POPULAR
  },
  {
    id: 'action-movies',
    title: 'Action Movies',
    type: 'discover',
    mediaType: 'movie',
    params: { with_genres: 28 } // Action genre
  },
  {
    id: 'comedy-movies',
    title: 'Comedy Movies',
    type: 'discover',
    mediaType: 'movie',
    params: { with_genres: 35 } // Comedy genre
  },
  {
    id: 'documentaries',
    title: 'Documentaries',
    type: 'discover',
    mediaType: 'movie',
    params: { with_genres: 99 } // Documentary genre
  },
  {
    id: 'sci-fi',
    title: 'Sci-Fi & Fantasy',
    type: 'discover',
    mediaType: 'tv',
    params: { with_genres: 10765 } // Sci-Fi & Fantasy genre
  }
];

// Filter Options for Browse Pages
export const FILTER_OPTIONS = {
  sortBy: [
    { value: 'popularity.desc', label: 'Popularity Descending' },
    { value: 'popularity.asc', label: 'Popularity Ascending' },
    { value: 'vote_average.desc', label: 'Rating Descending' },
    { value: 'vote_average.asc', label: 'Rating Ascending' },
    { value: 'release_date.desc', label: 'Release Date Descending' },
    { value: 'release_date.asc', label: 'Release Date Ascending' },
    { value: 'title.asc', label: 'Title (A-Z)' },
    { value: 'title.desc', label: 'Title (Z-A)' }
  ],
  years: generateYearRange(1900, new Date().getFullYear() + 2),
  ratings: [
    { min: 0, max: 10, label: 'All' },
    { min: 7, max: 10, label: '7+' },
    { min: 8, max: 10, label: '8+' },
    { min: 9, max: 10, label: '9+' }
  ],
  languages: [
    { code: 'en', label: 'English' },
    { code: 'es', label: 'Spanish' },
    { code: 'fr', label: 'French' },
    { code: 'de', label: 'German' },
    { code: 'ja', label: 'Japanese' },
    { code: 'ko', label: 'Korean' },
    { code: 'hi', label: 'Hindi' },
    { code: 'zh', label: 'Chinese' }
  ]
};

// Helper function to generate year range
function generateYearRange(start, end) {
  const years = [];
  for (let year = end; year >= start; year--) {
    years.push({ value: year, label: year.toString() });
  }
  return years;
}

// Media Type Constants
export const MEDIA_TYPES = {
  MOVIE: 'movie',
  TV: 'tv',
  PERSON: 'person',
  ALL: 'all'
};

// Video Types (for trailers)
export const VIDEO_TYPES = {
  TRAILER: 'Trailer',
  TEASER: 'Teaser',
  CLIP: 'Clip',
  FEATURETTE: 'Featurette',
  BEHIND_SCENES: 'Behind the Scenes'
};

// Export helper to check if API key is configured
export function isApiKeyConfigured() {
  const storedKey = localStorage.getItem(APP_CONFIG.STORAGE_KEYS.API_KEY);
  return storedKey && storedKey !== 'YOUR_TMDB_API_KEY_HERE';
}

// Export helper to get API key
export function getApiKey() {
  return localStorage.getItem(APP_CONFIG.STORAGE_KEYS.API_KEY) || TMDB_CONFIG.API_KEY;
}

// Export helper to set API key
export function setApiKey(apiKey) {
  localStorage.setItem(APP_CONFIG.STORAGE_KEYS.API_KEY, apiKey);
}
