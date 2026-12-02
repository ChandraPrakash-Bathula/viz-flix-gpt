import { tmdbUrl } from "../utils/constants";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addTopRatedMovies } from "../utils/movieSlice";

const useTopRatedMovies = () => {
  const dispatch = useDispatch();
  const topRatedMovies = useSelector((store) => store.movies.topRatedMovies);

  useEffect(() => {
    if (topRatedMovies) return;

    const getTopRatedMovies = async () => {
      const data = await fetch(
        tmdbUrl("movie/top_rated", { language: "en-US", page: "1" })
      );
      if (!data.ok) return;
      const json = await data.json();
      dispatch(addTopRatedMovies(json.results ?? []));
    };
    getTopRatedMovies();
  }, [dispatch, topRatedMovies]);
};

export default useTopRatedMovies;
