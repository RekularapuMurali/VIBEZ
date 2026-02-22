import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import toast, { Toaster } from 'react-hot-toast';
import wavs from '/wavs.gif';

const RecentlyPlayed = () => {
  const navigate = useNavigate();
  const { playSong, isPlaying, currentSong } = useAudioPlayer();
  const [recentSongs, setRecentSongs] = useState([]);

  useEffect(() => {
    const storedSongs = localStorage.getItem('recentlyPlayed');
    if (storedSongs) {
      setRecentSongs(JSON.parse(storedSongs));
    }
  }, []);

  const handlePlaySong = (song) => {
    playSong(song);
  };

  return (
    <div className="w-full h-screen bg-black">
      <Toaster position="top-center" reverseOrder={false} />
      <div className="w-full bg-black opacity-90 justify-between px-3 fixed z-[99] backdrop-blur-xl flex items-center gap-3 sm:h-[7vh] h-[10vh]">
        <div className="flex items-center gap-3">
          <i
            onClick={() => navigate("/")}
            className="text-3xl cursor-pointer bg-cyan-300 square-full ri-arrow-left-line"
          ></i>
          <img className="w-[140px]" src="/logo3.jpg" alt="Logo" />
        </div>
      </div>

      {recentSongs.length > 0 ? (
        <div className="flex bg-gray-950 flex-col w-full">
          <div className="text-white p-10 pt-[15vh] pb-[30vh] sm:pt-[10vh] sm:pb-[35vh] sm:p-3 sm:gap-3 bg-blue-950 min-h-[60vh] overflow-y-auto">
            <h2 className="text-xl text-cyan-300 font-bold mb-4">Recently Played</h2>
            <div className="flex flex-wrap gap-5 justify-center">
              {recentSongs?.map((song, i) => (
                <div
                  key={i}
                  className="items-center justify-center relative hover:scale-95 sm:hover:scale-100 duration-150 w-[40%] flex mb-3 sm:mb-3 sm:w-full sm:flex sm:items-center sm:gap-3 rounded-md h-[10vw] sm:h-[15vh] cursor-pointer bg-gray-950 active:shadow-[0_0_20px_3px_cyan]"
                  onClick={() => handlePlaySong(song)}
                >
                  <div className="flex w-[80%] items-center">
                    <img
                      className="w-[10vw] h-[10vw] sm:h-[15vh] sm:w-[15vh] rounded-md"
                      src={song.image[2].url}
                      alt=""
                    />
                    <p className="pl-1 text-blue-400">{i + 1}</p>
                    <img
                      className={`absolute top-0 w-[8%] sm:w-[10%] rounded-md ${
                        isPlaying && currentSong?.id === song.id ? "block" : "hidden"
                      }`}
                      src={wavs}
                      alt=""
                    />
                    {isPlaying && currentSong?.id === song.id && (
                      <i
                        className={`absolute top-0 sm:h-[15vh] w-[10vw] h-full flex items-center justify-center text-5xl sm:w-[15vh] opacity-90 duration-300 rounded-md ${
                          isPlaying ? "ri-pause-circle-fill" : "ri-play-circle-fill"
                        }`}
                      ></i>
                    )}
                    <div className="ml-3 sm:ml-3 flex justify-center items-center gap-5 mt-2">
                      <div className="flex flex-col">
                        <h3
                          className={`text-sm sm:text-xs leading-none font-bold ${
                            isPlaying && currentSong?.id === song.id && "text-green-300"
                          }`}
                        >
                          {song.name}
                        </h3>
                        <h4 className="text-xs sm:text-[2.5vw] text-zinc-300">
                          {song.album.name}
                        </h4>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="absolute w-[25%] sm:w-[60%] left-1/2 top-1/2 -translate-y-1/2 -translate-x-1/2 cursor-pointer">
          <p className="text-base font-bold text-zinc-300">
            No recently played songs
          </p>
        </div>
      )}
    </div>
  );
};

export default RecentlyPlayed; 