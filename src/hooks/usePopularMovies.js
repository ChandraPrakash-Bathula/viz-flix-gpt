import { tmdbUrl } from "../utils/constants";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addPopularMovies } from "../utils/movieSlice";

const usePopularMovies = () => {
  const dispatch = useDispatch();
  const popularMovies = useSelector((store) => store.movies.popularMovies);

  useEffect(() => {
    if (popularMovies) return;

    const getPopularMovies = async () => {
      const data = await fetch(
        tmdbUrl("movie/popular", { language: "en-US", page: "1" })
      );
      if (!data.ok) return;
      const json = await data.json();
      dispatch(addPopularMovies(json.results ?? []));
    };
    getPopularMovies();
  }, [dispatch, popularMovies]);
};

export default usePopularMovies;
