import videojs from 'video.js'
import 'video.js/dist/video-js.css'
import { createControls } from './controls.js'

const player = videojs('player', {
  controls: true,
  autoplay: true,
  muted: false,
  fill: true,
  playbackRates: [0.5, 0.7, 1, 1.5, 2, 3],
})

// EAF invokes these functions by name from Python and Emacs.
Object.assign(window, createControls(player))
