import React, { useState, useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faPlay, 
  faPause, 
  faStepBackward, 
  faStepForward,
  faVolumeUp,
  faVolumeMute,
  faRandom,
  faSyncAlt,
  faHeart,
  faComment,
  faMicrophone,
  faTimes
} from '@fortawesome/free-solid-svg-icons';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { likesApi } from '../api/likesApi';
import { commentsApi } from '../api/commentsApi';

const API_BASE_URL = "https://jiosavan-api-with-playlist.vercel.app/api";

const PersistentAudioPlayer = () => {
  const {
    currentSong,
    isPlaying,
    volume,
    isMuted,
    seekTime,
    duration,
    isShuffle,
    isRepeat,
    togglePlayPause,
    handleVolumeChange,
    toggleMute,
    handleSeek,
    handleNext,
    handlePrevious,
    formatTime,
    setIsShuffle,
    setIsRepeat,
    playSong
  } = useAudioPlayer();

  const navigate = useNavigate();
  const [showCommentInput, setShowCommentInput] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [comments, setComments] = useState([]);
  const [isLiked, setIsLiked] = useState(false);
  const [showLyrics, setShowLyrics] = useState(false);
  const [lyrics, setLyrics] = useState('');
  const [isLoadingLyrics, setIsLoadingLyrics] = useState(false);
  const [parsedLyrics, setParsedLyrics] = useState([]);
  const [currentLyricIndex, setCurrentLyricIndex] = useState(0);
  const lyricsRef = useRef(null);
  const [showAlbumModal, setShowAlbumModal] = useState(false);
  const [suggestedSongs, setSuggestedSongs] = useState([]);
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const audioRef = useRef(null);

  // Load comments and liked status from API
  useEffect(() => {
    const loadComments = async () => {
      if (currentSong) {
        try {
          const response = await commentsApi.getSongComments(currentSong.id);
          setComments(response.data.comments || []);
        } catch (error) {
          console.error('Error loading comments:', error);
          setComments([]);
        }
      }
    };
    loadComments();
  }, [currentSong]);

  useEffect(() => {
    const checkLikeStatus = async () => {
      if (currentSong) {
        try {
          const response = await likesApi.checkLike(currentSong.id);
          setIsLiked(response.data.isLiked);
        } catch (error) {
          console.error('Error checking like status:', error);
          setIsLiked(false);
        }
      }
    };
    checkLikeStatus();
  }, [currentSong]);


  // Parse lyrics into lines when lyrics are loaded
  useEffect(() => {
    if (lyrics) {
      const lines = lyrics.split('\n').filter(line => line.trim());
      setParsedLyrics(lines);
      setCurrentLyricIndex(0);
    }
  }, [lyrics]);

  // Update highlighted line based on song progress
  useEffect(() => {
    if (!isPlaying || !showLyrics || !parsedLyrics.length) return;

    const interval = setInterval(() => {
      if (seekTime && duration) {
        // Calculate which line to highlight based on song progress
        const progress = seekTime / duration;
        const newIndex = Math.min(
          Math.floor(progress * parsedLyrics.length),
          parsedLyrics.length - 1
        );

        // Always update the current index to ensure highlighting changes
        setCurrentLyricIndex(newIndex);
        
        // Scroll the highlighted line into view
        if (lyricsRef.current) {
          const elements = lyricsRef.current.getElementsByClassName('lyric-line');
          if (elements[newIndex]) {
            elements[newIndex].scrollIntoView({ 
              behavior: 'smooth', 
              block: 'center' 
            });
          }
        }
      }
    }, 100); // Update more frequently for smoother highlighting

    return () => clearInterval(interval);
  }, [isPlaying, showLyrics, parsedLyrics, seekTime, duration]);

  // Reset current lyric index when song changes
  useEffect(() => {
    setCurrentLyricIndex(0);
  }, [currentSong]);

  const emitNotification = (message, type = 'info') => {
    const event = new CustomEvent('playerNotification', {
      detail: { message, type }
    });
    window.dispatchEvent(event);
  };

  const handleLike = async () => {
    if (!currentSong) return;

    try {
      if (isLiked) {
        // Remove from liked songs
        await likesApi.removeLike(currentSong.id);
        setIsLiked(false);
        emitNotification('Removed from favorites', 'success');
      } else {
        // Add to liked songs
        await likesApi.addLike(currentSong);
        setIsLiked(true);
        emitNotification('Added to favorites', 'success');
      }
    } catch (error) {
      console.error('Error handling like:', error);
      const message = error.response?.data?.message || 'Failed to update favorites';
      emitNotification(message, 'error');
    }
  };

  const handleAddComment = async () => {
    if (newComment.trim() && currentSong) {
      try {
        const response = await commentsApi.addComment(
          currentSong.id,
          newComment,
          currentSong.name,
          currentSong.primaryArtists
        );
        
        // Reload comments to get the new one
        const commentsResponse = await commentsApi.getSongComments(currentSong.id);
        setComments(commentsResponse.data.comments || []);
        
        setNewComment('');
        setShowCommentInput(false);
        emitNotification('Review added successfully!', 'success');
      } catch (error) {
        console.error('Error adding comment:', error);
        const message = error.response?.data?.message || 'Failed to add review';
        emitNotification(message, 'error');
      }
    }
  };

  const getCurrentSongComments = () => {
    // Comments are already filtered by songId from the API
    return comments;
  };

  // ✅ Step 1: List of known songs that work with lyrics.ovh (title only)
const lyricsSupportedSongs = [
  { title: "Shape of You", artist: "Ed Sheeran" },
  { title: "Let It Be", artist: "The Beatles" },
  { title: "Believer", artist: "Imagine Dragons" },
  { title: "Someone Like You", artist: "Adele" },
  { title: "Bohemian Rhapsody", artist: "Queen" },
  { title: "Perfect", artist: "Ed Sheeran" },
  { title: "Blinding Lights", artist: "The Weeknd" },
  { title: "Yesterday", artist: "The Beatles" },
  { title: "Hotel California", artist: "Eagles" },
  { title: "Hallelujah", artist: "Leonard Cohen" },
  { title: "Rolling in the Deep", artist: "Adele" },
  { title: "Wonderwall", artist: "Oasis" },
  { title: "Stairway to Heaven", artist: "Led Zeppelin" },
  { title: "Smells Like Teen Spirit", artist: "Nirvana" },
  { title: "Fix You", artist: "Coldplay" },
  { title: "Hey Jude", artist: "The Beatles" },
  { title: "In the End", artist: "Linkin Park" },
  { title: "Radioactive", artist: "Imagine Dragons" },
  {title: "I Wanna Be Yours",artist: "Arctic Monkeys"},
  { title: "Demons", artist: "Imagine Dragons" },
  { title: "Tum Hi Ho", artist: "Arijit Singh" },
  { title: "Tera Ban Jaunga", artist: "Akhil Sachdeva" },
  { title: "Kabira", artist: "Rekha Bhardwaj" },
  { title: "Kal Ho Naa Ho", artist: "Sonu Nigam" },
  { title: "Counting Stars", artist: "OneRepublic" },
  { title: "Samajavaragamana", artist: "Sid Sriram" },
  { title: "Inkem Inkem Inkem Kaavaale", artist: "Sid Sriram" }, 
  { title: "Nee Kallalona", artist: "SPB" },
];

// 🔧 Helper to sanitize title
const sanitize = (text) =>
  text
    .replace(/ *\([^)]*\) */g, '')
    .replace(/ feat\..*/i, '')
    .replace(/&/g, 'and')
    .split(',')[0]
    .trim()
    .toLowerCase();

