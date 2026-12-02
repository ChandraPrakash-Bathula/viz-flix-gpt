import { useNavigate } from "react-router-dom";
import Logo from "../assets/Netflix_Logo_PMS.png";
import User from "../assets/userAccount.jpeg";
import { auth } from "../utils/firebase";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useRef, useState } from "react";
import { addUser, removeUser } from "../utils/userSlice";
import { toggleGptSearchView } from "../utils/gptSlice";
import { SUPPORTED_LANGUAGES } from "../utils/constants";
import { changeLanguage } from "../utils/configSlice";

const Header = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((store) => store.user);
  const showGptSearch = useSelector((store) => store.gpt.showGptSearch);
  const languageKey = useSelector((store) => store.config.language);

  // User menu dropdown: opens on hover (desktop) or click/tap (mobile)
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const closeTimer = useRef(null);
  const openedByHover = useRef(false);

  const handleMenuMouseEnter = () => {
    clearTimeout(closeTimer.current);
    if (!menuOpen) openedByHover.current = true;
    setMenuOpen(true);
  };

  const handleMenuMouseLeave = () => {
    closeTimer.current = setTimeout(() => {
      setMenuOpen(false);
      openedByHover.current = false;
    }, 200);
  };

  const handleMenuClick = () => {
    // If hover already opened it, the first click keeps it open instead of closing it.
    if (openedByHover.current) {
      openedByHover.current = false;
      setMenuOpen(true);
    } else {
      setMenuOpen((open) => !open);
    }
  };

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
        openedByHover.current = false;
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const handleSignOut = () => {
    setMenuOpen(false);
    signOut(auth)
      .then(() => {
        // Sign-out successful.
      })
      .catch((error) => {
        // An error happened.
        navigate("/error");
      });
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        const { uid, email, displayName, photoURL } = user;
        dispatch(
          addUser({
            uid: uid,
            email: email,
            displayName: displayName,
            photoURL: photoURL,
          })
        );
        navigate("/browse");
      } else {
        dispatch(removeUser());
        navigate("/");
      }
    });

    return () => unsubscribe(); //unsubscribe when component unmounts.
  }, [dispatch, navigate]);

  const handleGptSearchClick = () => {
    dispatch(toggleGptSearchView());
  };

  const handleLanguageChange = (e) => {
    dispatch(changeLanguage(e.target.value));
    //console.log(e.target.value);
  };

  return (
    <div className="absolute px-8 py-2 z-10 w-screen bg-gradient-to-b from-black flex flex-col md:flex-row justify-between">
      <img className="w-44 mx-auto md:mx-0" src={Logo} alt="Logo" />
      {user && (
        <div className="flex p-2 justify-between">
          {showGptSearch && (
            <select
              className="bg-gray-800 text-white p-2 m-2 rounded-md"
              value={languageKey}
              onChange={handleLanguageChange}
            >
              {SUPPORTED_LANGUAGES.map((language) => (
                <option key={language.identifier} value={language.identifier}>
                  {language.name}
                </option>
              ))}
            </select>
          )}
          {/* <img className="w-12 h-12" src={user?.photoUrl} alt="user logo" /> */}
          <button
            className="px-2 py-2 mx-4 bg-sky-700 text-white my-2 rounded-lg"
            onClick={handleGptSearchClick}
          >
            {showGptSearch ? "🏠 Home" : "GPT Search 🔍"}
          </button>
          <div
            ref={menuRef}
            className="relative my-2"
            onMouseEnter={handleMenuMouseEnter}
            onMouseLeave={handleMenuMouseLeave}
          >
            <button
              type="button"
              onClick={handleMenuClick}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label="Account menu"
              className="flex items-center gap-1 text-white focus:outline-none"
            >
              <img
                className="w-10 h-10 md:w-12 md:h-12 rounded-md object-cover"
                src={user?.photoURL ? user?.photoURL : User}
                alt="user logo"
              />
              <span
                className={
                  "text-xs transition-transform duration-200 " +
                  (menuOpen ? "rotate-180" : "")
                }
              >
                ▼
              </span>
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-56 rounded-md border border-zinc-700 bg-black bg-opacity-90 text-white shadow-xl backdrop-blur-sm"
              >
                <div className="px-4 py-3 border-b border-zinc-700">
                  <p className="font-semibold truncate">
                    {user?.displayName || "Viz-flix User"}
                  </p>
                  {user?.email && (
                    <p className="text-xs text-zinc-400 truncate">{user.email}</p>
                  )}
                </div>
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleSignOut}
                  className="w-full text-left px-4 py-3 text-sm hover:bg-zinc-800 rounded-b-md"
                >
                  Sign out of Viz-flix
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Header;
