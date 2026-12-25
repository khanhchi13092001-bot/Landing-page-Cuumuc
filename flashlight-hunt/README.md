# Flashlight Vocabulary Hunt

A listening game for young English learners. Students hear a word and look for it in a dark picture with a flashlight.

Open `index.html` in a browser. There is nothing to install or build, and it works offline.

## Making a game

1. Choose a picture (JPG, PNG or WEBP), or try the sample game.
2. Add a word, then draw its area on the picture: drag a rectangle, or tap the points of a polygon.
3. Upload audio for the word if you have it. Without audio, the device's Text-to-Speech voice says it.
4. Set the flashlight size, then **Preview** (areas shown as dotted lines) or **Play** (full screen).

The game is saved in that browser only. Opening it on another device or browser starts empty.

## Good to know

- With a finger, dragging moves the light and tapping inside the light answers. Tapping in the dark only brings the light over.
- On very small screens the light is reduced so it never covers most of the picture.
- Text-to-Speech uses voices installed on the device. Teacher mode shows a notice if there is no English voice.

## Files

| File | What it does |
| --- | --- |
| `js/geometry.js` | Shapes, hit testing, fitting the picture to the screen |
| `js/store.js` | Saving: localStorage for the game, IndexedDB for picture and audio files |
| `js/audio.js` | Recordings, Text-to-Speech, sound effects |
| `js/teacher.js` | Teacher mode |
| `js/game.js` | Student game |
| `js/sample.js` | The sample game |

The font is Fredoka (SIL Open Font License, see `fonts/LICENSE-Fredoka.txt`).
