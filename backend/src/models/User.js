const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'A user must have a name'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'A user must have an email'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/\S+@\S+\.\S+/, 'Please provide a valid email address']
    },
    password: {
      type: String,
      required: [true, 'A user must have a password'],
      minlength: [6, 'Password must be at least 6 characters long'],
      select: false
    },
    preferredLanguage: {
      type: String,
      enum: {
        values: ['English', 'Hindi', 'Punjabi'],
        message: 'Preferred language must be English, Hindi, or Punjabi'
      },
      default: 'English'
    },
    favoriteTrains: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Train'
      }
    ],
    recentSearches: [
      {
        type: String,
        trim: true
      }
    ],
    activeJourneys: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Train'
      }
    ],
    role: {
      type: String,
      enum: {
        values: ['user', 'admin'],
        message: 'Role must be user or admin'
      },
      default: 'user'
    }
  },
  {
    timestamps: true
  }
);

// Encrypt password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Instance method to compare password
userSchema.methods.comparePassword = async function(candidatePassword, userPassword) {
  return await bcrypt.compare(candidatePassword, userPassword);
};

const User = mongoose.model('User', userSchema);

module.exports = User;
