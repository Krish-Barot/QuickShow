import axios from 'axios'
import Movie from '../models/Movie.js';
import Show from '../models/Show.js';
import { inngest } from '../inngest/index.js';

// API to get now playing movies from TMDB API
export const getNowPlayingMovies = async (req, res) => {
    try {
        const { data } = await axios.get('https://api.themoviedb.org/3/movie/now_playing', {
            headers: { Authorization: `Bearer ${process.env.TMDB_API_KEY}` }
        });

        const movies = data.results;
        res.json({ success: true, movies: movies });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

// API to add new show to the database
export const addShow = async (req, res) => {
    try {
        const { movieId, showsInput, showPrice } = req.body;

        if (!movieId || !Array.isArray(showsInput) || showsInput.length === 0 || showPrice === undefined || showPrice === null || Number(showPrice) < 0) {
            return res.json({ success: false, message: "Missing or invalid required fields" });
        }

        const normalizedMovieId = String(movieId);
        let movie = await Movie.findById(normalizedMovieId);

        if (!movie) {
            // Fetch movie details and credits from TMDB API
            const [movieDetailsResponse, movieCreditsResponse] = await Promise.all([
                axios.get(`https://api.themoviedb.org/3/movie/${normalizedMovieId}`, {
                    headers: { Authorization: `Bearer ${process.env.TMDB_API_KEY}` }
                }),

                axios.get(`https://api.themoviedb.org/3/movie/${normalizedMovieId}/credits`, {
                    headers: { Authorization: `Bearer ${process.env.TMDB_API_KEY}` }
                })
            ]);

            const movieApiData = movieDetailsResponse.data;
            const movieCreditsData = movieCreditsResponse.data;

            const movieDetails = {
                _id: normalizedMovieId,
                title: movieApiData.title || "Untitled",
                overview: movieApiData.overview || "No overview available.",
                poster_path: movieApiData.poster_path || movieApiData.backdrop_path || "N/A",
                backdrop_path: movieApiData.backdrop_path || movieApiData.poster_path || "N/A",
                genres: movieApiData.genres || [],
                casts: movieCreditsData.cast || [],
                release_date: movieApiData.release_date || "TBA",
                original_language: movieApiData.original_language || "en",
                tagline: movieApiData.tagline || "",
                vote_average: movieApiData.vote_average ?? 0,
                runtime: movieApiData.runtime ?? 0
            }

            // Add movie to the database
            movie = await Movie.create(movieDetails);
        }

        const showsToCreate = [];

        showsInput.forEach(show => {
            const dateTimeString = `${show.date}T${show.time}`;
            const parsedDate = new Date(dateTimeString);
            if (!Number.isNaN(parsedDate.getTime())) {
                showsToCreate.push({
                    movie: normalizedMovieId,
                    showDateTime: parsedDate,
                    showPrice: Number(showPrice),
                    occupiedSeats: {}
                });
            }
        });

        if (showsToCreate.length === 0) {
            return res.json({ success: false, message: "No valid show date-times provided" });
        }

        await Show.insertMany(showsToCreate);

        // Trigger inngest event without failing the booking response if notification dispatch errors
        try {
            await inngest.send({
                name: "app/show.added",
                data: { movieTitle: movie.title }
            });
        } catch (inngestError) {
            console.error("Failed to dispatch Inngest show.added event:", inngestError.message);
        }

        res.json({ success: true, message: "Show added successfully" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

// API to get all shows from the database
export const getShows = async (req, res) => {
    try {
        const shows = await Show.find().populate('movie').sort({ showDateTime: 1 });
        // filter unique movies
        const uniqueMoviesMap = new Map();
        shows.forEach(show => {
            if (show.movie && !uniqueMoviesMap.has(show.movie._id)) {
                uniqueMoviesMap.set(show.movie._id, show.movie);
            }
        });

        res.json({ success: true, shows: Array.from(uniqueMoviesMap.values()) })
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

// API to get single show from the database
export const getShow = async (req, res) => {
    try {
        const { movieId } = req.params;

        // get all upcoming shows for the movie
        const shows = await Show.find({ movie: movieId });

        const movie = await Movie.findById(movieId);
        const dateTime = {};

        shows.forEach((show) => {
            const showDate = new Date(show.showDateTime);
            const date = showDate.toISOString().split("T")[0];

            if (!dateTime[date]) {
                dateTime[date] = [];
            }

            dateTime[date].push({ time: showDate, showId: show._id });
        })

        res.json({ success: true, movie, dateTime });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}