/* ============================================================
   ETCETERA  (the "Etcetera" page under Info)
   Three lists: Song of the day, Quotes, Lyrics.
   Newest first: put new entries at the TOP of each list.
   Every entry is a { ... } block followed by a comma. Anything left out is simply hidden.
   Replace this file on GitHub (same place as index.html) whenever you add something.

   What each kind holds (delete the // at the start of the lines to use them):

     songs: [
       // { date: "Dec 5, 2026 \u00b7 7:36 PM", title: "Song title", artist: "Artist", album: "Album name", cover: "images/etc/album-cover.jpg", note: "Optional line about it.", link: "https://open.spotify.com/..." },
     ],
     quotes: [
       // { date: "Dec 5, 2026 \u00b7 7:36 PM", text: "A line you love.", by: "Who said it" },
     ],
     lyrics: [
       // { date: "Dec 5, 2026 \u00b7 7:36 PM", text: "A line or two of lyrics\nsecond line goes here", song: "Song title", artist: "Artist", time: "1:23" },
     ],

   Album covers go in the images/etc/ folder (upload them next to your other images).
   ============================================================ */
window.ETC = {
  songs: [
    { date: "Dec 15, 2026 \u00b7 11:51 PM", title: "Live Long", artist: "J. Cole", album: "4 Your Eyez Only (10th Anniversary Edition)", cover: "images/etc/4-your-eyez-only-10th.jpg", note: "One of the previously unreleased songs on the anniversary edition, out December 11, 2026." },
  ],
  quotes: [
    { date: "Dec 15, 2026 \u00b7 11:51 PM", text: "Show me your thorns and I'll show you hands ready to bleed.", by: "Unknown" },
    { date: "Dec 14, 2026 \u00b7 9:18 PM", text: "Bend the architecture, make the world around you better.", by: "Unknown" },
    { date: "Dec 13, 2026 \u00b7 1:42 AM", text: "Watching you dancing up there, changing direction, you painting the sky with your hair.", by: "Quadeca, \u201cTexas Blue\u201d (feat. Kevin Abstract), Scrapyard (2024)" },
    { date: "Dec 12, 2026 \u00b7 4:07 PM", text: "You wasn't perfect, but you made life worth it.", by: "Kanye West, \u201cBlame Game\u201d (feat. John Legend), My Beautiful Dark Twisted Fantasy (2010)" },
    { date: "Dec 11, 2026 \u00b7 10:33 PM", text: "If nothing saves us from death, at least love should save us from life.", by: "Pablo Neruda (attributed)" },
  ],
  lyrics: [
    { date: "Dec 15, 2026 \u00b7 11:51 PM", text: "Bullet to your rose, then I watch your petals fold", song: "God Is Fair, Sexy Nasty (feat. Kendrick Lamar)", artist: "Mac Miller", album: "The Divine Feminine", year: "2016", cover: "images/etc/the-divine-feminine.jpg", time: "0:47-0:49, 2:07-2:09, 3:27-3:29", length: "8:42" },
  ]
};