// 🎵 Fetch lyrics using title only
const fetchLyrics = async () => {
  if (!currentSong) return;

  setShowLyrics(true);
  setIsLoadingLyrics(true);
  setCurrentLyricIndex(0);

  const currentTitle = sanitize(currentSong.name);

  // ✅ Step 2: Check if current song title is in the known list
  const matchedSong = lyricsSupportedSongs.find(
    (song) => sanitize(song.title) === currentTitle
  );

  if (!matchedSong) {
    setLyrics('Lyrics not available for this song.');
    emitNotification('Lyrics not found', 'error');
    setIsLoadingLyrics(false);
    return;
  }

  try {
    // ✅ Step 3: Fetch lyrics from lyrics.ovh using matched song data
    const response = await axios.get(
      `https://api.lyrics.ovh/v1/${encodeURIComponent(matchedSong.artist)}/${encodeURIComponent(matchedSong.title)}`
    );

    if (response.data && response.data.lyrics) {
      setLyrics(response.data.lyrics);
    } else {
      setLyrics('Lyrics not available for this song.');
      emitNotification('Lyrics not found', 'error');
    }
  } catch (error) {
    console.error('Error fetching lyrics:', error);
    setLyrics('Lyrics not available for this song.');
    emitNotification('Failed to fetch lyrics', 'error');
  } finally {
    setIsLoadingLyrics(false);
  }
};

