import { tmdbUrl } from "../utils/constants";
import { useEffect } from "react";
import {useDispatch,useSelector} from "react-redux"
import {addNowPlayingMovies} from "../utils/movieSlice"

const useNowPlayingMovies = () => {
    const dispatch = useDispatch();

    const nowPlayingMovies = useSelector(
      (store) => store.movies.nowPlayingMovies
    );
    const getNowPlayingMovies = async () => {
      const data = await fetch(
        tmdbUrl("movie/now_playing", { language: "en-US", page: "1" })
      );
      const json = await data.json();
      dispatch(addNowPlayingMovies(json.results))
    };
    useEffect(() => {

 !nowPlayingMovies &&  getNowPlayingMovies();  //if (!nowPlayingMovies)  nowPlayingMovies();

     
    }, []);
}

export default useNowPlayingMovies;