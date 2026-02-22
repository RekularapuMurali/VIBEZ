import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBook, faMusic, faHeart, faHistory, faFileImport } from '@fortawesome/free-solid-svg-icons';
import { motion } from 'framer-motion';
import { Circ } from 'gsap/all';
import toast, { Toaster } from 'react-hot-toast';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import axios from 'axios';
import wavs from '/wavs.gif';

const Library = () => {
  const navigate = useNavigate();
  const { playSong, currentSong, isPlaying } = useAudioPlayer();
  const [recentlyPlayed, setRecentlyPlayed] = useState([]);
  const [suggestedSongs, setSuggestedSongs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [importedSongs, setImportedSongs] = useState([]);

  useEffect(() => {
    // Load recently played songs from localStorage and limit 
    const recentSongs = JSON.parse(localStorage.getItem('recentlyPlayed')) || [];
    const limitedRecentSongs = recentSongs.slice(0, 15);
    setRecentlyPlayed(limitedRecentSongs);
    // Update localStorage with limited songs
    localStorage.setItem('recentlyPlayed', JSON.stringify(limitedRecentSongs));

    // Load imported songs from localStorage
    const imported = JSON.parse(localStorage.getItem('importedSongs')) || [];
    setImportedSongs(imported);

    // Fetch suggested songs
    fetchSuggestedSongs();
  }, []);

  const fetchSuggestedSongs = async () => {
    try {
      setLoading(true);
      // Get a random song ID from recently played to fetch suggestions
      const recentSongs = JSON.parse(localStorage.getItem('recentlyPlayed')) || [];
      const randomSong = recentSongs[Math.floor(Math.random() * recentSongs.length)];
      
      if (randomSong) {
        const { data } = await axios.get(
          `https://jiosavan-api-with-playlist.vercel.app/api/songs/${randomSong.id}/suggestions?limit=20`
        );
        setSuggestedSongs(data?.data || []);
      } else {
        // If no recently played songs, fetch trending songs
        const { data } = await axios.get(
          'https://jiosavan-api-with-playlist.vercel.app/api/songs/trending?limit=20'
        );
        setSuggestedSongs(data?.data || []);
      }
    } catch (error) {
      console.error('Error fetching suggested songs:', error);
      toast.error('Failed to load suggested songs');
    } finally {
      setLoading(false);
    }
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.mp3,.m4a,.wav';
    input.multiple = true;
    input.onchange = async (e) => {
      const files = Array.from(e.target.files);
      const newSongs = [];

      for (const file of files) {
        if (file.type.startsWith('audio/')) {
          // Create a song object for audio files
          const songObject = {
            id: `audio-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            name: file.name.replace(/\.[^/.]+$/, ""),
            downloadUrl: [{ url: URL.createObjectURL(file) }],
            image: [{ url: '/default-album.jpg' }],
            artists: { primary: [{ name: 'Imported Audio' }] },
            album: { name: 'Imported Songs' }
          };
          newSongs.push(songObject);
        }
      }

      if (newSongs.length > 0) {
        const existingSongs = JSON.parse(localStorage.getItem('importedSongs')) || [];
        const uniqueNewSongs = newSongs.filter(newSong => 
          !existingSongs.some(existing => existing.id === newSong.id)
        );

        if (uniqueNewSongs.length > 0) {
          const updatedSongs = [...existingSongs, ...uniqueNewSongs];
          localStorage.setItem('importedSongs', JSON.stringify(updatedSongs));
          setImportedSongs(updatedSongs);
          toast.success(`Successfully imported ${uniqueNewSongs.length} songs`);
        } else {
          toast.error('No new songs to import');
        }
      } else {
        toast.error('No valid audio files found');
      }
    };
    input.click();
  };

  const handlePlaySong = (song) => {
    playSong(song);
    
    // Update recently played songs with limit of 20
    const updatedRecentSongs = [
      song,
      ...recentlyPlayed.filter(s => s.id !== song.id)
    ].slice(0, 20);
    
    setRecentlyPlayed(updatedRecentSongs);
    localStorage.setItem('recentlyPlayed', JSON.stringify(updatedRecentSongs));
  };

  const handleRemoveImportedSong = (songId) => {
    const updatedSongs = importedSongs.filter(song => song.id !== songId);
    setImportedSongs(updatedSongs);
    localStorage.setItem('importedSongs', JSON.stringify(updatedSongs));
    toast.success('Song removed successfully');
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.7 }}
      className="w-full h-screen bg-black"
    >
      <Toaster position="top-center" reverseOrder={false} />
      <div className="w-full bg-black fixed z-[99] backdrop-solid-xl flex items-center gap-3 sm:h-[7vh] h-[10vh]">
        <i
          onClick={() => navigate(-1)}
          className="text-3xl cursor-pointer ml-5 bg-cyan-300 square-full ri-arrow-left-line"
        ></i>
        <img className="w-[140px] rounded-full" src="/logo3.jpg" alt="Logo" />
        <button
          onClick={handleImport}
          className="ml-auto mr-5 bg-cyan-300 text-black px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-cyan-400 transition-colors"
        >
          <FontAwesomeIcon icon={faFileImport} />
          Import Songs
        </button>
      </div>

      <div className="pt-[10vh] pb-[30vh] bg-gray-950 overflow-y-auto h-[90vh]">
        <h1 className="text-4xl text-cyan-300 text-center font-black">Library</h1>

        {/* Imported Songs Section */}
        <div className="p-5">
          <h2 className="text-2xl text-cyan-300 mb-4 flex items-center gap-2">
            <FontAwesomeIcon icon={faHeart} /> Imported Songs
          </h2>
          {importedSongs.length === 0 ? (
            <div className="text-center text-gray-400">
              No imported songs yet. Click the Import Songs button to add some!
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-1 gap-4">
              {importedSongs.map((song, index) => (
                <motion.div
                  key={index}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className={`bg-[#0B2838] p-3 rounded-lg flex items-center gap-3 cursor-pointer hover:bg-[#020F14] ${
                    isPlaying && currentSong?.id === song.id ? 'bg-gray-900' : ''
                  }`}
                >
                  <div className="flex-1 flex items-center gap-3" onClick={() => handlePlaySong(song)}>
                    <img
                      src={song.image[0]?.url || '/default-album.jpg'}
                      alt={song.name}
                      className="w-16 h-16 rounded-md"
                    />
                    <div>
                      <h3 className={`text-white font-semibold ${
                        isPlaying && currentSong?.id === song.id ? 'text-green-400' : ''
                      }`}>{song.name}</h3>
                      <p className="text-gray-300 text-sm">
                        {song.artists?.primary?.map(artist => artist.name).join(", ") || 'Imported Audio'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveImportedSong(song.id);
                    }}
                    className="text-red-500 hover:text-red-400 p-2 rounded-full hover:bg-red-500/10 transition-colors"
                    title="Remove song"
                  >
                    <i className="ri-delete-bin-line text-xl"></i>
                  </button>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Recently Played Section */}
        <div className="p-5">
          <h2 className="text-2xl text-cyan-300 mb-4 flex items-center gap-2">
            <FontAwesomeIcon icon={faHistory} /> Recently Played
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-1 gap-4">
            {recentlyPlayed.map((song, index) => (
              <motion.div
                key={index}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className={`bg-[#0B2838] p-3 rounded-lg flex items-center gap-3 cursor-pointer hover:bg-[#020F14] ${
                  isPlaying && currentSong?.id === song.id ? 'bg-gray-900' : ''
                }`}
                onClick={() => handlePlaySong(song)}
              >
                <img
                  src={song.image[2]?.url || '/default-album.jpg'}
                  alt={song.name}
                  className="w-16 h-16 rounded-md"
                />
                <div>
                  <h3 className={`text-white font-semibold ${
                    isPlaying && currentSong?.id === song.id ? 'text-green-400' : ''
                  }`}>{song.name}</h3>
                  <p className="text-gray-300 text-sm">{song.primaryArtists}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Suggested Songs Section */}
        <div className="p-5">
          <h2 className="text-2xl text-cyan-300 mb-4 flex items-center gap-2">
            <FontAwesomeIcon icon={faMusic} /> Suggested Songs
          </h2>
          {loading ? (
            <div className="text-center text-white">Loading suggested songs...</div>
          ) : (
            <div className="flex flex-wrap gap-5 justify-center">
              {suggestedSongs.map((song, i) => (
                <div
                  key={i}
                  className="items-center justify-center relative hover:scale-95 sm:hover:scale-100 duration-150 w-[40%] flex mb-3 sm:mb-3 sm:w-full sm:flex sm:items-center sm:gap-3 rounded-md h-[10vw] sm:h-[15vh] cursor-pointer bg-gray-950 active:shadow-[0_0_20px_3px_cyan]"
                  style={{ backgroundColor: '#0B2838' }}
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
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default Library; 