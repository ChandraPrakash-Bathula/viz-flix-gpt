import { useRef, useState } from "react";
import language from "../utils/languageConstants";
import { useDispatch, useSelector } from "react-redux";
import { API_OPTIONS } from "../utils/constants";
import { addGptMovieResult } from "../utils/gptSlice";

const GptSearchBar = () => {
  const dispatch = useDispatch();
  const languageKey = useSelector((store) => store.config.language);

  const searchText = useRef(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  //searching Movie in TMDB
  const searchMovieTMDB = async (movie) => {
    const data = await fetch(
      "https://api.themoviedb.org/3/search/movie?query=" +
        encodeURIComponent(movie) +
        "&include_adult=false&language=en-US&page=1",
      API_OPTIONS
    );
    if (!data.ok) return [];
    const json = await data.json();
    return json.results ?? [];
  };

  const handleGptSearchclick = async () => {
    const query = searchText.current.value.trim();
    if (!query || isLoading) return;

    setErrorMessage(null);
    setIsLoading(true);

    try {
      // Ask our serverless function (api/gpt-search.js), which holds the OpenAI key
      const resp = await fetch("/api/gpt-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      if (!resp.ok) throw new Error("GPT search failed: " + resp.status);
      const { content } = await resp.json();

      const gptMovies = (content ?? "")
        .split(",")
        .map((movie) => movie.trim().replace(/\.$/, ""))
        .filter(Boolean);

      if (!gptMovies.length) {
        setErrorMessage("No suggestions found. Try a different search.");
        return;
      }

      const tmdbresults = await Promise.all(
        gptMovies.map((movie) => searchMovieTMDB(movie))
      );

      dispatch(
        addGptMovieResult({ movieNames: gptMovies, movieResults: tmdbresults })
      );
    } catch (error) {
      console.error(error);
      setErrorMessage("Something went wrong while searching. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="pt-[35%] md:pt-[10%] flex justify-center">
        <form
          className="bg-black w-full md:w-1/2 grid grid-cols-12"
          onSubmit={(e) => e.preventDefault()}
        >
          <input
            ref={searchText}
            type="text"
            className="p-4 m-4 col-span-9"
            placeholder={language[languageKey].gptSearchPlaceholder}
          ></input>
          <button
            className="py-2 px-2 md:px-4 rounded-lg bg-red-600 text-white col-span-3 m-4 disabled:opacity-60"
            onClick={handleGptSearchclick}
            disabled={isLoading}
          >
            {isLoading ? "..." : language[languageKey].search}
          </button>
        </form>
      </div>
      {errorMessage && (
        <p className="text-center text-red-500 font-bold bg-black bg-opacity-70 w-full md:w-1/2 mx-auto p-2">
          {errorMessage}
        </p>
      )}
    </>
  );
};

export default GptSearchBar;
