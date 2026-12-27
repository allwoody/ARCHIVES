/* ============================================================
   EQUIPMENT  -  the gear shown on the Equipment page (Info > Equipment).
   Each item gets a rotating 3D model with its description underneath.
   The page fits every item on one screen, so just keep adding to the list.

   model:  "body"    a camera body
           "lens"    a lens  (spec: "gm70200", "gm2470" or "canon1635")
           "adapter" a lens adapter   |  "nd" a filter   |  "mic" a wireless mic system  |  "cage", "side", "top" the SmallRig cage and its handles  |  "mono" a monopod  |  "gimbal" a camera gimbal  |  "case" a hard case  |  "laptop" my MacBook (explode: true makes the case and laptop open on hover)
   group: "Camera bodies"                the heading the item is listed under (items with the same group sit in one row, in this order)
   explode: true + find: "words"   optional. Hovering the model takes it apart, with a pop-up "View products with this lens" that opens
                                   the Index filtered to photos whose lens contains those words. All three lenses have their insides built.
   (A new kind of item needs a new model built for it; ask and it gets added.)
   ============================================================ */
window.EQUIPMENT = [
  { name: "Sony A7 III", kind: "Camera body · E-mount",
    group: "Camera bodies", model: "body",
    desc: "Full-frame mirrorless body with a 24.2MP back-illuminated sensor, 693-point phase-detect autofocus, 5-axis in-body stabilization, 10 frames per second and 4K video. My main camera." },
  { name: "Sony FE 24-70mm F2.8 GM", kind: "Standard zoom lens · E-mount",
    group: "Lenses", model: "lens", spec: "gm2470", explode: true, find: "24-70mm GM",
    desc: "The everyday G Master zoom: a constant f/2.8 across the whole range, sharp from corner to corner, with an 82mm filter thread. It covers crowds, details, portraits and travel." },
  { name: "Sony FE 70-200mm F2.8 GM OSS", kind: "Telephoto zoom lens · E-mount",
    group: "Lenses", model: "lens", spec: "gm70200",
    explode: true, find: "70-200mm GM OSS",     // hover: the lens comes apart, with a link to the photos shot with it (find = what to search the Index for)
    desc: "The long lens: constant f/2.8 with optical stabilization and a 77mm filter thread. It brings the action in close from the sideline or the stands and melts the background away." },
  { name: "Canon EF 16-35mm f/2.8L II USM", kind: "Ultra-wide zoom lens · EF mount (adapted)",
    group: "Lenses", model: "lens", spec: "canon1635", explode: true, find: "16-35mm",
    desc: "A fast, wide L-series zoom with an ultrasonic focus motor and an 82mm filter thread, used on the Sony through the adapter. It is for big stadiums, landscapes and tight interiors." },
  { name: "Metabones EF-E Mount T", kind: "Smart lens adapter",
    group: "Lens attachments", model: "adapter",
    desc: "A smart adapter that lets Canon EF lenses mount on the Sony E-mount body, with electronic aperture control and autofocus passed through to the lens." },
  { name: "K&F Concept True Color Variable ND", kind: "Variable neutral-density filter",
    group: "Lens attachments", model: "nd",
    desc: "A variable ND filter that darkens the scene without shifting its color, so I can keep a wide aperture and a natural shutter speed for video in bright sunlight." },
  { name: "RØDE Wireless GO II", kind: "Dual wireless microphone system",
    group: "Audio", model: "mic",
    desc: "Two tiny clip-on transmitters, each with a furry wind screen, and a receiver that sits on the camera. Clean, cable-free audio for interviews and event video." },
  { name: "SmallRig Camera Cage for Sony A7 III", kind: "Camera cage · A7 III / A7R III",
    group: "Camera rig", model: "cage",
    desc: "A black aluminum cage that wraps the body and adds a rail of 1/4\"-20 mounting holes along the top and side, plus a cold shoe, so handles, monitors, lights and mics all have a place to attach." },
  { name: "SmallRig Side Handle", kind: "Cage handle · adjustable arm",
    group: "Camera rig", model: "side",
    desc: "A textured, leatherette-wrapped grip that bolts to the side of the cage on a sliding arm (36mm of adjustment), for steadier handheld shots. Its top plate has more threaded holes and a cold shoe." },
  { name: "SmallRig ARRI Locating Top Handle (Lite)", kind: "Cage top handle",
    group: "Camera rig", model: "top",
    desc: "A light top handle with an ARRI locating hole, a row of 1/4\"-20 holes, a cold shoe mount, a built-in hex wrench for the locking nut and a non-slip silicone grip." },
  { name: "DJI RS 4 Mini", kind: "3-axis camera gimbal stabilizer",
    group: "Support", model: "gimbal",
    desc: "A compact three-axis gimbal for mirrorless cameras and phones, with a 2kg (4.4lb) payload, automatic axis locks, a fine-tuning balance knob and a fold-out tripod base. It keeps handheld video smooth while walking and moving with the action." },
  { name: "Manfrotto MVMXPRO500 Monopod", kind: "Video monopod with fluid head",
    group: "Support", model: "mono",
    desc: "A four-section aluminum monopod with a fluid-drag video head, a pan bar, flip locks and a fold-out three-legged base. It keeps the camera steady for long events and pans smoothly. (The model shows the long middle shaft shortened.)" },
  { name: "Condition 1 Case #300 (G Metal Grey)", kind: "Hard case · padded dividers + lid organizer",
    group: "Cases", model: "case", explode: true,
    desc: "A TSA-compliant, carry-on-sized wheeled hard case in G Metal Grey. Interior 19.66\" x 11.18\" x 7.5\", exterior 21.84\" x 13.82\" x 9\", with a padded divider insert and an organizer in the lid. Hover to open it." },
  { name: "MacBook Pro 14\" (M5)", kind: "Laptop · Space Black",
    group: "Computer", model: "laptop", explode: true,
    desc: "My editing machine: the 14-inch MacBook Pro with the M5 chip in Space Black, in a clear hard shell covered in my stickers. Hover to open it." }
];
