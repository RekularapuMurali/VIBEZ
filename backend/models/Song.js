const mongoose = require('mongoose');

const songSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  primaryArtists: {
    type: String,
    required: true
  },
  image: [{
    url: String
  }],
  downloadUrl: [{
    url: String
  }],
  album: {
    id: String,
    name: String
  },
  duration: Number,
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  comments: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    text: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  collection: process.env.COLLECTION_SONGS || 'songs'
});

const Song = mongoose.model('Song', songSchema);

module.exports = Song; 