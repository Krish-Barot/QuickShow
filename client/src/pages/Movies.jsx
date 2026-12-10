import MovieCard from '../components/MovieCard'
import BlurCircle from '../components/BlurCircle'
import { useAppContext } from '../context/AppContext'
import { useSearchParams } from 'react-router-dom'
import { filterMoviesByQuery } from '../lib/filterMovies'

const Movies = () => {
  const { shows } = useAppContext();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get('search') || '';
  const filteredShows = filterMoviesByQuery(shows, searchQuery);

  return shows.length > 0 ? (
    <div className='relative my-40 mb-60 px-6 md:px-6 lg:px-40 xl:px-44 overflow-hidden min-h-[80vh]'>
      <BlurCircle top='150px' left='0px'/>
      <BlurCircle bottom='50px' right='50px' />
      <div className='flex flex-wrap items-center justify-between gap-4 my-4'>
        <h1 className='text-lg font-medium'>
          {searchQuery ? `Search Results for "${searchQuery}"` : 'Now Showing'}
        </h1>
        {searchQuery && (
          <button
            type='button'
            onClick={() => setSearchParams({})}
            className='px-4 py-1.5 text-xs bg-primary/20 border border-primary/40 hover:bg-primary/30 text-primary rounded-full font-medium cursor-pointer transition'
          >
            Clear Search
          </button>
        )}
      </div>

      {filteredShows.length > 0 ? (
        <div className='flex flex-wrap max-sm:justify-center gap-8'>
          {filteredShows.map((movie) => (
            <MovieCard movie={movie} key={movie._id}/>
          ))}
        </div>
      ) : (
        <div className='flex flex-col items-center justify-center py-24'>
          <p className='text-xl font-semibold text-gray-300 text-center'>
            No movies found matching "{searchQuery}"
          </p>
        </div>
      )}
    </div>
  ) : (
    <div className='flex flex-col items-center justify-center h-screen'>
      <h1 className='text-3xl font-bold text-center'>No movies available</h1>
    </div>
  )
}

export default Movies
