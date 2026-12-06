// Every spoken line in the game. Mara remembers what Pip has done: each of her
// answers reads the world's flags, so the same hotspot says something new after
// every step of the puzzle. Pip's own observations live here too.
export function maraGreeting(flags) {
  if (flags.beaconLit) return 'There she burns, Pip. Gull Rock is safe tonight — and so is every boat out there.';
  if (flags.lensTaken) return 'The spare lens! Fit it to the beacon housing at the window, quick — the storm will not wait.';
  if (flags.chestOpen) return 'The lens is in the chest, Pip. Take it gentle — it is older than both of us.';
  if (flags.keyTaken) return 'That key opens the sea-chest by the fire. The spare lens sleeps inside it.';
  if (flags.lampLit) return 'There — light finds what dark hides. Look at the shelf, Pip. Something glints between the books.';
  if (flags.lampFilled) return 'Now strike a match, Pip. A lamp full of oil is still just a lamp until it burns.';
  if (flags.metMara) return 'Fill the brass lamp with the oil can, then light it with a match. The storm is already chewing the point.';
  return 'Pip! The beacon lamp is dry and the storm is coming. Take my oil can and my matches — fill the lamp, light it, and mind the lens.';
}

export function maraWrongUse(itemId, flags) {
  if (itemId === 'matches' && !flags.lampFilled) return 'No use striking a match at a dry lamp, Pip. Oil first.';
  if (itemId === 'matches') return 'Careful with those matches near my books, Pip.';
  if (itemId === 'oilcan') return 'Not there, Pip — oil belongs in the brass lamp, nowhere else.';
  if (itemId === 'lenskey') return 'That key fits one lock in this room, Pip. The sea-chest.';
  if (itemId === 'lens') return 'The lens goes in the beacon housing at the window — nowhere else will hold it.';
  return 'That will not work, Pip.';
}

export function pipLook(hotspotId, flags) {
  switch (hotspotId) {
    case 'window':
      return flags.beaconLit
        ? 'Pip: The beam is out there sweeping the black water. Every boat for ten miles can see us now.'
        : 'Pip: Rain hammers the glass. Out past the point, the lighthouse stands dark — and the storm is coming in.';
    case 'shelf':
      if (flags.keyTaken) return 'Old charts, a dead compass, and dust an inch thick. Nothing left to find here.';
      if (flags.lampLit) return 'In the lamplight, something glints between the books — a small iron key!';
      return 'Books, charts, a cracked compass. Too dark to see much in this corner.';
    case 'lamp':
      if (flags.lampLit) return 'The lamp burns warm and steady. Its light reaches every corner of the room now.';
      if (flags.lampFilled) return 'The lamp is full of oil. One match and it will burn.';
      return 'The brass lamp on the table. Dry as bone — it has not burned since yesterday.';
    case 'chest':
      if (flags.chestOpen) return 'The sea-chest stands open. Salt and old rope and the spare lens, wrapped in oilcloth.';
      return 'Mara’s sea-chest, iron-bound and locked. Whatever is inside, she keeps it shut tight.';
    case 'table':
      return 'The oak table where Mara takes her tea. The brass lamp stands in the middle of it.';
    case 'mara':
      return 'Old Mara, keeper of Gull Rock for forty years. She never once let the light go out.';
    default:
      return 'Nothing much here.';
  }
}

export function pipUse(itemId, hotspotId, flags) {
  if (hotspotId === 'lamp' && itemId === 'oilcan' && !flags.lampFilled) return 'I pour the oil in, slow and steady. The lamp is full.';
  if (hotspotId === 'lamp' && itemId === 'matches' && flags.lampFilled && !flags.lampLit) return 'The match catches — the lamp flares up, warm and gold!';
  if (hotspotId === 'shelf' && flags.lampLit && !flags.keyTaken) return 'Got it — a small iron key, cold from the dark.';
  if (hotspotId === 'chest' && itemId === 'lenskey' && !flags.chestOpen) return 'The key turns. The sea-chest creaks open!';
  if (hotspotId === 'chest' && flags.chestOpen && !flags.lensTaken) return 'I lift the spare beacon lens out of the oilcloth. Heavy. Perfect.';
  if (hotspotId === 'window' && itemId === 'lens' && !flags.beaconLit) return 'The lens seats into the housing with a click — and the beacon catches fire!';
  return null;
}

export const WIN_LINE = 'THE LIGHT IS LIT — GULL ROCK IS SAFE TONIGHT';
export const WIN_SUB = 'Pip lit the beacon with clicks to spare. The storm can come now.';
