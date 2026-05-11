import MovieCard from './MovieCard'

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

export default MovieList