// Modify the fetchSuggestedSongs function
const fetchSuggestedSongs = async (songId) => {
  try {
    console.log('Fetching suggestions for song:', songId);
    const response = await axios.get(`${API_BASE_URL}/songs/${songId}/suggestions`);
    if (response.data && response.data.data) {
      console.log('Received suggested songs:', response.data.data);
      // Filter out the current song from suggestions
      const filteredSuggestions = response.data.data.filter(song => song.id !== currentSong.id);
      setSuggestedSongs(filteredSuggestions);
      setCurrentSongIndex(0); // Reset index when new suggestions are loaded
      
      // Update the playlist in the AudioPlayerContext
      if (filteredSuggestions.length > 0) {
        // Don't change the current song, just update the playlist
        playSong(currentSong, filteredSuggestions, 0);
      }
    }
  } catch (error) {
    console.error('Error fetching suggested songs:', error);
    // If there's an error, try to get suggestions from the current song's album
    try {
      const albumResponse = await axios.get(`${API_BASE_URL}/albums/${currentSong.album.id}/songs`);
      if (albumResponse.data && albumResponse.data.data) {
        const albumSongs = albumResponse.data.data.filter(song => song.id !== currentSong.id);
        console.log('Using album songs as suggestions:', albumSongs);
        setSuggestedSongs(albumSongs);
        setCurrentSongIndex(0); // Reset index when new suggestions are loaded
        
        // Update the playlist in the AudioPlayerContext
        if (albumSongs.length > 0) {
          // Don't change the current song, just update the playlist
          playSong(currentSong, albumSongs, 0);
        }
      }
    } catch (albumError) {
      console.error('Error fetching album songs:', albumError);
    }
  }
};

// Add useEffect to handle song changes
useEffect(() => {
  if (currentSong && currentSong.id) {
    console.log('Current song changed, fetching new suggestions');
    fetchSuggestedSongs(currentSong.id);
  }
}, [currentSong]);

// Add useEffect to handle audio ended event
useEffect(() => {
  if (audioRef.current) {
    const handleAudioEnded = () => {
      console.log('Audio ended event triggered');
      handleSongEnd();
    };
    
    audioRef.current.addEventListener('ended', handleAudioEnded);
    
    return () => {
      if (audioRef.current) {
        audioRef.current.removeEventListener('ended', handleAudioEnded);
      }
    };
  }
}, [suggestedSongs, currentSongIndex]);

