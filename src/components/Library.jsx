import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBook, faMusic, faHeart, faHistory } from '@fortawesome/free-solid-svg-icons';
import { motion } from 'framer-motion';
import { Circ } from 'gsap/all';
import toast, { Toaster } from 'react-hot-toast';

const Library = () => {
  const navigate = useNavigate();
  const [recentlyPlayed, setRecentlyPlayed] = useState([]);
  const [favoriteArtists, setFavoriteArtists] = useState([]);
  const [favoriteAlbums, setFavoriteAlbums] = useState([]);

  useEffect(() => {
    // Load recently played songs from localStorage
    const recentSongs = JSON.parse(localStorage.getItem('recentlyPlayed')) || [];
    setRecentlyPlayed(recentSongs);

    // Load favorite artists and albums from localStorage
    const artists = JSON.parse(localStorage.getItem('favoriteArtists')) || [];
    const albums = JSON.parse(localStorage.getItem('favoriteAlbums')) || [];
    setFavoriteArtists(artists);
    setFavoriteAlbums(albums);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.7 }}
      className="w-full h-screen bg-#010820-700"
    >
      <Toaster position="top-center" reverseOrder={false} />
      <div className="w-full fixed z-[99] backdrop-solid-xl flex items-center gap-3 sm:h-[7vh] h-[10vh]">
        <i
          onClick={() => navigate(-1)}
          className="text-3xl cursor-pointer ml-5 bg-blue-500 square-full ri-arrow-left-line"
        ></i>
        <h1 className="text-xl text-blue-800 font-black">Library</h1>
      </div>

      <div className="pt-[10vh] pb-[30vh] overflow-y-auto h-[90vh]">
        {/* Recently Played Section */}
        <div className="p-5">
          <h2 className="text-xl text-sky-600 mb-4 flex items-center gap-2">
            <FontAwesomeIcon icon={faHistory} /> Recently Played
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-1 gap-4">
            {recentlyPlayed.map((song, index) => (
              <motion.div
                key={index}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="bg-black-600 p-3 rounded-lg flex items-center gap-3 cursor-pointer hover:bg-slate-500"
                onClick={() => navigate(`/songs/details/${song.id}`)}
              >
                <img
                  src={song.image[2]?.url || '/default-album.jpg'}
                  alt={song.name}
                  className="w-16 h-16 rounded-md"
                />
                <div>
                  <h3 className="text-white font-semibold">{song.name}</h3>
                  <p className="text-gray-300 text-sm">{song.primaryArtists}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Favorite Artists Section */}
        <div className="p-5">
          <h2 className="text-xl text-sky-600 mb-4 flex items-center gap-2">
            <FontAwesomeIcon icon={faHeart} /> Favorite Artists
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-1 gap-4">
            {favoriteArtists.map((artist, index) => (
              <motion.div
                key={index}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="bg-slate-600 p-3 rounded-lg flex items-center gap-3 cursor-pointer hover:bg-slate-500"
                onClick={() => navigate(`/artists/details/${artist.id}`)}
              >
                <img
                  src={artist.image[2]?.url || '/default-artist.jpg'}
                  alt={artist.name}
                  className="w-16 h-16 rounded-full"
                />
                <div>
                  <h3 className="text-white font-semibold">{artist.name}</h3>
                  <p className="text-gray-300 text-sm">{artist.followerCount} followers</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Library; 