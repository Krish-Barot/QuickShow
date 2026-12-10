import React, { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { assets } from '../assets/assets'
import { LayoutDashboardIcon, MenuIcon, SearchIcon, TicketPlus, XIcon } from 'lucide-react';
import { useClerk, UserButton, useUser } from '@clerk/clerk-react';
import { useAppContext } from '../context/AppContext';
import { filterMoviesByQuery } from '../lib/filterMovies';

const NavBar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef(null);

  const { user } = useUser();
  const { openSignIn } = useClerk();
  const navigate = useNavigate();
  const { favoriteMovies, isAdmin, shows, image_base_url } = useAppContext();

  const matchingMovies = searchQuery.trim()
    ? filterMoviesByQuery(shows, searchQuery)
    : [];

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    if (searchOpen) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [searchOpen]);

  const closeSearch = () => {
    setSearchOpen(false);
    setSearchQuery('');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    navigate(`/movies?search=${encodeURIComponent(trimmed)}`);
    scrollTo(0, 0);
    closeSearch();
    setIsOpen(false);
  };

  return (
    <>
      <div className='fixed top-0 left-0 z-50 w-screen flex items-center justify-between px-6 md:px-16 lg:px-36 py-5 sm:gap-10'>
        <Link className='max-md:flex-1' to="/">
          <img src={assets.logo} alt="Logo" className='w-36 auto' />
        </Link>

        <div className={`max-md:absolute max-md:top-0 max-md:left-0 max-md:font-medium max-md:text-lg sm:gap-3 z-50 flex flex-col md:flex-row items-center max-md:justify-center lg:gap-8 min-md:px-8 py-3 max-md:h-screen min-md:rounded-full backdrop:blur bg-black/70 md:bg-white/10 md:border border-gray-300/20 overflow-hidden transition-[width] duration-300 ${isOpen ? 'max-md:w-full' : 'max-md:w-0'}`}>
          <XIcon className='md:hidden absolute top-6 right-6 w-6 h-6 cursor-pointer' onClick={() => setIsOpen(!isOpen)} />
          <Link className='hover:text-red-400 transition duration-500' onClick={() => { scrollTo(0, 0); setIsOpen(false) }} to='/'>Home</Link>
          <Link className='hover:text-red-400 transition duration-500' onClick={() => { scrollTo(0, 0); setIsOpen(false) }} to='/movies'>Movies</Link>
          <Link className='hover:text-red-400 transition duration-500' onClick={() => { scrollTo(0, 0); setIsOpen(false) }} to='/'>Theaters</Link>
          <Link className='hover:text-red-400 transition duration-500' onClick={() => { scrollTo(0, 0); setIsOpen(false) }} to='/'>Releases</Link>
          {favoriteMovies.length > 0 && (<Link className='hover:text-red-400 transition duration-500' onClick={() => { scrollTo(0, 0); setIsOpen(false) }} to='/favorite'>Favorites</Link>)}
        </div>

        <div className='flex items-center gap-4 md:gap-6'>
          <button
            type='button'
            aria-label='Search movies'
            onClick={() => setSearchOpen(true)}
            className='p-1 hover:text-primary transition cursor-pointer'
          >
            <SearchIcon className='w-6 h-6' />
          </button>

          {user && isAdmin && (
            <button
              type='button'
              onClick={() => { navigate('/admin'); scrollTo(0, 0); }}
              className='flex items-center gap-1.5 px-3 py-1.5 sm:px-4 bg-primary/15 border border-primary/40 hover:bg-primary/25 text-primary text-xs sm:text-sm rounded-full font-medium transition cursor-pointer'
            >
              <LayoutDashboardIcon className='w-4 h-4' />
              <span>Admin</span>
            </button>
          )}

          {
            !user ? (
              <button onClick={openSignIn} className='px-4 py-1 sm:px-7 sm:py-2 bg-primary hover:bg-primary-dull transition rounded-full font-medium cursor-pointer'>Login</button>
            ) : (
              <UserButton>
                <UserButton.MenuItems>
                  <UserButton.Action label='My Bookings' labelIcon={<TicketPlus width={15} />} onClick={() => navigate('/my-bookings')} />
                </UserButton.MenuItems>
              </UserButton>
            )
          }
        </div>

        <MenuIcon className='max-md:ml-4 md:hidden w-8 h-8 cursor-pointer' onClick={() => setIsOpen(!isOpen)} />
      </div>

      {searchOpen && (
        <div
          className='fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start justify-center pt-24 px-4'
          onClick={closeSearch}
        >
          <div
            className='w-full max-w-xl bg-zinc-900 border border-gray-700 rounded-2xl p-4 shadow-2xl'
            onClick={(e) => e.stopPropagation()}
          >
            <form onSubmit={handleSearchSubmit} className='flex items-center gap-3 border-b border-gray-700 pb-3'>
              <SearchIcon className='w-5 h-5 text-gray-400 shrink-0' />
              <input
                ref={searchInputRef}
                type='text'
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder='Search movies by title or genre...'
                className='w-full bg-transparent text-white placeholder-gray-400 outline-none text-sm sm:text-base'
              />
              {searchQuery && (
                <button
                  type='submit'
                  className='px-3 py-1 bg-primary hover:bg-primary-dull text-white text-xs sm:text-sm rounded-full font-medium cursor-pointer shrink-0'
                >
                  Search
                </button>
              )}
              <button
                type='button'
                aria-label='Close search'
                onClick={closeSearch}
                className='text-gray-400 hover:text-white cursor-pointer'
              >
                <XIcon className='w-5 h-5' />
              </button>
            </form>

            {searchQuery.trim() && (
              <div className='mt-3 max-h-80 overflow-y-auto space-y-2'>
                {matchingMovies.length > 0 ? (
                  matchingMovies.map((movie) => (
                    <button
                      key={movie._id}
                      type='button'
                      onClick={() => {
                        navigate(`/movies/${movie._id}`);
                        scrollTo(0, 0);
                        closeSearch();
                      }}
                      className='w-full flex items-center gap-3 p-2 rounded-lg hover:bg-white/10 text-left transition cursor-pointer'
                    >
                      <img
                        src={movie.poster_path ? image_base_url + movie.poster_path : ''}
                        alt={movie.title || movie.name}
                        className='w-10 h-14 object-cover rounded shrink-0 bg-gray-800'
                      />
                      <div className='min-w-0 flex-1'>
                        <p className='text-sm font-medium text-white truncate'>{movie.title || movie.name}</p>
                        <p className='text-xs text-gray-400 truncate'>
                          {movie.release_date ? new Date(movie.release_date).getFullYear() : ''}
                          {Array.isArray(movie.genres) && movie.genres.length > 0
                            ? ` • ${movie.genres.slice(0, 2).map((g) => g.name).join(', ')}`
                            : ''}
                        </p>
                      </div>
                    </button>
                  ))
                ) : (
                  <p className='text-sm text-gray-400 text-center py-6'>
                    No movies found matching "{searchQuery.trim()}"
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}

export default NavBar
