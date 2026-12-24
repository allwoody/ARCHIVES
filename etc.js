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
   live: "2026-12-16T15:42:00-05:00"  optional: the entry stays hidden until that moment (Eastern time), then appears on its own.
   ============================================================ */
window.ETC = {
  // Record designs, by cover. style: marble (soft blended swirl), splatter (spots on a base), pinwheel (stripes),
  // half (two halves), clear (see-through tinted), chrome (mirror silver). colors: first is the base.
  // A cover not listed here gets a soft marble from its own colours automatically.
  vinyls: {
    "images/etc/coastal-grooves.jpg":       { style: "splatter", clear: true, colors: ["#f4f1ee", "#e98fb3", "#c45c86"] },
    "images/etc/a-stranger-to-you.jpg":     { style: "clear", colors: ["#a9c4bb"] },
    "images/etc/house-of-balloons.jpg":     { style: "marble", colors: ["#d9d6cf", "#2a2a2a", "#8a8781"] },
    "images/etc/scrapyard.jpg":             { style: "splatter", colors: ["#ecebe6", "#1e1e1e", "#6f6f6f"] },
    "images/etc/i-let-it-in.jpg":           { style: "splatter", clear: true, colors: ["#3a3530", "#e9b44c", "#f5d78a"] },
    "images/etc/iyrtitl.jpg":               { style: "half", colors: ["#f2f0ea", "#151515"] },
    "images/etc/bulldawg.jpg":              { style: "marble", colors: ["#5a3d26", "#c8873b", "#2a211a"] },
    "images/etc/internet-money-yes.jpg":    { style: "pinwheel", colors: ["#f1f0ec", "#141414"] },
    "images/etc/nwts.jpg":                  { style: "marble", colors: ["#5ba6e3", "#eef5fb", "#2f74c0"] },
    "images/etc/swimming.jpg":              { style: "clear", colors: ["#e9a9bd"] },
    "images/etc/so-far-gone.jpg":           { style: "splatter", colors: ["#141414", "#c4262e", "#f2f2f2"] },
    "images/etc/raoul.jpg":                 { style: "marble", colors: ["#d9c8a2", "#7a5536", "#efe3c6"] },
    "images/etc/wish-you-were-here.jpg":    { style: "half", colors: ["#e8742f", "#8fb4d4"] },
    "images/etc/dino.jpg":                  { style: "chrome", colors: ["#c9c9c9"] },
    "images/etc/biking.jpg":                { style: "marble", colors: ["#c9452b", "#e9a04a", "#3b2a20"] },
    "images/etc/debi-tirar.jpg":            { style: "splatter", colors: ["#4d7a3a", "#f2f2ee", "#9cc46a"] },
    "images/etc/4-your-eyez-only-10th.jpg": { style: "marble", colors: ["#e2e6e3", "#3d6e66", "#9fb5ad"] }
  },
  songs: [
    { date: "Jan 4, 2027 \u00b7 12:51 PM", live: "2027-01-04T12:51:00-05:00", title: "Sutphin Boulevard", track: "2", artist: "Blood Orange", album: "Coastal Grooves", cover: "images/etc/coastal-grooves.jpg" },
    { date: "Jan 3, 2027 \u00b7 7:23 PM", live: "2027-01-03T19:23:00-05:00", title: "Gifted Every Strength", track: "13", artist: "Loathe", album: "A Stranger to You", cover: "images/etc/a-stranger-to-you.jpg" },
    { date: "Jan 2, 2027 \u00b7 4:39 PM", live: "2027-01-02T16:39:00-05:00", title: "Wicked Games", track: "5", artist: "The Weeknd", album: "House of Balloons", cover: "images/etc/house-of-balloons.jpg" },
    { date: "Jan 1, 2027 \u00b7 10:54 PM", live: "2027-01-01T22:54:00-05:00", title: "Texas Blue (feat. Kevin Abstract)", track: "15", artist: "Quadeca", album: "Scrapyard", cover: "images/etc/scrapyard.jpg" },
    { date: "Dec 31, 2026 \u00b7 10:04 PM", live: "2026-12-31T22:04:00-05:00", title: "Screaming", track: "8", artist: "Loathe", album: "I Let It In and It Took Everything", cover: "images/etc/i-let-it-in.jpg" },
    { date: "Dec 30, 2026 \u00b7 6:58 PM", live: "2026-12-30T18:58:00-05:00", title: "Company", track: "14", artist: "Drake", album: "If You're Reading This It's Too Late", cover: "images/etc/iyrtitl.jpg" },
    { date: "Dec 29, 2026 \u00b7 8:03 PM", live: "2026-12-29T20:03:00-05:00", title: "BREAK TIME (feat. SMJ)", track: "7", artist: "Kenny Mason", album: "BULLDAWG", cover: "images/etc/bulldawg.jpg" },
    { date: "Dec 28, 2026 \u00b7 12:14 PM", live: "2026-12-28T12:14:00-05:00", title: "YES", track: "1", artist: "Internet Girl", album: "YES", cover: "images/etc/internet-money-yes.jpg" },
    { date: "Dec 27, 2026 \u00b7 10:27 AM", live: "2026-12-27T10:27:00-05:00", title: "Tuscan Leather", track: "1", artist: "Drake", album: "Nothing Was the Same", cover: "images/etc/nwts.jpg" },
    { date: "Dec 26, 2026 \u00b7 12:25 PM", live: "2026-12-26T12:25:00-05:00", title: "A La Carte", track: "2", artist: "Quadeca", album: "Scrapyard", cover: "images/etc/scrapyard.jpg" },
    { date: "Dec 25, 2026 \u00b7 9:52 AM", live: "2026-12-25T09:52:00-05:00", title: "Dunno", track: "10", artist: "Mac Miller", album: "Swimming", cover: "images/etc/swimming.jpg" },
    { date: "Dec 24, 2026 \u00b7 10:42 AM", live: "2026-12-24T10:42:00-05:00", title: "Houstatlantavegas", track: "2", artist: "Drake", album: "So Far Gone", cover: "images/etc/so-far-gone.jpg" },
    { date: "Dec 23, 2026 \u00b7 6:33 PM", live: "2026-12-23T18:33:00-05:00", title: "Until I Drown", track: "16", artist: "Tears for Fears", album: "Raoul and the Kings of Spain", cover: "images/etc/raoul.jpg" },
    { date: "Dec 22, 2026 \u00b7 4:20 PM", live: "2026-12-22T16:20:00-05:00", title: "Is It Really You?", track: "9", artist: "Loathe", album: "I Let It In and It Took Everything", cover: "images/etc/i-let-it-in.jpg" },
    { date: "Dec 21, 2026 \u00b7 10:06 AM", live: "2026-12-21T10:06:00-05:00", title: "BOUNCE WIT ME", track: "2", artist: "Kenny Mason", album: "BULLDAWG", cover: "images/etc/bulldawg.jpg" },
    { date: "Dec 20, 2026 \u00b7 12:16 PM", live: "2026-12-20T12:16:00-05:00", title: "Wish You Were Here", track: "4", artist: "Pink Floyd", album: "Wish You Were Here", cover: "images/etc/wish-you-were-here.jpg" },
    { date: "Dec 19, 2026 \u00b7 9:50 AM", live: "2026-12-19T09:50:00-05:00", title: "My Rifle, My Pony, and Me", track: "28", artist: "Dean Martin", album: "Dino: The Essential Dean Martin", cover: "images/etc/dino.jpg" },
    { date: "Dec 18, 2026 \u00b7 11:06 AM", live: "2026-12-18T11:06:00-05:00", title: "Biking (Solo)", track: "1", artist: "Frank Ocean", album: "Biking (Solo) - Single", cover: "images/etc/biking.jpg" },
    { date: "Dec 17, 2026 \u00b7 6:04 PM", live: "2026-12-17T18:04:00-05:00", title: "BAILE INoLVIDABLE", track: "3", artist: "Bad Bunny", album: "DeBÍ TiRAR MáS FOToS", cover: "images/etc/debi-tirar.jpg" },
    { date: "Dec 16, 2026 \u00b7 3:42 PM", live: "2026-12-16T15:42:00-05:00", title: "You & The 6", track: "15", artist: "Drake", album: "If You're Reading This It's Too Late", cover: "images/etc/iyrtitl.jpg" },
    { date: "Dec 15, 2026 \u00b7 11:51 PM", title: "Live Long", disc: "2", track: "3", artist: "J. Cole", album: "4 Your Eyez Only (10th Anniversary Edition)", cover: "images/etc/4-your-eyez-only-10th.jpg" },
  ],
  quotes: [
    { date: "Dec 21, 2026 \u00b7 2:41 AM", text: "Ain't it evil, to live backwards?", by: "Unknown" },
    { date: "Dec 21, 2026 \u00b7 2:41 AM", text: "Seeking something missing\nmissing something left behind", by: "Unknown" },
    { date: "Dec 21, 2026 \u00b7 2:41 AM", text: "The devil pulls the strings which make us dance", by: "Charles Baudelaire, “To the Reader” (Les Fleurs du mal)" },
    { date: "Dec 21, 2026 \u00b7 2:41 AM", text: "Everywhere everything but in between", by: "Unknown" },
    { date: "Dec 21, 2026 \u00b7 2:41 AM", text: "Find what you love and let it destroy you", by: "Charles Bukowski (attributed)" },
    { date: "Dec 21, 2026 \u00b7 2:41 AM", text: "His mercy prevails over his greed", by: "Unknown" },
    { date: "Dec 21, 2026 \u00b7 2:41 AM", text: "You have turned your heart into a museum of people you've loved to keep alive inside you", by: "Unknown" },
    { date: "Dec 21, 2026 \u00b7 2:41 AM", text: "His flight was worth more than his death", by: "Unknown" },
    { date: "Dec 21, 2026 \u00b7 2:41 AM", text: "Where will you spend eternity?", by: "Unknown" },
    { date: "Dec 21, 2026 \u00b7 2:41 AM", text: "You didn't need someone to move mountains so instead I destroyed them all", by: "Unknown" },
    { date: "Dec 21, 2026 \u00b7 2:41 AM", text: "The world passes by you, but you're still there", by: "Unknown" },
    { date: "Dec 21, 2026 \u00b7 2:41 AM", text: "Buy the truth, and sell it not", by: "Proverbs 23:23" },
    { date: "Dec 21, 2026 \u00b7 2:41 AM", text: "Meet your maker", by: "Unknown" },
    { date: "Dec 21, 2026 \u00b7 2:41 AM", text: "I must create more than I consume", by: "Unknown" },
    { date: "Dec 21, 2026 \u00b7 2:41 AM", text: "Why do you get to be happy in my story", by: "Unknown" },
    { date: "Dec 21, 2026 \u00b7 2:41 AM", text: "One last dance before the void consumes us", by: "Unknown" },
    { date: "Dec 21, 2026 \u00b7 2:41 AM", text: "My guilt will not purify me", by: "Unknown" },
    { date: "Dec 21, 2026 \u00b7 2:41 AM", text: "If you find yourself in the same season over and over, ask yourself, what am I not learning", by: "Unknown" },
    { date: "Dec 21, 2026 \u00b7 2:41 AM", text: "You are altogether beautiful, my darling; there is no flaw in you.", by: "Song of Solomon 4:7" },
    { date: "Dec 21, 2026 \u00b7 2:41 AM", text: "I've danced with ghosts", by: "Unknown" },
    { date: "Dec 21, 2026 \u00b7 2:41 AM", text: "Your name tastes like forever", by: "Unknown" },
    { date: "Dec 21, 2026 \u00b7 2:41 AM", text: "Increase your sacrifice or reduce your desire", by: "Unknown" },
    { date: "Dec 21, 2026 \u00b7 2:41 AM", text: "What if things don't work out, what if they do.", by: "Unknown" },
    { date: "Dec 21, 2026 \u00b7 2:41 AM", text: "Forgive yourself for not knowing earlier what only time could teach you", by: "Unknown" },
    { date: "Dec 21, 2026 \u00b7 2:41 AM", text: "I don't want to be this afraid of the dark", by: "Unknown" },
    { date: "Dec 21, 2026 \u00b7 2:41 AM", text: "To love is to experience, to experience is to live. Don't you want to live?", by: "Unknown" },
    { date: "Dec 21, 2026 \u00b7 2:41 AM", text: "If it's meant to be, it will be - and I forgive it all as it comes back to me", by: "Unknown" },
    { date: "Dec 15, 2026 \u00b7 11:51 PM", text: "Show me your thorns and I'll show you hands ready to bleed.", by: "Unknown" },
    { date: "Dec 14, 2026 \u00b7 9:18 PM", text: "Bend the architecture, make the world around you better.", by: "Unknown" },
    { date: "Dec 11, 2026 \u00b7 10:33 PM", text: "If nothing saves us from death, at least love should save us from life.", by: "Pablo Neruda (attributed)" },
  ],
  lyrics: [
    { date: "Dec 15, 2026 \u00b7 11:51 PM", text: "Bullet to your rose, then I watch your petals fold", song: "God Is Fair, Sexy Nasty (feat. Kendrick Lamar)", artist: "Mac Miller", album: "The Divine Feminine", year: "2016", cover: "images/etc/the-divine-feminine.jpg", time: "0:47-0:49, 2:07-2:09, 3:27-3:29", length: "8:42" },
    { date: "Dec 13, 2026 \u00b7 1:42 AM", text: "Watching you dancing up there, changing direction, you painting the sky with your hair", song: "Texas Blue (feat. Kevin Abstract)", artist: "Quadeca", album: "Scrapyard", year: "2024", cover: "images/etc/scrapyard.jpg", time: "2:25-2:34", length: "5:23" },
    { date: "Dec 12, 2026 \u00b7 4:07 PM", text: "You wasn't perfect, but you made life worth it", song: "Blame Game (feat. John Legend)", artist: "Kanye West", album: "My Beautiful Dark Twisted Fantasy", year: "2010", cover: "images/etc/mbdtf.jpg", time: "2:09-2:11", length: "7:49" },
    { date: "Dec 18, 2026 \u00b7 9:22 PM", text: "I went to Heaven, brought it back with me. I brought the Devil out to scrap with me.", song: "43", artist: "Kenny Mason", album: "Angelic Hoodrat: Supercut", year: "2021", cover: "images/etc/angelic-hoodrat-supercut.jpg", time: "1:09-1:13", length: "2:59" },
    { date: "Dec 21, 2026 \u00b7 2:03 AM", text: "I am all the days that you choose to ignore", song: "All I Need", artist: "Radiohead", album: "In Rainbows", year: "2007", cover: "images/etc/in-rainbows.jpg", time: "1:02-1:10", length: "3:48" },
  ],
  // Notes to self: locked. Entries are encrypted with the password (AES-GCM), so they can't be read from this file. Claude re-seals this when you add one.
  notes: {"salt":"j8rWv0a2pw2JWDjMXYaJrw==","iv":"/SsIZ739zp1RmdI7","data":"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"}
};
