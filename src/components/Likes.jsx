import axios from "axios";
import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import wavs from "/wavs.gif";
import empty from "/empty3.gif";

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
import JSZip from "jszip";
import CryptoJS from "crypto-js";
import handleGenerateAudio from "./../utils/audioUtils";
import handleGenerateAudio2 from "./../utils/audioUtils2";
import { useAudioPlayer } from "../context/AudioPlayerContext";

const API_BASE_URL = "https://jiosavan-api-with-playlist.vercel.app/api";

function Likes() {
  const navigate = useNavigate();
  let location = useLocation();
  const { playSong, isPlaying } = useAudioPlayer();

  const [details, setdetails] = useState([]);
  const [songs, setSongs] = useState([]);
  const [suggSong, setSuggSong] = useState([]);
  const [songlink, setsonglink] = useState([]);
  const [index, setindex] = useState("");
  const [rerender, setrerender] = useState(false);
  const [like, setlike] = useState(false);
  const [download, setdownload] = useState(false);
  const [audiocheck, setaudiocheck] = useState(true);

  useEffect(() => {
    console.log("Likes component mounted");
    const allData = localStorage.getItem("likeData");
    console.log("likeData from localStorage:", allData);

    if (allData) {
      try {
        const parsedData = JSON.parse(allData);
        console.log("Parsed likeData:", parsedData);
        
        // Validate the data structure
        if (!Array.isArray(parsedData)) {
          console.error("Invalid data format: expected an array");
          toast.error("Invalid data format in likes");
          setdetails([]);
          setSongs([]);
          return;
        }

        // Filter out any invalid entries
        const validData = parsedData.filter(song => 
          song && 
          typeof song === 'object' && 
          song.name && 
          song.downloadUrl && 
          Array.isArray(song.downloadUrl) &&
          song.image && 
          Array.isArray(song.image) &&
          song.artists && 
          song.artists.primary
        );

        if (validData.length === 0) {
          console.log("No valid songs found in likes");
          setdetails([]);
          setSongs([]);
          return;
        }
        
        // Reverse the array to show newest likes first
        setdetails(validData.reverse());
        
        // Extract song details for display
        const extractedSongs = validData.map((song) => ({
          title: song.name,
          url: song.downloadUrl[4]?.url || '',
          image: song.image[2]?.url || '',
          artist: song.artists.primary.map((artist) => artist.name).join(" , "),
          album: song.album?.name || '',
          year: song.year || ''
        }));
        console.log("Extracted songs:", extractedSongs);
        setSongs(extractedSongs);
        
        // Fetch suggestions based on liked songs
        fetchSuggestions(validData);
      } catch (error) {
        console.error("Error parsing liked songs:", error);
        toast.error("Error loading liked songs");
        setdetails([]);
        setSongs([]);
      }
    } else {
      console.log("No liked songs found in localStorage");
      setdetails([]);
      setSongs([]);
    }
  }, [rerender, songlink]);

  const fetchSuggestions = async (likedSongs) => {
    const seenSongs = new Set();
    const suggestions = [];

    for (const song of likedSongs) {
      try {
        const response = await axios.get(
          `${API_BASE_URL}/songs/${song.id}/suggestions`
        );
        const newSongs = response.data.data.filter((suggestion) => {
          if (seenSongs.has(suggestion.id) || likedSongs.some(ls => ls.id === suggestion.id)) {
            return false;
          }
          seenSongs.add(suggestion.id);
          return true;
        });
        suggestions.push(...newSongs);
      } catch (error) {
        console.error(`Error fetching suggestions for song ${song.id}:`, error);
      }
    }

    setSuggSong(suggestions);
  };

  function audioseter(i) {
    playSong(details[i]);
  }

  const downloadSongsfile = () => {
    if (details.length > 0) {
      const password = prompt(`Create A Password For Your File Protection 🔑`);
      if (!password) return;

      const json = JSON.stringify(details);
      const encryptedData = CryptoJS.AES.encrypt(json, password).toString();
      const blob = new Blob([encryptedData], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${details.length} songs.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast(`Exported successfully.`, {
        icon: "✅",
        duration: 1500,
        style: {
          borderRadius: "10px",
          background: "rgb(115 115 115)",
          color: "#fff",
        },
      });
    } else {
      toast(`No songs available to Export`, {
        icon: "❌",
        duration: 1500,
        style: {
          borderRadius: "10px",
          background: "rgb(115 115 115)",
          color: "#fff",
        },
      });
    }
  };

  function likehandle(song) {
    console.log('Attempting to like song:', song);

    try {
      // Get existing liked songs from localStorage
      let existingData = localStorage.getItem("likeData");
      let updatedData = [];

      if (existingData) {
        updatedData = JSON.parse(existingData);
        console.log('Existing liked songs:', updatedData);
      }

      // Check if song is already liked
      const isAlreadyLiked = updatedData.some(item => item.id === song.id);
      console.log('Is song already liked?', isAlreadyLiked);

      if (!isAlreadyLiked) {
        // Add the complete song object to likes
        updatedData.push(song);
        
        // Save to localStorage
        localStorage.setItem("likeData", JSON.stringify(updatedData));
        
        // Update state
        setlike(true);
        setdetails(prevDetails => [song, ...prevDetails]);
        
        // Log success
        console.log('Song successfully added to likes:', {
          name: song.name,
          artist: song.artists?.primary?.map(artist => artist.name).join(", "),
          album: song.album?.name,
          id: song.id
        });
        
        // Show success message
        toast.success("Song added to Likes section ✅ ");
        
        // Refresh the component to show updated likes
        setrerender(prev => !prev);
      } else {
        console.log('Song already in likes:', song);
        toast.error("You've already liked this song. ❌");
      }
    } catch (error) {
      console.error('Error handling like:', error);
      toast.error("Error adding song to likes");
    }
  }

  function removehandle(id, ind) {
    try {
      console.log('Attempting to remove song with id:', id);
      
      let existingData = localStorage.getItem("likeData");

      if (!existingData) {
        console.log("No data found in localStorage.");
        return;
      }

      let updatedData = JSON.parse(existingData);
      const indexToRemove = updatedData.findIndex((item) => item.id === id);

      if (indexToRemove !== -1) {
        const removedSong = updatedData[indexToRemove];
        updatedData.splice(indexToRemove, 1);
        localStorage.setItem("likeData", JSON.stringify(updatedData));
        
        console.log('Song removed successfully:', removedSong);
        
        toast.success("Song removed successfully ✅");
        setlike(false);
        setrerender(!rerender);
        
        // Update audio player if needed
        if (songlink[0]?.id === id) {
          setsonglink([]);
          playSong(null);
        } else if (index > ind) {
          setindex(index - 1);
        }
        
        // Update suggestions
        fetchSuggestions(updatedData);
      } else {
        console.log('Song not found in localStorage');
        toast.error("Song not found in likes");
        setsonglink([]);
        setrerender(!rerender);
      }
    } catch (error) {
      console.error('Error removing song:', error);
      toast.error("Error removing song from likes");
    }
  }

  function emptyfile() {
    toast.error("it's empty, liked songs will be shown in this page 👇");
  }

  function next() {
    if (index < details.length - 1) {
      const newIndex = index + 1;
      setindex(newIndex);
      audioseter(newIndex);
    } else {
      setindex(0);
      setsonglink([details[0]]);
    }
  }

  function pre() {
    if (index > 0) {
      const newIndex = index - 1;
      setindex(newIndex);
      audioseter(newIndex);
    } else {
      setindex(details.length - 1);
      setsonglink([details[details.length - 1]]);
    }
  }

  const handleDownloadSong = (url, name, poster) => {
    return toast.promise(
      new Promise(async (resolve, reject) => {
        try {
          const res = await fetch(url);
          const blob = await res.blob();
          const link = document.createElement("a");
          link.href = URL.createObjectURL(blob);
          link.download = `${name}.mp3`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          resolve();
        } catch (error) {
          console.log("Error fetching or downloading files", error);
          reject("Error downloading song");
        }
      }),
      {
        loading: `Song ${name} Downloading...`,
        success: <b>Song Downloaded ✅</b>,
        error: <b>Error downloading song.</b>,
      }
    );
  };

  const downloadSongs = () => {
    if (songs.length > 0) {
      return toast.promise(
        new Promise(async (resolve, reject) => {
          try {
            const zip = new JSZip();
            const promises = [];

            songs.forEach((song) => {
              const { title, url } = song;
              const promise = fetch(url)
                .then((response) => response.blob())
                .then((blob) => {
                  zip.file(`${title} (320kbps).mp3`, blob, { binary: true });
                })
                .catch((error) => {
                  toast.error(`Error downloading ${title}: ${error}`);
                });
              promises.push(promise);
            });

            await Promise.all(promises);
            const content = await zip.generateAsync({ type: "blob" });
            const zipUrl = window.URL.createObjectURL(content);
            const link = document.createElement("a");
            link.href = zipUrl;
            link.download = "songs.zip";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            resolve();
          } catch (error) {
            reject("Error downloading songs");
          }
        }),
        {
          loading: `Downloading songs`,
          success: "Download songs completed successfully ✅",
          error: "Error downloading songs",
        }
      );
    } else {
      return toast.error("No songs available to download");
    }
  };

  var title = songlink[0]?.name;
  document.title = `${title ? title : "VIBEZ"}`;

  return (
    <div className="w-full h-screen bg-black">
      <Toaster position="top-center" reverseOrder={false} />
      <div className="w-full bg-black opacity-90 justify-between px-3 fixed z-[99] backdrop-blur-xl flex items-center gap-3 sm:h-[7vh]  h-[10vh]">
        <div className="flex items-center gap-3">
          <i
            onClick={() => navigate("/")}
            className="text-3xl cursor-pointer  bg-cyan-300 square-full ri-arrow-left-line"
          ></i>
          <img className="w-[140px] " src="/logo3.jpg" alt="Logo" />
        </div>
        <div className="w-fit flex gap-3">
          <button
            className=" hover:scale-90 sm:hover:scale-100 duration-300 inline-block w-fit h-fit sm:text-sm  rounded-md p-2 sm:p-0.5 font-semibold bg-cyan-300 "
            onClick={downloadSongs}
            disabled={download}
          >
            {download ? "downloading..." : "Download All Songs"}
          </button>
        </div>
      </div>

      {details.length > 0 ? (
        <div className="flex bg-gray-950 flex-col w-full">
          <div className="text-white p-10 pt-[15vh] pb-[30vh] sm:pt-[10vh] sm:pb-[35vh] sm:p-3 sm:gap-3 bg-gray-950 min-h-[60vh] overflow-y-auto">
            <h2 className="text-xl text-cyan-300 font-bold mb-4">Your Liked Songs</h2>
            <div className="flex flex-wrap gap-5 justify-center">
              {details?.map((d, i) => (
                <div
                  title="click on song image or name to play the song"
                  key={i}
                  className="items-center justify-center relative hover:scale-95 sm:hover:scale-100 duration-150 w-[40%] flex mb-3 sm:mb-3 sm:w-full sm:flex sm:items-center sm:gap-3 rounded-md h-[10vw] sm:h-[15vh] cursor-pointer bg-[#0B2838] active:shadow-[0_0_20px_8px_cyan]"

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
                    <p className="pl-1 text-blue-400">{i + 1}</p>
                    <img
                      className={`absolute top-0 w-[8%] sm:w-[10%] rounded-md ${
                        d.id === songlink[0]?.id ? "block" : "hidden"
                      } `}
                      src={wavs}
                      alt=""
                    />
                    {songlink.length > 0 && (
                      <i
                        className={`absolute top-0 sm:h-[15vh] w-[10vw] h-full flex items-center justify-center text-5xl sm:w-[15vh]  opacity-90  duration-300 rounded-md ${
                          d.id === songlink[0]?.id ? "block" : "hidden"
                        } ${
                          isPlaying
                            ? "ri-pause-circle-fill"
                            : "ri-play-circle-fill"
                        }`}
                      ></i>
                    )}
                    <div className="ml-3 sm:ml-3 flex justify-center items-center gap-5 mt-2">
                      <div className="flex flex-col">
                        <h3
                          className={`text-sm sm:text-xs leading-none  font-bold ${
                            d.id === songlink[0]?.id && "text-green-300"
                          }`}
                        >
                          {d.name}
                        </h3>
                        <h4 className="text-xs sm:text-[2.5vw] text-zinc-300 ">
                          {d.album.name}
                        </h4>
                      </div>
                    </div>
                  </div>

                  <i
                    title="Remove Song"
                    onClick={(event) => {
                      event.stopPropagation();
                      removehandle(d.id, i);
                    }}
                    className="text-xl hover:scale-150 sm:hover:scale-100 duration-300 cursor-pointer text-pink-700 ri-dislike-fill"
                  ></i>
                </div>
              ))}
            </div>
          </div>

          {suggSong && suggSong.length > 0 && (
            <div className="text-white p-10 pt-[5vh] pb-[30vh] sm:pt-[5vh] sm:pb-[35vh] sm:p-3 sm:gap-3 bg-gray-950 min-h-[60vh] overflow-y-auto">
              <h2 className="text-xl text-cyan-300 font-bold mb-4">Suggested Songs</h2>
              <div className="flex flex-wrap gap-5 justify-center">
                {suggSong.map((song, i) => (
                  <div
                    key={i}
                    className="items-center justify-center relative hover:scale-95 sm:hover:scale-100 duration-150 w-[40%] flex mb-3 sm:mb-3 sm:w-full sm:flex sm:items-center sm:gap-3 rounded-md h-[10vw] sm:h-[15vh] cursor-pointer bg-gray-900"
                    onClick={() => playSong(song)}
                  >
                    <div className="flex w-[80%] items-center">
                      <motion.img
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.7 }}
                        viewport={{ once: true }}
                        className="w-[10vw] h-[10vw] sm:h-[15vh] sm:w-[15vh] rounded-md"
                        src={song.image[2].url}
                        alt=""
                      />
                      <div className="ml-3 sm:ml-3 flex justify-center items-center gap-5 mt-2">
                        <div className="flex flex-col">
                          <h3 className="text-sm sm:text-xs leading-none font-bold">
                            {song.name}
                          </h3>
                          <h4 className="text-xs sm:text-[2.5vw] text-cyan-300">
                            {song.album.name}
                          </h4>
                        </div>
                      </div>
                    </div>
                    <i
                      title="Like Song"
                      onClick={(e) => {
                        e.stopPropagation();
                        console.log('Like button clicked for song:', song);
                        likehandle(song);
                      }}
                      className="m-auto flex w-[3vw] sm:w-[9vw] rounded-full justify-center items-center h-[3vw] sm:h-[9vw] text-xl bg-cyan-300 duration-300 cursor-pointer text-white-700 ri-heart-3-fill"
                    ></i>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div
          onClick={() => emptyfile()}
          className="absolute w-[25%] sm:w-[60%] left-1/2 top-1/2 -translate-y-1/2 -translate-x-1/2  cursor-pointer"
        >
          <img src={empty} alt="Empty" className="w-full h-auto mb-4" />
          <p className=" text-base font-bold text-zinc-300">
            it's empty , liked songs will be shown in this page
          </p>
        </div>
      )}
      {songlink !== null ? (
        <motion.div
          className={
            songlink.length > 0
              ? `duration-700 flex fixed z-[99] bottom-0    gap-3 items-center  w-full py-2  backdrop-blur-xl `
              : "block"
          }
        >
          {songlink?.map((e, i) => (
            <motion.div
              initial={{ y: 50, opacity: 0, scale: 0 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              key={i}
              className="flex sm:block w-full sm:w-full sm:h-full items-center justify-center gap-3"
            >
              <motion.div
                initial={{ x: -50, opacity: 0, scale: 0 }}
                animate={{ x: 0, opacity: 1, scale: 1 }}
                className="w-[25vw] sm:w-full  flex gap-3 items-center sm:justify-center rounded-md  h-[7vw] sm:h-[30vw]"
              >
                <p className=" text-green-400">{index + 1}</p>
                <motion.img
                  initial={{ x: -50, opacity: 0, scale: 0 }}
                  animate={{ x: 0, opacity: 1, scale: 1 }}
                  className="rounded-md h-[7vw] sm:h-[25vw]"
                  src={e?.image[2]?.url}
                  alt=""
                />

                <h3 className=" sm:w-[30%] text-white text-xs font-semibold">
                  {e?.name}
                </h3>
                <i
                  title="Remove Song"
                  onClick={(event) => {
                    event.stopPropagation();
                    if (e && e.id) {
                      console.log('Removing song:', e);
                      removehandle(e.id, i);
                    } else {
                      console.error('Invalid song object:', e);
                    }
                  }}
                  className="text-xl hover:scale-150 sm:hover:scale-100 duration-300 cursor-pointer text-zinc-300 ri-dislike-fill"
                ></i>
              </motion.div>
              <motion.div
                initial={{ y: 50, opacity: 0, scale: 0 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                className="w-[35%]  sm:w-full h-[10vh] flex gap-3 sm:gap-1 items-center justify-center"
              >
                <i
                  onClick={pre}
                  className="text-3xl text-white bg-zinc-800 cursor-pointer rounded-full ri-skip-back-mini-fill"
                ></i>
                <audio
                  className="w-[80%] "
                  onPause={() => setaudiocheck(false)}
                  onPlay={() => setaudiocheck(true)}
                  controls
                  onEnded={next}
                  src={e?.downloadUrl[4]?.url}
                ></audio>
                <i
                  onClick={next}
                  className=" text-3xl text-white bg-zinc-800 cursor-pointer rounded-full ri-skip-right-fill"
                ></i>
              </motion.div>
              <div className=" flex flex-col text-[1vw] items-center  gap-2">
                <div>
                  <h3 className="font-bold text-sm text-slate-400">
                    Download Options
                  </h3>
                </div>
                <div className="flex flex-row-reverse gap-2 ">
                  <p
                    onClick={() =>
                      handleGenerateAudio2({
                        audioUrl:  e?.downloadUrl[4].url,
                        imageUrl: e?.image[2]?.url,
                        songName:  e?.name,
                        year: e?.year,
                        album: e?.album.name,
                        artist:e?.artists.primary.map(artist => artist.name).join(",")
                      })
                    }
                    className="duration-300 cursor-pointer  hover:text-slate-400 hover:bg-slate-600 hover:scale-90 w-fit p-1 sm:text-sm font-semibold rounded-md shadow-2xl bg-slate-400 flex flex-col items-center"
                  >
                    Highest quality with <br />
                    <p className="text-xs text-center">
                      {" "}
                      FLAC Format
                    </p>
                  </p>
                  <p
                    onClick={() =>
                      handleGenerateAudio({
                        audioUrl:e?.downloadUrl[4].url,
                        imageUrl:e?.image[2]?.url,
                        songName:e?.name,
                        year:e?.year,
                        album:e?.album.name,
                        artist:e?.artists.primary
                          .map((artist) => artist.name)
                          .join(","),
                      })
                    }
                    className="duration-300 cursor-pointer  hover:text-slate-400 hover:bg-slate-600 hover:scale-90 w-fit p-1 sm:text-sm font-semibold rounded-md shadow-2xl bg-slate-400 flex flex-col items-center"
                  >
                    320kbps <br />
                    <p className="text-xs text-center">
                      High quality with poster embedded
                    </p>
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <h1>NO DATA</h1>
      )}
    </div>
  );
}

export default Likes;
