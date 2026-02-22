import React, { useEffect, useRef, useState } from "react";
import { Link, Navigate, json, useNavigate } from "react-router-dom";
import logo from "/logo3.jpg";
import axios from "axios";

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
import  handleGenerateAudio  from "./../utils/audioUtils";
import  handleGenerateAudio2  from "./../utils/audioUtils2";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faHome, 
  faInfoCircle, 
  faUserPlus, 
  faSignInAlt,
  faBook,
  faHeart,
  faHeart as faHeartRegular,
  faFolder,
  faStar,
  faPhoneAlt,
  faQuestionCircle,
  faTools,
  faUserShield,
  faCopyright,
  faRandom,
  faStepBackward,
  faPlay,
  faStepForward,
  faSyncAlt,
  faMusic,
  faListUl,
  faPen,
  faComment,
  faVolumeUp,
  faExpand,
  faPause,
  faVolumeMute,
  faDownload,
  faRedo
} from '@fortawesome/free-solid-svg-icons';
import "../stylehomepage.css";
import { useAudioPlayer } from '../context/AudioPlayerContext';

const Home = () => {
  const navigate = useNavigate();
  const { playSong } = useAudioPlayer();
  const [home, sethome] = useState(null);
  const [language, setlanguage] = useState("hindi");
  const [details, setdetails] = useState([]);
  const [songlink, setsonglink] = useState([]);
  const [songlink2, setsonglink2] = useState([]);
  const [like, setlike] = useState(false);
  var [index, setindex] = useState("");
  var [index2, setindex2] = useState("");
  var [page, setpage] = useState(1);
  var [page2, setpage2] = useState(Math.floor(Math.random() * 50));
  const [audiocheck, setaudiocheck] = useState(true);
  const [suggSong, setsuggSong] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [likedSongs, setLikedSongs] = useState([]);
  const [showPhotoPopup, setShowPhotoPopup] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState('');
  const [isLiked, setIsLiked] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [comments, setComments] = useState([]);
  const [showCommentInput, setShowCommentInput] = useState(false);
  const [newComment, setNewComment] = useState('');

  // Load user data from sessionStorage when component mounts
  useEffect(() => {
    const userData = sessionStorage.getItem('currentUser');
    console.log('Raw user data from sessionStorage:', userData);
    if (userData) {
      const parsedUserData = JSON.parse(userData);
      console.log('Parsed user data:', parsedUserData);
      setCurrentUser(parsedUserData);
    }
  }, []);

  const options = [
    "hindi",
    "english",
    "punjabi",
    "gujarati",
    "rajasthani",
  ];

  const Gethome = async () => {
    detailsseter();
    try {
      const { data } = await axios.get(
        `https://jiosaavan-harsh-patel.vercel.app/modules?language=${language}`
      );
      sethome(data.data);
    } catch (error) {
      console.log("error", error);
    }
  };
  const Getdetails = async () => {
    try {
      const { data } = await axios.get(
        `https://jiosavan-api-with-playlist.vercel.app/api/search/songs?query=telugu&page=${
          language === "english" ? page : page2
        }&limit=20`
      );
      const newData = data.data.results.filter(
        (newItem) => !details.some((prevItem) => prevItem.id === newItem.id)
      );

      setdetails((prevState) => [...prevState, ...newData]);
    } catch (error) {
      console.log("error", error);
    }
  };

  function audioseter(i) {
    if (!details[i]) return;
    playSong(details[i], details, i);
  }

  function audioseter2(i) {
    if (!suggSong[i]) return;
    playSong(suggSong[i], suggSong, i);
  }

  function getRandomIds(ids, num) {
    let shuffled = ids.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, num);
  }

  function processLikedSongIds() {
    const likedSongs = JSON.parse(localStorage.getItem("likeData")) || [];

    const songIds = likedSongs.map((song) => song.id);

    const uniqueSongIds = Array.from(new Set(songIds));

    let selectedIds;

    if (uniqueSongIds.length <= 10) {
      selectedIds = uniqueSongIds;
    } else {
      selectedIds = getRandomIds(uniqueSongIds, 10);
    }

    localStorage.setItem("selectedSongIds", JSON.stringify(selectedIds));
    fetchAllSongs();
    return selectedIds;
  }

  const fetchAllSongs = async () => {
    const storedSelectedSongIds =
      JSON.parse(localStorage.getItem("selectedSongIds")) || [];

    const seenSongs = new Set();

    for (const id of storedSelectedSongIds) {
      try {
        const response = await axios.get(
          `https://jiosavan-api-with-playlist.vercel.app/api/songs/${id}/suggestions`
        );

        const newSongs = response.data.data.filter((song) => {
          if (seenSongs.has(song.id)) {
            return false;
          } else {
            seenSongs.add(song.id);
            return true;
          }
        });

        setsuggSong((prevState) => [...prevState, ...newSongs]);
      } catch (error) {
        console.error(`Error fetching data for ID ${id}:`, error);
      }
    }
  };

  function likeset(e) {
    var tf =
      localStorage.getItem("likeData") &&
      JSON.parse(localStorage.getItem("likeData")).some(
        (item) => item.id == e?.id
      );
    setlike(tf);
  }

  // Load comments from localStorage when component mounts
  useEffect(() => {
    const savedComments = localStorage.getItem('songComments');
    if (savedComments) {
      setComments(JSON.parse(savedComments));
    }
  }, []);

  // Load liked songs from localStorage when component mounts
  useEffect(() => {
    const savedLikedSongs = localStorage.getItem('likedSongs');
    if (savedLikedSongs) {
      setLikedSongs(JSON.parse(savedLikedSongs));
    }
  }, []);

  const handleLike = () => {
    if (!songlink[0]) return;

    try {
      // Store the complete song data from the API response
      const songData = songlink[0];

      // Get existing liked songs from localStorage
      const existingLikedSongs = JSON.parse(localStorage.getItem('likeData') || '[]');
      
      // Check if song is already liked
      const isAlreadyLiked = existingLikedSongs.some(song => song.id === songData.id);

      if (isAlreadyLiked) {
        // Remove from liked songs
        const updatedLikedSongs = existingLikedSongs.filter(song => song.id !== songData.id);
        localStorage.setItem('likeData', JSON.stringify(updatedLikedSongs));
        setLikedSongs(updatedLikedSongs);
        setIsLiked(false);
        toast.success('Removed from favorites');
      } else {
        // Add to liked songs
        const updatedLikedSongs = [...existingLikedSongs, songData];
        localStorage.setItem('likeData', JSON.stringify(updatedLikedSongs));
        setLikedSongs(updatedLikedSongs);
        setIsLiked(true);
        toast.success('Added to favorites');
      }

    } catch (error) {
      console.error('Error handling like:', error);
      toast.error('Failed to update favorites');
    }
  };

  useEffect(() => {
    const checkIfLiked = () => {
      if (!songlink[0]) return;

      try {
        const storedLikedSongs = JSON.parse(localStorage.getItem('likeData') || '[]');
        setIsLiked(storedLikedSongs.some(song => song.id === songlink[0].id));
      } catch (error) {
        console.error('Error checking liked status:', error);
      }
    };

    checkIfLiked();
  }, [songlink]);

  // Add useEffect to load liked songs when user logs in
  useEffect(() => {
    const loadLikedSongs = () => {
      try {
        const currentUser = JSON.parse(sessionStorage.getItem('currentUser'));
        if (currentUser) {
          const likedSongs = JSON.parse(localStorage.getItem('likedSongs') || '{}');
          const userLikedSongs = likedSongs[currentUser.email] || [];
          setLikedSongs(userLikedSongs);
        }
      } catch (error) {
        console.error('Error loading liked songs:', error);
      }
    };

    loadLikedSongs();
  }, []);

  const initializeMediaSession = () => {
    const isIOS = /(iPhone|iPod|iPad)/i.test(navigator.userAgent);

    if (!isIOS && "mediaSession" in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: songlink[0]?.name || "",
        artist: songlink[0]?.album?.name || "",
        artwork: [
          {
            src: songlink[0]?.image[2]?.url || "",
            sizes: "512x512",
            type: "image/jpeg",
          },
        ],
      });

      navigator.mediaSession.setActionHandler("play", function () {
        if (audioRef.current) {
          audioRef.current.play().catch((error) => {
            console.error("Play error:", error);
          });
        }
      });

      navigator.mediaSession.setActionHandler("pause", function () {
        if (audioRef.current) {
          audioRef.current.pause().catch((error) => {
            console.error("Pause error:", error);
          });
        }
      });

      navigator.mediaSession.setActionHandler("previoustrack", function () {
        pre();
      });

      navigator.mediaSession.setActionHandler("nexttrack", function () {
        next();
      });
    } else {
      console.warn("MediaSession API is not supported or the device is iOS.");
    }
  };

  const initializeMediaSession2 = () => {
    const isIOS = /(iPhone|iPod|iPad)/i.test(navigator.userAgent);

    if (!isIOS && "mediaSession" in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: songlink2[0]?.name || "",
        artist: songlink2[0]?.album?.name || "",
        artwork: [
          {
            src: songlink2[0]?.image[2]?.url || "",
            sizes: "512x512",
            type: "image/jpeg",
          },
        ],
      });

      navigator.mediaSession.setActionHandler("play", function () {
        if (audioRef.current) {
          audioRef.current.play().catch((error) => {
            console.error("Play error:", error);
          });
        }
      });

      navigator.mediaSession.setActionHandler("pause", function () {
        if (audioRef.current) {
          audioRef.current.pause().catch((error) => {
            console.error("Pause error:", error);
          });
        }
      });

      navigator.mediaSession.setActionHandler("previoustrack", function () {
        pre2();
      });

      navigator.mediaSession.setActionHandler("nexttrack", function () {
        next2();
      });
    } else {
      console.warn("MediaSession API is not supported or the device is iOS.");
    }
  };

  function next() {
    if (index < details.length - 1) {
      setindex(index++);
      audioseter(index);
    } else {
      setindex(0);
      setsonglink([details[0]]);
    }
  }
  function next2() {
    if (index2 < suggSong.length - 1) {
      setindex2(index2++);
      audioseter2(index2);
    } else {
      setindex2(0);
      setsonglink2([suggSong[0]]);
    }
  }

  function pre() {
    if (index > 0) {
      setindex(index--);
      audioseter(index);
    } else {
      setindex(details.length - 1);
      setsonglink([details[details.length - 1]]);
    }
  }
  function pre2() {
    if (index2 > 0) {
      setindex2(index2--);
      audioseter2(index2);
    } else {
      setindex2(suggSong.length - 1);
      setsonglink2([suggSong[suggSong.length - 1]]);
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
        success: `Song Downloaded ✅`,
        error: <b>Error downloading song.</b>,
      }
    );
  };

  function detailsseter() {
    setpage(1);
    setindex("");
    setindex2("");
    setsonglink([]);
    setsonglink2([]);
    setdetails([]);
    setsuggSong([]);
  }

  function seccall() {
    const intervalId = setInterval(() => {
      if (home === null) {
        Getartists();
      }
    }, 1000);
    return intervalId;
  }
  function seccall2() {
    const intervalId2 = setInterval(
      () => {
        if (details.length >= 0 && page < 20) {
          setpage2(Math.floor(Math.random() * 50));
          setpage(page + 1);
          Getdetails();
        }
      },
      page <= 2 ? 500 : 2000
    );
    return intervalId2;
  }

  useEffect(() => {
    var interval = seccall();
    return () => clearInterval(interval);
  }, [language, home]);

  useEffect(() => {
    Gethome();
  }, [language]);

  useEffect(() => {
    var interval2 = seccall2();

    return () => clearInterval(interval2);
  }, [details, page, language]);

  useEffect(() => {
    likeset(songlink[0]);
  }, [songlink]);

  useEffect(() => {
    likeset(songlink2[0]);
  }, [songlink2]);

  useEffect(() => {
    const isIOS = /(iPhone|iPod|iPad)/i.test(navigator.userAgent);

    if (!isIOS && songlink.length > 0) {
      audioRef.current.play();
      initializeMediaSession();
    }
  }, [songlink]);

  useEffect(() => {
    const isIOS = /(iPhone|iPod|iPad)/i.test(navigator.userAgent);

    if (!isIOS && songlink2.length > 0) {
      audioRef.current.play();
      initializeMediaSession2();
    }
  }, [songlink2]);

  useEffect(() => {
    processLikedSongIds();
  }, [language]);

  var title = songlink[0]?.name;
  document.title = `${title ? title : "THE ULTIMATE SONGS"}`;

  // Handle logout
  const handleLogout = () => {
    sessionStorage.removeItem('currentUser');
    setCurrentUser(null);
    navigate('/login');
  };

  const handleSearch = async (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    
    if (query.trim() === '') {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const { data } = await axios.get(
        `https://jiosavan-api-with-playlist.vercel.app/api/search/songs?query=${encodeURIComponent(query)}&page=1&limit=10`
      );
      
      // Process the search results to ensure they have the correct structure
      const processedResults = data.data.results.map(song => ({
        ...song,
        image: song.image || [
          { url: song.image_url || '' },
          { url: song.image_url || '' },
          { url: song.image_url || '' }
        ],
        downloadUrl: song.downloadUrl || [
          { url: song.download_url || '' },
          { url: song.download_url || '' },
          { url: song.download_url || '' },
          { url: song.download_url || '' },
          { url: song.download_url || '' }
        ]
      }));
      
      setSearchResults(processedResults);
    } catch (error) {
      console.error("Error searching songs:", error);
      toast.error("Failed to search songs");
    } finally {
      setIsSearching(false);
    }
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value) / 100;
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
    
    const volumePercent = Math.round(newVolume * 100);
    toast(`Volume: ${volumePercent}%`, {
      icon: volumePercent > 50 ? '🔊' : volumePercent > 0 ? '🔉' : '🔈',
      duration: 1000,
      style: {
        borderRadius: '10px',
        background: 'rgb(115 115 115)',
        color: '#fff',
      },
    });
    setIsMuted(newVolume === 0);
  };

  const toggleMute = () => {
    if (isMuted) {
      if (audioRef.current) {
        audioRef.current.volume = volume;
      }
      setIsMuted(false);
    } else {
      if (audioRef.current) {
        audioRef.current.volume = 0;
      }
      setIsMuted(true);
    }
  };

  const handleDownload = async (song) => {
    try {
      const response = await axios.get(
        `https://jiosavan-api-with-playlist.vercel.app/api/songs/${song.id}`
      );
      const downloadUrl = response.data.data[0].downloadUrl[4].link;
      
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `${song.name}.mp3`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success("Download started");
    } catch (error) {
      console.error("Error downloading song:", error);
      toast.error("Failed to download song");
    }
  };

  const handlePlayPause = (song) => {
    if (!song) return;
    
    // Get the correct download URL
    const downloadUrl = song.downloadUrl?.[4]?.link || song.download_url;
    if (!downloadUrl) {
      toast.error("No download URL available for this song");
      return;
    }

    if (currentSong?.id === song.id) {
      if (isPlaying) {
        audioRef.current?.pause();
      } else {
        audioRef.current?.play();
      }
      setIsPlaying(!isPlaying);
    } else {
      setCurrentSong(song);
      setIsPlaying(true);
      // Update the audio source
      if (audioRef.current) {
        audioRef.current.src = downloadUrl;
        audioRef.current.load();
        setTimeout(() => {
          audioRef.current?.play();
        }, 100);
      }
    }
  };

  const handleTimeUpdate = () => {
    if (!isSeeking && audioRef.current) {
      setSeekTime(audioRef.current.currentTime);
    }
  };

  const handleProgressClick = (e) => {
    const progressBar = e.currentTarget;
    const clickPosition = e.nativeEvent.offsetX;
    const progressBarWidth = progressBar.clientWidth;
    const seekTime = (clickPosition / progressBarWidth) * duration;
    
    audioRef.current.currentTime = seekTime;
    setCurrentTime(seekTime);
  };

  const formatTime = (time) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleNext = () => {
    if (!songlink[0]) return;
    
    const currentIndex = details.findIndex(song => song.id === songlink[0].id);
    let nextIndex;
    
    if (isShuffle) {
      nextIndex = Math.floor(Math.random() * details.length);
    } else {
      nextIndex = (currentIndex + 1) % details.length;
    }
    
    const nextSong = details[nextIndex];
    setindex(nextIndex);
    audioseter(nextIndex);
  };

  const handlePrevious = () => {
    if (!songlink[0]) return;
    
    const currentIndex = details.findIndex(song => song.id === songlink[0].id);
    let prevIndex;
    
    if (isShuffle) {
      prevIndex = Math.floor(Math.random() * details.length);
    } else {
      prevIndex = (currentIndex - 1 + details.length) % details.length;
    }
    
    const prevSong = details[prevIndex];
    setindex(prevIndex);
    audioseter(prevIndex);
  };

  const handleEnded = () => {
    if (isRepeat) {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
    } else {
      handleNext();
    }
  };

  const handlePhotoClick = (photoUrl) => {
    setSelectedPhoto(photoUrl);
    setShowPhotoPopup(true);
  };

  const handlePopupClose = () => {
    setShowPhotoPopup(false);
    setSelectedPhoto('');
  };

  useEffect(() => {
    const handleEscKey = (event) => {
      if (event.key === 'Escape') {
        handlePopupClose();
      }
    };

    window.addEventListener('keydown', handleEscKey);
    return () => {
      window.removeEventListener('keydown', handleEscKey);
    };
  }, []);

  const handleSeek = (e) => {
    const newTime = e.target.value;
    setSeekTime(newTime);
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
  };

  const handleSeekStart = () => {
    setIsSeeking(true);
  };

  const handleSeekEnd = () => {
    setIsSeeking(false);
  };

  const handleAddComment = () => {
    if (newComment.trim() && songlink[0]) {
      try {
        const comment = {
          id: Date.now(),
          songId: songlink[0].id,
          text: newComment,
          timestamp: new Date().toLocaleString(),
          songName: songlink[0].name,
          artistName: songlink[0].primaryArtists
        };

        // Get existing comments from localStorage
        const existingComments = JSON.parse(localStorage.getItem('songComments') || '[]');
        
        // Add new comment
        const updatedComments = [...existingComments, comment];
        
        // Save to localStorage
        localStorage.setItem('songComments', JSON.stringify(updatedComments));
        
        // Update state
        setComments(updatedComments);
        setNewComment('');
        setShowCommentInput(false);
        toast.success('Comment added successfully!');
      } catch (error) {
        console.error('Error adding comment:', error);
        toast.error('Failed to add comment');
      }
    }
  };

  const getCurrentSongComments = () => {
    return comments.filter(comment => comment.songId === songlink[0]?.id);
  };

  useEffect(() => {
    const handlePlayerNotification = (event) => {
      const { message, type } = event.detail;
      if (type === 'success') {
        toast.success(message);
      } else if (type === 'error') {
        toast.error(message);
      } else {
        toast(message);
      }
    };

    window.addEventListener('playerNotification', handlePlayerNotification);

    return () => {
      window.removeEventListener('playerNotification', handlePlayerNotification);
    };
  }, []);

  return (
    <div className="app">
      {/* Header with Navbar */}
      <header>
        <div className="logo">
          <img className="w-[180px] rounded-full" src="/logo3.jpg" alt="Logo" />
        </div>
        <nav className="nav-links">
          <Link to="/"><FontAwesomeIcon icon={faHome} /> Home</Link>
          <Link to="/about"><FontAwesomeIcon icon={faInfoCircle} /> About</Link>
          {currentUser ? (
            <>
              <span className="text-cyan-300 mr-2">
                Welcome, {currentUser.name || currentUser.username || currentUser.email || 'User'}
              </span>
              <button onClick={handleLogout} className="text-white hover:text-cyan-300">
                <FontAwesomeIcon icon={faSignInAlt} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/signup"><FontAwesomeIcon icon={faUserPlus} /> Sign Up</Link>
              <Link to="/login"><FontAwesomeIcon icon={faSignInAlt} /> Login</Link>
            </>
          )}
        </nav>
      </header>

      {/* Sidebar Section */}
      <div className="sidebar">
        <div className="sidebar-content">
          <ul className="top-links">
            <li>
              <Link to="/library">
                <span className="icon"><FontAwesomeIcon icon={faBook} /></span> Library
              </Link>
            </li>
            <li>
              <Link to="/likes">
                <span className="icon"><FontAwesomeIcon icon={faHeart} /></span> Liked
              </Link>
            </li>
            <li>
              <Link to="/playlist">
                <span className="icon"><FontAwesomeIcon icon={faFolder} /></span> Playlist
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content ">
        <div className="search-bar-container bg-black-900 rounded-full">
          <input
            type="text"
            value={searchQuery}
            onChange={handleSearch}
            placeholder="🔎 Search songs, artists, albums..."
            className="search-input"
          />
          {isSearching && (
            <div className="search-loading">
              <div className="spinner"></div>
            </div>
          )}
        </div>

        {/* Search Results Section */}
        {searchQuery && (
          <div className="search-results-container">
            <h2 className="search-results-title text-cyan-300">Search Results</h2>
            {searchResults.length > 0 ? (
              <div className="search-results-grid">
                {searchResults.map((song, index) => (
                  <div 
                    key={song.id} 
                    className="search-result-item"
                    onClick={() => {
                      if (!details.some(s => s.id === song.id)) {
                        setdetails(prev => [...prev, song]);
                      }
                      const songIndex = details.findIndex(s => s.id === song.id);
                      if (songIndex !== -1) {
                        audioseter(songIndex);
                      }
                    }}
                  >
                    <img 
                      src={song.image[2]?.url || song.image_url || '/default-album.jpg'} 
                      alt={song.name}
                      className="search-result-image"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePhotoClick(song.image[2]?.url || song.image_url);
                      }}
                      onError={(e) => {
                        e.target.src = '/default-album.jpg';
                      }}
                    />
                    <div className="search-result-info">
                      <h3 className="search-result-title">{song.name}</h3>
                      <p className="search-result-artist">{song.primaryArtists || song.artist}</p>
                    </div>
                    <div className="search-result-actions">
                      <button 
                        className={`like-button ${likedSongs.some(s => s.id === song.id) ? 'liked' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleLike(song);
                        }}
                      >
                        <FontAwesomeIcon icon={faHeart} />
                      </button>
                      <button 
                        className="download-button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDownload(song);
                        }}
                      >
                        <FontAwesomeIcon icon={faDownload} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : !isSearching ? (
              <div className="no-results">
                <p>No results found for "{searchQuery}"</p>
              </div>
            ) : null}
          </div>
        )}

        {/* Main Content - Only show when not searching */}
        {!searchQuery && (
          <div className="album-grid text-sky-200">
            {details.map((song, i) => (
              <div 
                key={i} 
                className="album" 
                onClick={() => audioseter(i)}
              >
                <img 
                  src={song.image[2].url} 
                  alt={song.name}
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePhotoClick(song.image[2].url);
                  }}
                />
                <div className="album-name">{song.name}</div>
              </div>
            ))}
          </div>
        )}

        {/* Photo Popup */}
        {showPhotoPopup && (
          <div className="album-photo-popup" onClick={handlePopupClose}>
            <img src={selectedPhoto} alt="Album Art" />
          </div>
        )}

        {/* Comment Input Modal */}
        {showCommentInput && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-slate-800 p-6 rounded-lg w-96">
              <h3 className="text-white text-xl mb-4">Add Comment</h3>
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="w-full p-2 bg-slate-700 text-white rounded-lg mb-4"
                placeholder="Write your comment..."
                rows="3"
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowCommentInput(false)}
                  className="px-4 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-500"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddComment}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                >
                  Add Comment
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Comments Display */}
        {songlink[0] && (
          <div className="fixed bottom-20 right-4 w-80 bg-slate-800 rounded-lg p-4 max-h-60 overflow-y-auto">
            <h4 className="text-white text-lg mb-2">Comments</h4>
            {getCurrentSongComments().length > 0 ? (
              getCurrentSongComments().map(comment => (
                <div key={comment.id} className="mb-3 p-2 bg-Blue-700 rounded">
                  <p className="text-white text-sm">{comment.text}</p>
                  <p className="text-gray-400 text-xs mt-1">{comment.timestamp}</p>
                </div>
              ))
            ) : (
              <p className="text-gray-400 text-sm">No comments yet</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
