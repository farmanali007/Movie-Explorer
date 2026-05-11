import { useState, useEffect, useRef } from 'react'
import MovieList from '../components/MovieList'

const OMDB_BASE = 'https://www.omdbapi.com/'

function getApiKey() {
  return import.meta.env.VITE_OMDB_API_KEY ?? ''
}

async function fetchMoviesByTitle(title) {
  const apiKey = getApiKey()
  if (!apiKey) {
    return { ok: false, movies: [], error: 'missing_key' }
  }

  const url = `${OMDB_BASE}?s=${encodeURIComponent(title.trim())}&apikey=${apiKey}`
  const response = await fetch(url)
  if (!response.ok) {
    return { ok: false, movies: [], error: 'network' }
  }

  const data = await response.json()
  if (data.Response === 'True' && Array.isArray(data.Search)) {
    return { ok: true, movies: data.Search }
  }

  return { ok: false, movies: [], error: 'empty', message: data.Error }
}

function Home() {
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [noResults, setNoResults] = useState(false)
  const [configError, setConfigError] = useState(false)
  const searchRef = useRef(null)

  useEffect(() => {
    let ignore = false

    async function loadDefault() {
      setLoading(true)
      setNoResults(false)
      setConfigError(false)

      const result = await fetchMoviesByTitle('Avengers')

      if (ignore) return

      if (result.error === 'missing_key') {
        setConfigError(true)
        setMovies([])
        setNoResults(false)
      } else if (result.ok && result.movies.length > 0) {
        setMovies(result.movies)
        setNoResults(false)
      } else {
        setMovies([])
        setNoResults(true)
      }
      setLoading(false)
    }

    loadDefault()
    return () => {
      ignore = true
    }
  }, [])

  async function handleSearch(event) {
    event.preventDefault()
    const query = searchRef.current?.value?.trim() ?? ''
    if (!query) {
      return
    }

    setLoading(true)
    setNoResults(false)
    setConfigError(false)

    const result = await fetchMoviesByTitle(query)

    if (result.error === 'missing_key') {
      setConfigError(true)
      setMovies([])
    } else if (result.ok && result.movies.length > 0) {
      setMovies(result.movies)
    } else {
      setMovies([])
      setNoResults(true)
    }

    setLoading(false)
  }

  return (
    <div className="home">
      <div className="search-panel">
        <form className="search-form" onSubmit={handleSearch} role="search">
          <input
            ref={searchRef}
            type="search"
            name="q"
            className="search-input"
            placeholder="Search movies…"
            aria-label="Search movies"
            autoComplete="off"
          />
          <button type="submit" className="search-button">
            Search
          </button>
        </form>
      </div>

      {configError && (
        <p className="message message-error">
          Add your OMDb API key to a <code className="inline-code">.env</code> file as{' '}
          <code className="inline-code">VITE_OMDB_API_KEY</code>, then restart the dev server.
        </p>
      )}

      {loading && (
        <div className="loading-block" aria-live="polite">
          <span className="loading-spinner" aria-hidden="true" />
          <span>Loading…</span>
        </div>
      )}

      {!loading && noResults && !configError && (
        <p className="message message-muted">No Movie Found</p>
      )}

      {!loading && !configError && <MovieList movies={movies} />}
    </div>
  )
}

export default Home
