# Particles Colliding JS

[Live demo](https://gustavovitors.github.io/Particles-Colliding-Js/) · [Source code](https://github.com/GustavoVitorS/Particles-Colliding-Js) · [Project gallery](https://github.com/GustavoVitorS/Animations-made-with-javascript)

Send an impulse through bouncing discs. Drag to push them and adjust their travel speed.

[![Particles Colliding JS in a desktop browser](docs/current.jpg)](https://gustavovitors.github.io/Particles-Colliding-Js/)

## V2 — Interaction

The moving marks become discs that exchange velocity along the line between their centers. A bright outline marks each collision.

| Control | Result |
| --- | --- |
| **Colisões** | Travel speed |
| Pause button | Pause or resume playback |
| Chevron or **H** | Hide or show the controls |
| **Space** | Pause or resume when the canvas has focus |

The scene starts as soon as the page loads. Use the arrow keys with the slider selected for fine adjustments. The controls are in Brazilian Portuguese.

## Mobile view

<img src="docs/mobile.jpg" width="260" alt="Particles Colliding JS in a portrait viewport">

## Previous version

![Earlier Particles Colliding JS rendering](docs/previous.jpg)

## Run locally

Open `index.html` directly, or start a local server with Python 3.

```bash
git clone https://github.com/GustavoVitorS/Particles-Colliding-Js.git
cd Particles-Colliding-Js
python3 -m http.server 8765 --bind 127.0.0.1
```

Visit [localhost:8765](http://localhost:8765/).

## Implementation

- `index.html` contains the canvas and playback controls.
- `style.css` adapts the interface to the viewport and mobile safe areas.
- `script.js` draws the scene with Canvas 2D and handles pointer input and playback.
- `docs/` contains captures of the previous version and the current desktop and mobile views.

Built with HTML, CSS and vanilla JavaScript by [Gustavo Vitor](https://github.com/GustavoVitorS). No build step or external runtime libraries are required.
