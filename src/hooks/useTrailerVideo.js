import { useEffect } from "react";
import { tmdbUrl } from "../utils/constants";
import { useDispatch, useSelector } from "react-redux";
import { addTrailerVideo } from "../utils/movieSlice";

//fetch trailer video and update the store with trailer video data
const useTrailerVideo = (movie_id) => {
  const dispatch = useDispatch();
  const trailerVideo = useSelector((store) => store.movies.trailerVideo);

  useEffect(() => {
    if (trailerVideo || !movie_id) return;

    const getMovieVideos = async () => {
      const data = await fetch(
        tmdbUrl("movie/" + movie_id + "/videos", { language: "en-US" })
      );
      if (!data.ok) return;
      const json = await data.json();
      const videos = json.results ?? [];

      const filterData = videos.filter((video) => video.type === "Trailer");
      const trailer = filterData.length ? filterData[0] : videos[0];
      if (trailer) dispatch(addTrailerVideo(trailer));
    };
    getMovieVideos();
  }, [dispatch, movie_id, trailerVideo]);
};

export default useTrailerVideo;
