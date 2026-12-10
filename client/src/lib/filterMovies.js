/**
 * Filter movies by title, name, or genre name (case-insensitive).
 */
export const filterMoviesByQuery = (movies, query) => {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) return movies;

  return movies.filter((movie) => {
    const title = (movie.title || movie.name || "").toLowerCase();
    const hasMatchingGenre = Array.isArray(movie.genres)
      ? movie.genres.some((genre) => (genre.name || "").toLowerCase().includes(normalizedQuery))
      : false;

    return title.includes(normalizedQuery) || hasMatchingGenre;
  });
};
