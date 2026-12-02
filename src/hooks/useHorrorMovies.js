import { tmdbUrl } from "../utils/constants";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addHorrorMovies } from "../utils/movieSlice";

// TMDB genre id for Horror
const HORROR_GENRE_ID = 27;

const useHorrorMovies = () => {
  const dispatch = useDispatch();
  const horrorMovies = useSelector((store) => store.movies.horrorMovies);

  useEffect(() => {
    if (horrorMovies) return;

    const getHorrorMovies = async () => {
      const data = await fetch(
        tmdbUrl("discover/movie", {
          with_genres: String(HORROR_GENRE_ID),
          sort_by: "popularity.desc",
          include_adult: "false",
          language: "en-US",
          page: "1",
        })
      );
      if (!data.ok) return;
      const json = await data.json();
      dispatch(addHorrorMovies(json.results ?? []));
    };
    getHorrorMovies();
  }, [dispatch, horrorMovies]);
};

export default useHorrorMovies;
