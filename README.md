# Movie Explorer — Learn React With This Project

Welcome. This document is written **for absolute beginners** who want to learn React by reading real code. Think of it as a **text-based tutorial**: we move slowly, define terms, and connect each idea to the files in this repository.

You do not need to memorize everything on the first read. The goal is to understand **how data flows** from the server → React state → the screen, and **how the user moves** between pages.

---

## Part 0 — What You Are Looking At

**React** is a JavaScript library for building user interfaces. You describe the UI with **components** (functions that return **JSX**, which looks like HTML but lives inside JavaScript). When **state** (data that can change) updates, React re-renders the relevant parts of the page.

This app does three main things:

1. **Search movies** using the [OMDb API](https://www.omdbapi.com/).
2. **Show a grid** of results on the home page.
3. **Open a detail page** for one movie, using its IMDb ID in the URL.

**Teaching tip:** Keep two questions in mind while you read any React file:

- *What data does this component need?* (often **props** or **hooks**)
- *What should appear on screen when that data changes?* (**return** / JSX)

---

## Part 1 — Before You Run the Code

### What you should know first

- **HTML basics** (tags, attributes, forms).
- **JavaScript basics**: variables (`const`, `let`), functions, objects, arrays, `if`, `async` / `await` at a surface level is enough to start.

### Install and run

```bash
git clone https://github.com/farmanali007/Movie-Explorer.git
cd Movie-Explorer
npm install
```

### API key (important)

The OMDb API needs a free key.

1. Copy `.env.example` to `.env` in the project root.
2. Set `VITE_OMDB_API_KEY=your_key_here` inside `.env`.
3. Run `npm run dev` and open the URL Vite prints (often `http://localhost:5173`).

**Why `.env`?** Vite only exposes variables that start with `VITE_` to the browser. Never commit your real `.env` file; this project lists `.env` in `.gitignore`.

**Beginner mistake:** Putting the key only in `.env.example`. That file is a **template** for humans. The running app reads **`.env`**.

---

## Part 2 — Where the App Starts: `main.jsx`

Open `src/main.jsx`. This file is the **entry point**: it connects React to the empty `<div id="root">` in `index.html`.

```jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

**Line by line (conceptually):**

- **`import`** pulls in other modules (React, styles, your root component).
- **`createRoot(...).render(...)`** tells React: “Mount my app inside this DOM node.”
- **`<App />`** is JSX. It means “render the `App` component here.”
- **`StrictMode`** is a development helper from React. It does not change how your app looks in production; it helps catch certain bugs early.

**Takeaway:** Everything visible in the browser eventually comes from **`App`** (and whatever `App` renders).

---

## Part 3 — Routing: One Page vs Many “Screens”

In a multi-page website, each URL loads a new HTML file. In a **single-page app (SPA)** like this one, you still want **different URLs** (bookmarkable, shareable). **React Router** maps URLs to **components**.

Open `src/App.jsx`:

```jsx
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import NavBar from './components/NavBar'
import Home from './pages/Home'
import MovieDetail from './pages/MovieDetail'
import './App.css'

function App() {
  return (
    <Router>
      <div className="app">
        <NavBar />
        <main className="app-main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/movie/:id" element={<MovieDetail />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App
```

**Ideas to internalize:**

| Piece | Plain English |
|--------|----------------|
| `BrowserRouter` (aliased as `Router`) | Provides routing context to all children. |
| `NavBar` | Always visible; not inside `Routes`, so it does not swap when the route changes. |
| `Routes` / `Route` | “If the URL matches `path`, render `element`.” |
| `path="/movie/:id"` | `:id` is a **dynamic segment**. Example: `/movie/tt0848228` → `id` is `tt0848228`. |

**Teaching analogy:** `Routes` is a **switchboard**. The URL is the dial position; React Router connects it to **either** `Home` **or** `MovieDetail` inside `<main>`.

---

## Part 4 — Small, Reusable UI: `NavBar.jsx`

Open `src/components/NavBar.jsx`. This component has **no hooks** and **no props**. It only returns static JSX, except it uses **`Link`** instead of `<a href>`.

```jsx
import { Link } from 'react-router-dom'

function NavBar() {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          Movie Explorer
        </Link>
        <nav className="navbar-nav">
          <Link to="/" className="navbar-link">
            Home
          </Link>
        </nav>
      </div>
    </header>
  )
}

export default NavBar
```

**Why `Link`?** It navigates **without** a full page reload, so React state and scripts stay alive. Always use `Link` for **internal** routes in a SPA.

**JSX detail:** In HTML you write `class="..."`. In JSX you write **`className`** — `class` is a reserved word in JavaScript.

---

## Part 5 — State With `useState`: The Home Page

Open `src/pages/Home.jsx`. This is the **richest** teaching file: fetching data, loading UI, search, and child components.

### 5.1 What is state?

**State** is data that belongs to a component and **can change over time**. When state changes, React **re-renders** that component so the UI matches the new data.

```jsx
const [movies, setMovies] = useState([])
const [loading, setLoading] = useState(true)
const [noResults, setNoResults] = useState(false)
const [configError, setConfigError] = useState(false)
```

**Pattern:** `useState(initialValue)` returns an array with two items:

1. The **current value** (e.g. `movies`)
2. A **setter function** (e.g. `setMovies`) — *always* use the setter to update state; do not mutate the old array in place for React to notice reliably.

**Beginner mistake:** Calling `movies.push(newMovie)`. Prefer `setMovies([...movies, newMovie])` or replace the whole array as this project does.

### 5.2 `useRef` for the search box

```jsx
const searchRef = useRef(null)
```

A **ref** holds a mutable value that does **not** trigger a re-render when it changes. Here we attach the ref to the `<input>` so we can read `searchRef.current.value` on form submit **without** storing every keystroke in state.

**Why teach this?** Controlled inputs (`value` + `onChange`) are common too, but they re-render on every keypress. Refs are a good lesson in **choosing the right tool**: state for UI that must update live; refs for “read this DOM node when I need it.”

```jsx
<input ref={searchRef} type="search" /* ... */ />
```

### 5.3 `useEffect` for the first load

```jsx
useEffect(() => {
  let ignore = false

  async function loadDefault() {
    setLoading(true)
    // ... fetch 'Avengers' ...
    if (ignore) return
    // ... setMovies, setLoading, etc. ...
  }

  loadDefault()
  return () => {
    ignore = true
  }
}, [])
```

**What `useEffect` does:** Runs **after** the component mounts (and can run again when dependencies change). The empty dependency array `[]` means “run this setup once when `Home` first appears.”

**Why `ignore`?** If the user navigates away quickly, the fetch might still finish. We set `ignore = true` in the **cleanup** function so we do not call `setState` on an unmounted component. This is a small **async safety** pattern worth copying in your own apps.

### 5.4 Fetching with `async` / `await`

Inside `fetchMoviesByTitle`:

```js
const url = `${OMDB_BASE}?s=${encodeURIComponent(title.trim())}&apikey=${apiKey}`
const response = await fetch(url)
const data = await response.json()
```

**Story:** Build a URL → `fetch` returns a **Response** → `.json()` parses the body into a JavaScript object. The OMDb “search” endpoint returns a `Search` array when `Response === 'True'`.

**Teaching tip:** `async` functions always return a **Promise**. `await` pauses **inside that function** until the Promise settles; it does not freeze the whole browser.

### 5.5 Search submit handler

```jsx
async function handleSearch(event) {
  event.preventDefault()
  const query = searchRef.current?.value?.trim() ?? ''
  if (!query) return
  // set loading, fetch, update movies / noResults
}
```

**`event.preventDefault()`** stops the browser from reloading the page on form submit — essential in SPAs.

### 5.6 Conditional rendering

```jsx
{configError && <p className="message message-error">...</p>}
{loading && <div className="loading-block">...</div>}
{!loading && noResults && !configError && (
  <p className="message message-muted">No Movie Found</p>
)}
{!loading && !configError && <MovieList movies={movies} />}
```

**Pattern:** `condition && <JSX />` means “render this only if `condition` is true.”

**Teaching analogy:** This is like stacked **if** statements for your UI: errors first, then loading, then empty state, then the list.

---

## Part 6 — Props and Lists: `MovieList.jsx` & `MovieCard.jsx`

### `MovieList` — parent passes data down

Open `src/components/MovieList.jsx`:

```jsx
function MovieList({ movies }) {
  if (!movies?.length) {
    return null
  }

  return (
    <ul className="movie-grid">
      {movies.map((movie) => (
        <MovieCard key={movie.imdbID} movie={movie} />
      ))}
    </ul>
  )
}
```

**Props** (`{ movies }`) are **inputs** from a parent. `Home` renders `<MovieList movies={movies} />`, so `MovieList` receives that array.

**`movies.map(...)`** turns an array of objects into an array of React elements.

**`key={movie.imdbID}`** helps React identify **which row is which** when the list updates. Keys should be **stable and unique** among siblings. IMDb IDs are perfect for movie rows.

### `MovieCard` — one item, one link

Open `src/components/MovieCard.jsx`. It **destructures** the `movie` prop:

```jsx
function MovieCard({ movie }) {
  const { Poster, Title, Year, imdbID } = movie
  return (
    <li className="movie-card">
      <Link to={`/movie/${imdbID}`} className="movie-card-link">
        {/* poster + title + year */}
      </Link>
    </li>
  )
}
```

**Template string:** `` `/movie/${imdbID}` `` builds a URL that matches the route `/movie/:id` in `App.jsx`.

**Poster fallback:** If the API returns an empty poster or `"N/A"`, `posterSrc` returns a tiny inline SVG so the layout does not break.

---

## Part 7 — URL Params and Another `useEffect`: `MovieDetail.jsx`

Open `src/pages/MovieDetail.jsx`.

### Reading `:id` from the URL

```jsx
const { id } = useParams()
const hasId = Boolean(id?.trim())
```

**`useParams`** comes from React Router. For `/movie/tt0848228`, `id` is `tt0848228`.

### Fetching one movie by IMDb ID

The detail endpoint uses **`i=`** (by id), not **`s=`** (search):

```js
const url = `${OMDB_BASE}?i=${encodeURIComponent(imdbId)}&apikey=${apiKey}`
```

### Effect dependencies

```jsx
useEffect(() => {
  if (!hasId) return
  // ... fetch by id ...
}, [id, hasId])
```

When **`id`** in the URL changes (user clicks another movie), the effect runs again and loads the new film.

**Compare with Home:** Home used `[]` to run once. Detail uses `[id, hasId]` because the **same component** stays mounted while the param changes.

### Early returns keep JSX readable

The file returns **loading**, **error**, **not found**, or the **full article** in that order. Early returns are a beginner-friendly way to avoid deeply nested `if` / `else` inside one giant `return`.

---

## Part 8 — Mental Model: Data Flow Cheat Sheet

```
User opens "/"
  → Router renders <Home />
  → useEffect runs once → fetch "Avengers"
  → setMovies(...) → re-render
  → <MovieList movies={movies} /> → many <MovieCard />

User clicks a card (Link to /movie/tt123)
  → Router renders <MovieDetail />
  → useParams() gives id
  → useEffect runs → fetch by i=tt123
  → setMovie(...) → re-render with plot, genre, etc.
```

Draw this on paper once. Most React bugs are “**who owns this state?**” or “**when does this effect run?**”

---

## Part 9 — Project Map (What Each File Is For)

| File | Role |
|------|------|
| `index.html` | Single HTML shell; `#root` is where React mounts. |
| `src/main.jsx` | Bootstraps React into `#root`. |
| `src/App.jsx` | Router layout and route table. |
| `src/components/NavBar.jsx` | Top navigation. |
| `src/pages/Home.jsx` | Search, default load, list orchestration. |
| `src/components/MovieList.jsx` | Maps movies to cards. |
| `src/components/MovieCard.jsx` | One card + link to detail. |
| `src/pages/MovieDetail.jsx` | Single-movie fetch and layout. |
| `src/index.css` / `src/App.css` | Global and layout styles. |

---

## Part 10 — Exercises (Try Without Looking)

1. Change the default search in `Home` from `'Avengers'` to another title. What breaks if you typo the string?
2. Add a “Clear” button that resets the list to the default fetch (practice: call the same logic from two places, or extract a small function).
3. In `MovieDetail`, display **Runtime** or **Director** from the same API response (inspect the JSON in Network tab).

---

## Scripts Reference

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start dev server with hot reload. |
| `npm run build` | Production build in `dist/`. |
| `npm run preview` | Serve the production build locally. |
| `npm run lint` | Run ESLint on the project. |

---

## License & Credits

Movie data provided by [OMDb API](https://www.omdbapi.com/). This tutorial text and the app code are for learning purposes.

If you work through this README with the files side by side, you will have touched **routing**, **hooks**, **fetch**, **lists**, and **conditional UI** — the core of many production React apps. Go slowly, change one thing at a time, and let the dev tools (Console + Network tabs) be your second teacher.
