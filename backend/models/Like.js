const mongoose = require('mongoose');

const likeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  song: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Song',
    required: [true, 'Song ID is required']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  collection: process.env.COLLECTION_LIKES || 'likes',
  timestamps: true
});

// Create a compound index to ensure a user can only like a song once
likeSchema.index({ user: 1, song: 1 }, { unique: true });

// Add pre-save middleware to log creation
likeSchema.pre('save', function(next) {
  console.log('Creating new like:', {
    user: this.user,
    song: this.song
  });
  next();
});

// Add pre-remove middleware to log deletion
likeSchema.pre('remove', function(next) {
  console.log('Removing like:', {
    user: this.user,
    song: this.song
  });
  next();
});

const Like = mongoose.model('Like', likeSchema);

// Ensure indexes are created
Like.ensureIndexes()
  .then(() => console.log('Like model indexes ensured'))
  .catch(err => console.error('Error ensuring Like model indexes:', err));

module.exports = Like; 