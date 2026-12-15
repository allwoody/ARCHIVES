/* ============================================================
   EQUIPMENT  -  the gear shown on the Equipment page (Info > Equipment).
   Each item gets a rotating 3D model with its description underneath.
   The page fits every item on one screen, so just keep adding to the list.

   model:  "body"   a camera body        |  "lens"  a lens (standing up, front glass on top)
   For a lens:  dia = barrel width in mm, len = length in mm,
                shape = "tele" (long zoom) or "standard" (compact zoom), hood = true/false
   ============================================================ */
window.EQUIPMENT = [
  { name: "Sony A7 III", kind: "Camera body · E-mount",
    model: "body",
    desc: "Full-frame mirrorless body with a 24.2MP back-illuminated sensor, 693-point phase-detect autofocus, 5-axis in-body stabilization, 10 frames per second and 4K video. My main camera for sports and travel." },
  { name: "Sony 70-200mm", kind: "Telephoto zoom lens · E-mount",
    model: "lens", dia: 88, len: 200, shape: "tele", hood: true,
    desc: "The long lens: tight on the action from the sideline or the stands, with a smooth, compressed look that pulls players out of the background." },
  { name: "Sony 35-70mm", kind: "Standard zoom lens · E-mount",
    model: "lens", dia: 73, len: 90, shape: "standard", hood: false,
    desc: "Small and light, the walk-around zoom for everything closer: crowds, details, travel and anything that doesn't need the big glass." }
];
