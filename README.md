# Santa Catch

A small 3D arcade game for young children: Santa's sack has been ripped open by Captain Plop and his seagulls, and the presents are falling all over the world. Catch them, and do not catch the bird poo.

**Play:** https://johnnyffm.github.io/santa-catch/

It can be installed as an app from the browser menu ("Install" / "Add to Home Screen") and then runs fullscreen and offline.

- 15 levels in 5 worlds, with an intro and an ending film
- Power-ups: big sack, magnet, umbrella, slow motion, Rudolph (steers for you), double points, turbo boots, jingle fever
- A missed present costs nothing; only bird poo costs a heart. Stars are for staying clean.
- English and German, with spoken lines

## Development

- `src/` holds the game: `index.html`, `style.css` and the scripts, which are joined in file-name order.
- `node build.js` writes the installable version into `docs/`, which GitHub Pages serves, and raises the version number (`--keep` leaves it).
- Spoken lines: `node voice-lines.js`, then `python make-voice.py` (needs `pip install edge-tts`), then build. The voices are trial voices and need replacing before any paid release.
- `old/` is the first 2D version of the game.

## Copyright

© 2026 JohnnyFFM. All rights reserved.

The source is public so the game can be hosted here. No licence is granted to copy, modify or redistribute the code, the name, the characters or the artwork.

Third-party: [three.js](https://threejs.org) r128 (MIT licence), bundled as `docs/three.min.js`. The music is synthesised in the browser from three public-domain carols (Jingle Bells, Deck the Halls, Silent Night).