// Modify the handleSongEnd function
const handleSongEnd = () => {
  console.log('Song ended, checking for next song');
  if (suggestedSongs && suggestedSongs.length > 0) {
    console.log('Playing next suggested song');
    const nextSong = suggestedSongs[currentSongIndex % suggestedSongs.length];
    console.log('Next song to play:', nextSong.name);
    // Pass the suggested songs as the playlist and set the current index
    playSong(nextSong, suggestedSongs, currentSongIndex);
    setCurrentSongIndex(prev => (prev + 1) % suggestedSongs.length);
  } else {
    console.log('No suggested songs available');
    handleNext();
  }
};

  if (!currentSong) return null;

  return (
    <>
      <div className="music-player-bar bg-black  backdrop-blur-xl opacity-90">
        <div className="player-left">
          <div className="flex items-center gap-4">
            <img
              src={currentSong?.image[2].url}
              alt={currentSong?.name}
              className="w-16 h-16 rounded-md cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => setShowAlbumModal(true)}
            />
            <div className="song-info flex flex-col">
              <p className="text-cyan-300 font-semibold text-sm truncate max-w-[200px]">{currentSong.name}</p>
              <p className="text-gray-400 text-xs truncate max-w-[200px]">{currentSong.primaryArtists}</p>
            </div>
          </div>
        </div>

        <div className="player-center">
          <div className="player-controls">
            <button onClick={() => setIsShuffle(!isShuffle)}>
              <FontAwesomeIcon 
                icon={faRandom} 
                className={`text-xl ${isShuffle ? 'text-cyan-300' : 'text-gray-400'}`}
              />
            </button>
            <button onClick={handlePrevious}>
              <FontAwesomeIcon icon={faStepBackward} className="text-xl text-cyan-300" />
            </button>
            <button onClick={togglePlayPause} className="play-pause-btn">
              <FontAwesomeIcon 
                icon={isPlaying ? faPause : faPlay} 
                className="text-2xl text-cyan-300"
              />
            </button>
            <button onClick={handleNext}>
              <FontAwesomeIcon icon={faStepForward} className="text-xl text-cyan-300" />
            </button>
            <button onClick={() => setIsRepeat(!isRepeat)}>
              <FontAwesomeIcon 
                icon={faSyncAlt} 
                className={`text-xl ${isRepeat ? 'text-cyan-300' : 'text-gray-400'}`}
              />
            </button>
            <button onClick={fetchLyrics} disabled={isLoadingLyrics}>
              <FontAwesomeIcon 
                icon={faMicrophone} 
                className={`text-xl ${isLoadingLyrics ? 'text-gray-400' : 'text-gray-400 hover:text-cyan-300'}`}
              />
            </button>
          </div>

          <div className="player-progress text-cyan-300">
            <span className="time-display text-cyan-300">{formatTime(seekTime)}</span>
            <input
              type="range"
              min="0"
              max={duration}
              value={seekTime}
              onChange={handleSeek}
              className="progress-bar"
            />
            <span className="time-display text-cyan-300">{formatTime(duration)}</span>
          </div>
        </div>

        <div className="player-right">
          <div className="flex items-center space-x-4">
            <button onClick={handleLike} className="like-button">
              <FontAwesomeIcon 
                icon={faHeart} 
                className={`text-xl ${isLiked ? 'text-pink-500' : 'text-white-400 hover:text-cyan-300'}`}
              />
            </button>
            <button onClick={() => setShowCommentInput(true)} className="comment-button">
              <FontAwesomeIcon 
                icon={faComment} 
                className="text-xl text-white-400 hover:text-cyan-300"
              />
            </button>
            <button onClick={toggleMute}>
              <FontAwesomeIcon 
                icon={isMuted ? faVolumeMute : faVolumeUp} 
                className="text-xl text-cyan-300"
              />
            </button>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={volume * 100}
              onChange={handleVolumeChange}
              className="volume-bar text-cyan-300"
            />
          </div>
        </div>
      </div>

      {/* Lyrics Display */}
      {showLyrics && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div className="bg-blue-950 bg-opacity-90 rounded-lg p-6 w-[800px] max-h-[75vh] overflow-y-auto shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-cyan-300 text-xl font-bold">Lyrics - {currentSong?.name}</h4>
              <button
                onClick={() => setShowLyrics(false)}
                className="text-gray-400 hover:text-cyan-300"
              >
                <FontAwesomeIcon icon={faTimes} size="lg" />
              </button>
            </div>
            {isLoadingLyrics ? (
              <div className="text-center text-gray-400 p-8">
                <div className="animate-pulse text-lg">Loading lyrics...</div>
              </div>
            ) : lyrics ? (
              <div 
                ref={lyricsRef}
                className="text-white text-base p-4 bg-black bg-opacity-30 rounded-lg"
              >
                {parsedLyrics.map((line, index) => (
                  <div 
                    key={index} 
                    className={`lyric-line py-1 px-2 rounded transition-colors duration-300 ${
                      index === currentLyricIndex 
                        ? 'bg-cyan-900 text-cyan-300 font-medium scale-105' 
                        : 'text-white opacity-70'
                    }`}
                  >
                    {line}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-400 p-8 bg-black bg-opacity-30 rounded-lg">
                <p className="text-lg">No lyrics available for this song.</p>
                <p className="text-sm mt-2">Try searching for the lyrics online.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Comment Input Modal */}
      {showCommentInput && (
        <div className="fixed inset-0 bg-blue opacity-90 flex items-center justify-center z-50">
          <div className="bg-blue-950 bg-opacity-90 p-6 rounded-lg w-96">
            <h3 className="text-cyan-300 text-xl mb-4">Add Review</h3>
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="w-full p-2 bg-black text-white rounded-lg mb-4"
                placeholder="Write your reviews..."
                rows="3"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowCommentInput(false)}
                className="px-4 py-2 bg-black-200 text-white rounded-lg hover:bg-cyan-300"
              >
                Cancel
              </button>
              <button
                onClick={handleAddComment}
                className="px-4 py-2 bg-black-200 text-white rounded-lg hover:bg-cyan-300"
              >
                Add Review
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Comments Display */}
      {currentSong && (
        <div className="fixed bottom-20 right-4 w-80 bg-blue-950 bg-opacity-90 rounded-lg p-4 max-h-60 overflow-y-auto">
          <h4 className="text-cyan-300 text-lg mb-2">Reviews</h4>
          {getCurrentSongComments().length > 0 ? (
            getCurrentSongComments().map(comment => (
              <div key={comment.id} className="mb-3 p-2 bg-black bg-opacity-30 rounded">
                <p className="text-white text-sm">{comment.text}</p>
                <p className="text-gray-400 text-xs mt-1">{comment.timestamp}</p>
              </div>
            ))
          ) : (
            <p className="text-gray-400 text-sm">No reviews yet</p>
          )}
        </div>
      )}

      {/* Add the album modal */}
      {showAlbumModal && currentSong && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={() => setShowAlbumModal(false)}>
          <div className="bg-slate-800 p-4 rounded-lg max-w-md w-full" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-white text-lg font-semibold">{currentSong.name}</h3>
              <button onClick={() => setShowAlbumModal(false)} className="text-white hover:text-gray-300">
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>
            <img 
              src={currentSong.image[2].url} 
              alt={currentSong.name}
              className="w-full h-auto rounded-lg"
            />
          </div>
        </div>
      )}

      {/* Modify the audio element */}
      <audio
        ref={audioRef}
        src={currentSong?.downloadUrl[4].url}
        onEnded={handleSongEnd}
        onTimeUpdate={(e) => {
          const audio = e.target;
          if (audio && typeof audio.currentTime === 'number') {
            // Create a synthetic event object with the correct structure
            const syntheticEvent = {
              target: {
                value: audio.currentTime
              }
            };
            handleSeek(syntheticEvent);
          }
        }}
        onLoadedMetadata={(e) => {
          const audio = e.target;
          if (audio && typeof audio.duration === 'number') {
            // Initialize the audio position
            audio.currentTime = 0;
            // Create a synthetic event object for initial seek
            const syntheticEvent = {
              target: {
                value: 0
              }
            };
            handleSeek(syntheticEvent);
          }
        }}
      />
    </>
  );
};

export default PersistentAudioPlayer; 