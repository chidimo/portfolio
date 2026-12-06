// Only the deck maker talks to Google, so only it gets a Content-Security-Policy.
// Skipped in development, where Next needs eval and websockets for HMR.
const deckMakerCsp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://accounts.google.com https://apis.google.com",
  "style-src 'self' 'unsafe-inline' https://accounts.google.com",
  "img-src 'self' data: https://*.googleusercontent.com",
  "connect-src 'self' https://www.googleapis.com https://accounts.google.com",
  "frame-src https://accounts.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

module.exports = {
  reactStrictMode: true,
  async headers() {
    if (process.env.NODE_ENV !== "production") return [];
    return [
      {
        source: "/applications/flashcards/make",
        headers: [{ key: "Content-Security-Policy", value: deckMakerCsp }],
      },
    ];
  },
};
