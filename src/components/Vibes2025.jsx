import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMusic, faPlay, faPause } from '@fortawesome/free-solid-svg-icons';
import { motion } from 'framer-motion';
import { Circ } from 'gsap/all';
import toast, { Toaster } from 'react-hot-toast';

const Vibes2025 = () => {
  const navigate = useNavigate();
  const [songs, setSongs] = useState([]);
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = React.useRef(null);

  useEffect(() => {
    fetchSongs();
  }, []);

  const fetchSongs = async () => {
    try {
      const { data } = await axios.get(
        'https://jiosavan-api-with-playlist.vercel.app/api/search/songs?query=2025&page=1&limit=20'
      );
      setSongs(data.data.results);
    } catch (error) {
      console.error('Error fetching songs:', error);
      toast.error('Failed to fetch songs');
    }
  };

  const handlePlayPause = (song) => {
    if (currentSong?.id === song.id) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    } else {
      setCurrentSong(song);
      setIsPlaying(true);
      // Set the audio source
      if (audioRef.current) {
        audioRef.current.src = song.downloadUrl[4].url;
        audioRef.current.play();
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.7 }}
      className="w-full h-screen bg-slate-700"
    >
      <Toaster position="top-center" reverseOrder={false} />
      <div className="w-full fixed z-[99] backdrop-blur-xl flex items-center gap-3 sm:h-[7vh] h-[10vh]">
        <i
          onClick={() => navigate(-1)}
          className="text-3xl cursor-pointer ml-5 bg-green-500 rounded-full ri-arrow-left-line"
        ></i>
        <h1 className="text-xl text-zinc-300 font-black">2025 Vibes</h1>
      </div>

      <div className="pt-[10vh] pb-[30vh] overflow-y-auto h-[90vh]">
        <div className="p-5">
          <div className="grid grid-cols-2 sm:grid-cols-1 gap-4">
            {songs.map((song, index) => (
              <motion.div
                key={index}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="bg-slate-600 p-3 rounded-lg flex items-center gap-3 cursor-pointer hover:bg-slate-500"
                onClick={() => handlePlayPause(song)}
              >
                <div className="relative">
                  <img
                    src={song.image[2]?.url || '/default-album.jpg'}
                    alt={song.name}
                    className="w-16 h-16 rounded-md"
                  />
                  {currentSong?.id === song.id && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-md">
                      <FontAwesomeIcon
                        icon={isPlaying ? faPause : faPlay}
                        className="text-white text-xl"
                      />
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="text-white font-semibold">{song.name}</h3>
                  <p className="text-gray-300 text-sm">{song.primaryArtists}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Audio Player */}
      <audio ref={audioRef} />
    </motion.div>
  );
};

export default Vibes2025; 