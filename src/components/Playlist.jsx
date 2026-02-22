import axios from "axios";
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  animate,
  circIn,
  circInOut,
  circOut,
  easeIn,
  easeInOut,
  easeOut,
  motion,
} from "framer-motion";
import { useAnimate, stagger } from "framer-motion"; 
import { Bounce, Expo, Power4, Sine } from "gsap/all";
import { Circ } from "gsap/all";
import toast, { Toaster } from "react-hot-toast";

const Playlist = () => {
  const navigate = useNavigate();
  const [query, setquery] = useState("");
  const [requery, setrequery] = useState("");
  var [page, setpage] = useState(1);
  const [playlist, setplaylist] = useState([]);
  const [search, setsearch] = useState(false);
  // const [existingData, setexistingData] = useState(null)

  const Getplaylist = async () => {
    try {
      const { data } = await axios.get(
        // `https://saavn.dev/api/search?query=${query}&page=1&limit=10`
        // `https://jiosaavan-harsh-patel.vercel.app/search/playlists?query=${query}`
        `https://jiosavan-api-with-playlist.vercel.app/api/search/playlists?query=${query}&page=${page}&limit=10`
      );

      // setplaylist(data?.data?.results);
      setplaylist((prevState) => [...prevState, ...data?.data?.results]);
      // localStorage.setItem("playlist", JSON.stringify(data?.data?.results));
      localStorage.setItem("playlist", JSON.stringify(playlist));
      // setplaylist(data);
    } catch (error) {
      console.log("error", error);
      toast.error("Error fetching playlists");
    }
  };

  function searchClick() {
    if (query !== requery) {
      toast.success(`Searching ${query} , Wait For Results`);
      setrequery(query);
      setplaylist([]);
      setpage(1);
      setsearch(!search);
    } else {
      toast.error(`Please Check Your Search Query , Its Same As Before `);
    }
  }

  // function seccall() {
  //   const intervalId = setInterval(() => {
  //     if (playlist.length === 0 || query.length !== requery.length) {
  //       Getplaylist();
  //     }
  //   }, 1000);
  //   return intervalId;
  // }

  function seccall() {
    const intervalId = setInterval(() => {
      if (
        (playlist.length >= 0 && page < 20) ||
        query.length !== requery.length
      ) {
        setpage(page + 1);
        Getplaylist();
        // setrequery(query);
      }
    }, 1000);
    return intervalId;
  }

  useEffect(() => {
    if (query.length > 0) {
      var interval = seccall();
    }

    return () => clearInterval(interval);
  }, [search, playlist]);

  useEffect(() => {
    const allData = localStorage.getItem("playlist");

    // Check if data exists in localStorage
    if (allData) {
      // Parse the JSON string to convert it into a JavaScript object
      const parsedData = JSON.parse(allData);

      // Now you can use the parsedData object
      setplaylist(parsedData);
    } else {
      console.log("No data found in localStorage.");
    }
  }, []);

  // console.log(playlist);
  // console.log(search);
  return (
    <div className="w-full h-screen bg-black">
      <Toaster position="top-center" reverseOrder={false} />
      <div className="w-full h-screen">
        {/* Header Section */}
        <div className="w-full bg-black opacity-90 justify-between px-3 fixed z-[99] backdrop-blur-xl flex items-center gap-3 sm:h-[7vh] h-[10vh]">
          <div className="flex items-center gap-3">
            <i
              onClick={() => navigate(-1)}
              className="text-3xl cursor-pointer bg-cyan-300 square-full ri-arrow-left-line"
            ></i>
            <img className="w-[140px]" src="/logo3.jpg" alt="Logo" />
          </div>
          <div className="flex items-center gap-3">
            <input
              className="bg-gray-800 text-white rounded-md p-2 sm:text-sm border-none outline-none w-[200px] sm:w-[150px]"
              onChange={(e) => setquery(e.target.value)}
              placeholder="Search playlists..."
              type="search"
            />
            <button
              onClick={() => searchClick()}
              className="hover:scale-90 duration-300 inline-block w-fit h-fit sm:text-sm rounded-md p-2 font-semibold bg-cyan-300"
            >
              Search <i className="ri-search-2-line"></i>
            </button>
          </div>
        </div>

        {/* Playlist Grid */}
        <div className="pt-[15vh] bg-gray-950 pb-[100vh] px-10 sm:px-10">
          <div className="grid grid-cols-4 sm:grid-cols-1 gap-5">
            {playlist?.map((e, i) => (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: i * 0.1 }}
                key={i}
                onClick={() => navigate(`/playlist/details/${e.id}`)}
                className="group relative cursor-pointer hover:scale-95 duration-300"
              >
                <div className="flex flex-col items-flex overflow-hidden rounded-lg bg-gray-900 w-[300px]">
                <img
                  className="w-300px] h-[300px] object-cover transition-transform duration-300 group-hover:scale-105"
                  src={e?.image[2]?.url}
                  alt={e.name}
                />
                  <div className="flex flex-col items-center justify-center bg-[#0B2838] w-full h-[70px] p-2">
                    <h3 className="text-white text-sm font-bold text-center">{e.name}</h3>
                    <p className="text-gray-300 text-xs text-center">{e.songCount} songs</p>
                  </div>
                </div>

              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Playlist;
