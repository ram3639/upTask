const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');

if (process.env.GOOGLE_CLIENT_ID) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL,
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          // Find existing user by Google OAuth ID
          let user = await User.findOne({ oauthId: profile.id });

          if (!user) {
            // Create new user on first login
            user = await User.create({
              oauthId: profile.id,
              email: profile.emails[0].value,
            });
            console.log(`[OK] New user created: ${user.email}`);
          }

          return done(null, user);
        } catch (error) {
          return done(error, null);
        }
      }
    )
  );
} else {
  console.log('[INFO] Google OAuth not configured, skipping Google Strategy.');
}

// Serialize/deserialize for session (minimal — we use JWT primarily)
passport.serializeUser((user, done) => done(null, user._id));
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

module.exports = passport;
