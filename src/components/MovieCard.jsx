import { Link } from 'react-router-dom'

const PLACEHOLDER_POSTER =
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="444" viewBox="0 0 300 444"><rect fill="#e8eaed" width="300" height="444"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#70757a" font-family="system-ui,sans-serif" font-size="14">No poster</text></svg>`
  )

function posterSrc(poster) {
  if (!poster || poster === 'N/A') {
    return PLACEHOLDER_POSTER
  }
  return poster
}

function MovieCard({ movie }) {
  const { Poster, Title, Year, imdbID } = movie

  return (
    <li className="movie-card">
      <Link to={`/movie/${imdbID}`} className="movie-card-link">
        <div className="movie-card-poster-wrap">
          <img
            src={posterSrc(Poster)}
            alt=""
            className="movie-card-poster"
            loading="lazy"
            width="300"
            height="444"
          />
        </div>
        <div className="movie-card-meta">
          <h2 className="movie-card-title">{Title}</h2>
          <p className="movie-card-year">{Year}</p>
        </div>
      </Link>
    </li>
  )
}

export default MovieCard
