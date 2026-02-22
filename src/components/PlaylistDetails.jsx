import axios from "axios";
import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Loading from "./Loading";
import wavs from "/wavs.gif";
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
import handleGenerateAudio from "./../utils/audioUtils";
import handleGenerateAudio2 from "./../utils/audioUtils2";
import { useAudioPlayer } from "../context/AudioPlayerContext";

const PlaylistDetails = () => {
  const navigate = useNavigate();
  let location = useLocation();
  let id = location.pathname;
  let newid = id.split("/");
  let finalid = newid[3];
  const { playSong, isPlaying, currentSong } = useAudioPlayer();

  const [details, setdetails] = useState([]);
  const [like, setlike] = useState("");
  const [like2, setlike2] = useState(false);
  const [existingData, setexistingData] = useState(null);

  const Getdetails = async () => {
    try {
      const { data } = await axios.get(
        `https://jiosavan-api-with-playlist.vercel.app/api/playlists?id=${finalid}&limit=100`
      );
      setdetails(data?.data?.songs);
    } catch (error) {
      console.log("error", error);
      toast.error("Error fetching playlist details");
    }
  };

  function audioseter(i) {
    playSong(details[i]);
  }

  function likeset(e) {
    var tf =
      localStorage.getItem("likeData") &&
      JSON.parse(localStorage.getItem("likeData")).some(
        (item) => item.id == e?.id
      );
    setlike(tf);
  }

  function likehandle(i) {
    let existingData = localStorage.getItem("likeData");
    let updatedData = [];

    if (existingData) {
      updatedData = JSON.parse(existingData);
    }

    let exists = updatedData.some((item) => item.id === i.id);

    if (!exists) {
      updatedData.push(i);
      localStorage.setItem("likeData", JSON.stringify(updatedData));
      setlike(true);
      toast(`Song (${i?.name}) added to Likes section`, {
        icon: "✅",
        duration: 1500,
        style: {
          borderRadius: "10px",
          background: "rgb(115 115 115)",
          color: "#fff",
        },
      });
    } else {
      setlike(false);
      let existingData = localStorage.getItem("likeData");

      if (!existingData) {
        console.log("No data found in localStorage.");
        return;
      }

      let updatedData = JSON.parse(existingData);
      const indexToRemove = updatedData.findIndex((item) => item.id === i.id);

      if (indexToRemove !== -1) {
        updatedData.splice(indexToRemove, 1);
        localStorage.setItem("likeData", JSON.stringify(updatedData));
        toast(`Song (${i?.name}) removed successfully.`, {
          icon: "⚠️",
          duration: 1500,
          style: {
            borderRadius: "10px",
            background: "rgb(115 115 115)",
            color: "#fff",
          },
        });
      } else {
        toast.error("Song not found in localStorage.");
      }
    }
  }

  function likehandle2(i) {
    let existingData = localStorage.getItem("likeData");
    let updatedData = [];

    if (existingData) {
      updatedData = JSON.parse(existingData);
    }

    let exists = updatedData.some((item) => item.id === i.id);

    if (!exists) {
      updatedData.push(i);
      localStorage.setItem("likeData", JSON.stringify(updatedData));
      setlike2(!like2);
      toast(`Song (${i?.name}) added to Likes section`, {
        icon: "✅",
        duration: 1500,
        style: {
          borderRadius: "10px",
          background: "rgb(115 115 115)",
          color: "#fff",
        },
      });
    } else {
      setlike2(!like2);
      let existingData = localStorage.getItem("likeData");

      if (!existingData) {
        console.log("No data found in localStorage.");
        return;
      }

      let updatedData = JSON.parse(existingData);
      const indexToRemove = updatedData.findIndex((item) => item.id === i.id);

      if (indexToRemove !== -1) {
        updatedData.splice(indexToRemove, 1);
        localStorage.setItem("likeData", JSON.stringify(updatedData));
        toast(`Song (${i?.name}) removed successfully.`, {
          icon: "⚠️",
          duration: 1500,
          style: {
            borderRadius: "10px",
            background: "rgb(115 115 115)",
            color: "#fff",
          },
        });
      } else {
        toast.error("Song not found in localStorage.");
      }
    }
  }

  function seccall() {
    const intervalId = setInterval(() => {
      if (details.length === 0) {
        Getdetails();
      }
    }, 3000);
    return intervalId;
  }

  useEffect(() => {
    var interval = seccall();
    return () => clearInterval(interval);
  }, [details]);

  useEffect(() => {
    const allData = localStorage.getItem("likeData");
    if (allData) {
      const parsedData = JSON.parse(allData);
      setexistingData(parsedData);
    } else {
      console.log("No data found in localStorage.");
    }
  }, [details, like, like2]);

  return details.length ? (
    <div className="w-full h-screen bg-black">
      <Toaster position="top-center" reverseOrder={false} />
      <div className="w-full fixed bg-black backdrop-blur-xl z-[99] flex items-center gap-3 sm:h-[7vh] h-[10vh]">
        <i
          onClick={() => navigate(-1)}
          className="text-3xl cursor-pointer ml-5 bg-cyan-300 square-full ri-arrow-left-line"
        ></i>
        <img className="w-[140px]" src="/logo3.jpg" alt="Logo" />
      </div>

      <div className="flex w-full pt-[15vh] sm:pt-[10vh] pb-[25vh] sm:pb-[35vh] text-white p-10 sm:p-3 sm:gap-3 bg-gray-950 min-h-[65vh] overflow-y-auto sm:block flex-wrap gap-5 justify-center">
        {details?.map((d, i) => (
          <div
            title="click on song image or name to play the song"
            key={i}
            className="items-center justify-center relative hover:scale-95 sm:hover:scale-100 duration-150 w-[40%] flex mb-3 sm:mb-3 sm:w-full sm:flex sm:items-center sm:gap-3 rounded-md h-[10vw] sm:h-[15vh] cursor-pointer bg-[#0B2838]"
          >
            <div
              onClick={() => audioseter(i)}
              className="flex w-[80%] items-center"
            >
              <motion.img
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.7 }}
                viewport={{ once: true }}
                className="w-[10vw] h-[10vw] sm:h-[15vh] sm:w-[15vh] rounded-md"
                src={d.image[2].url}
                alt=""
              />
              <p className="pl-1 text-green-400">{i + 1}</p>
              {currentSong?.id === d.id && (
                <img
                  className="absolute top-0 w-[8%] sm:w-[10%] rounded-md"
    
                  alt=""
                />
              )}
              
              <div className="ml-3 sm:ml-3 flex justify-center items-center gap-5 mt-2">
                <div className="flex flex-col">
                  <h3
                    className={`text-sm sm:text-xs leading-none font-bold ${
                      currentSong?.id === d.id ? "text-blue-00" : ""
                    }`}
                  >
                    {d.name}
                  </h3>
                  <h4 className="text-xs sm:text-[2.5vw] text-zinc-300">
                    {d.album.name}
                  </h4>
                </div>
              </div>
            </div>

            {existingData?.find((element) => element?.id == d?.id) ? (
              <i
                onClick={() => likehandle2(d)}
                className="text-xl m-auto flex w-[3vw] sm:w-[9vw] rounded-full justify-center items-center h-[3vw] sm:h-[9vw] duration-300 cursor-pointer text-pink-500 ri-heart-3-fill"
              ></i>
            ) : (
              <i
                onClick={() => likehandle2(d)}
                className="text-xl m-auto flex w-[3vw] sm:w-[9vw] rounded-full justify-center items-center h-[3vw] sm:h-[9vw] duration-300 cursor-pointer text-zinc-300 ri-heart-3-fill"
              ></i>
            )}
          </div>
        ))}
      </div>
    </div>
  ) : (
    <Loading />
  );
};

export default PlaylistDetails;
