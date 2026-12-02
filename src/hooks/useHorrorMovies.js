import { API_OPTIONS } from "../utils/constants";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addHorrorMovies } from "../utils/movieSlice";

// TMDB genre id for Horror
const HORROR_GENRE_ID = 27;

const useHorrorMovies = () => {
  const dispatch = useDispatch();
  const horrorMovies = useSelector((store) => store.movies.horrorMovies);

  const getHorrorMovies = async () => {
    const data = await fetch(
      "https://api.themoviedb.org/3/discover/movie?with_genres=" +
        HORROR_GENRE_ID +
        "&sort_by=popularity.desc&include_adult=false&language=en-US&page=1",
      API_OPTIONS
    );
    if (!data.ok) return;
    const json = await data.json();
    dispatch(addHorrorMovies(json.results ?? []));
  };

  useEffect(() => {
    !horrorMovies && getHorrorMovies();
  }, []);
};

export default useHorrorMovies;
