import { tmdbUrl } from "../utils/constants";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addUpcomingMovies } from "../utils/movieSlice";

const useUpcomingMovies = () => {
  const dispatch = useDispatch();
  const upcomingMovies = useSelector((store) => store.movies.upcomingMovies);

  useEffect(() => {
    if (upcomingMovies) return;

    const getUpcomingMovies = async () => {
      const data = await fetch(tmdbUrl("movie/upcoming", { page: "1" }));
      if (!data.ok) return;
      const json = await data.json();
      dispatch(addUpcomingMovies(json.results ?? []));
    };
    getUpcomingMovies();
  }, [dispatch, upcomingMovies]);
};

export default useUpcomingMovies;
