import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'

const OMDB_BASE = 'https://www.omdbapi.com/'

const PLACEHOLDER_POSTER =
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="592" viewBox="0 0 400 592"><rect fill="#e8eaed" width="400" height="592"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#70757a" font-family="system-ui,sans-serif" font-size="16">No poster</text></svg>`
  )

function posterSrc(poster) {
  if (!poster || poster === 'N/A') {
    return PLACEHOLDER_POSTER
  }
  return poster
}

function getApiKey() {
  return import.meta.env.VITE_OMDB_API_KEY ?? ''
}

async function fetchMovieById(imdbId) {
  const apiKey = getApiKey()
  if (!apiKey) {
    return { ok: false, movie: null, error: 'missing_key' }
  }

  const url = `${OMDB_BASE}?i=${encodeURIComponent(imdbId)}&apikey=${apiKey}`
  const response = await fetch(url)
  if (!response.ok) {
    return { ok: false, movie: null, error: 'network' }
  }

  const data = await response.json()
  if (data.Response === 'True' && data.imdbID) {
    return { ok: true, movie: data }
  }

  return { ok: false, movie: null, error: 'not_found', message: data.Error }
}

function MovieDetail() {
  const { id } = useParams()
  const hasId = Boolean(id?.trim())

  const [movie, setMovie] = useState(null)
  const [loading, setLoading] = useState(hasId)
  const [notFound, setNotFound] = useState(false)
  const [configError, setConfigError] = useState(false)

  useEffect(() => {
    if (!hasId) {
      return
    }

    let ignore = false

    async function load() {
      setLoading(true)
      setNotFound(false)
      setConfigError(false)

      const result = await fetchMovieById(id)

      if (ignore) return

      if (result.error === 'missing_key') {
        setConfigError(true)
        setMovie(null)
      } else if (result.ok && result.movie) {
        setMovie(result.movie)
      } else {
        setMovie(null)
        setNotFound(true)
      }
      setLoading(false)
    }

    load()
    return () => {
      ignore = true
    }
  }, [id, hasId])

  if (!hasId) {
    return (
      <div className="detail-empty">
        <p className="message message-muted">No Movie Found</p>
        <Link to="/" className="text-link">
          Back to Home
        </Link>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="loading-block detail-loading" aria-live="polite">
        <span className="loading-spinner" aria-hidden="true" />
        <span>Loading…</span>
      </div>
    )
  }

  if (configError) {
    return (
      <p className="message message-error">
        Add your OMDb API key to <code className="inline-code">.env</code> as{' '}
        <code className="inline-code">VITE_OMDB_API_KEY</code>.
      </p>
    )
  }

  if (notFound || !movie) {
    return (
      <div className="detail-empty">
        <p className="message message-muted">No Movie Found</p>
        <Link to="/" className="text-link">
          Back to Home
        </Link>
      </div>
    )
  }

  const { Title, Poster, Genre, Released, Plot } = movie

  return (
    <article className="movie-detail">
      <Link to="/" className="detail-back text-link">
        ← Home
      </Link>
      <div className="movie-detail-layout">
        <div className="movie-detail-poster-wrap">
          <img
            src={posterSrc(Poster)}
            alt=""
            className="movie-detail-poster"
            width="400"
            height="592"
          />
        </div>
        <div className="movie-detail-body">
          <h1 className="movie-detail-title">{Title}</h1>
          <dl className="movie-detail-facts">
            <div className="fact-row">
              <dt>Genre</dt>
              <dd>{Genre}</dd>
            </div>
            <div className="fact-row">
              <dt>Released</dt>
              <dd>{Released}</dd>
            </div>
          </dl>
          <section className="movie-detail-plot">
            <h2 className="plot-heading">Plot</h2>
            <p className="plot-text">{Plot}</p>
          </section>
        </div>
      </div>
    </article>
  )
}

export default MovieDetail
