import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import test from 'node:test'
import { createControls } from '../src/controls.js'

function setup() {
  const player = new EventEmitter()
  let paused = true
  let seconds = 0
  let volume = 1
  let ready = false
  Object.assign(player, {
    src: ({ src }) => { player.source = src },
    readyState: () => ready ? 1 : 0,
    duration: () => 60,
    paused: () => paused,
    play: () => { paused = false },
    pause: () => { paused = true },
    currentTime: (value = seconds) => { seconds = value; return seconds },
    volume: (value = volume) => { volume = value; return volume },
    load: () => { ready = true; player.emit('loadedmetadata') },
  })
  return { player, controls: createControls(player) }
}

test('initializes a local source and toggles playback', () => {
  const { player, controls } = setup()
  controls.init('file:///a%23b.webm')
  assert.equal(player.source, 'file:///a%23b.webm')
  controls.togglePlay()
  assert.equal(player.paused(), false)
  controls.togglePlay()
  assert.equal(player.paused(), true)
})

test('restores fractional seconds when metadata arrives, then respects seek bounds', () => {
  const { player, controls } = setup()
  controls.setCurrentTime('55.25')
  assert.equal(player.currentTime(), 0)
  assert.equal(controls.getCurrentTime(), 55.25)
  player.load()
  assert.equal(player.currentTime(), 55.25)
  controls.setCurrentTime('None')
  assert.equal(controls.getCurrentTime(), 55.25)
  controls.forward()
  assert.equal(controls.getCurrentTime(), 60)
  controls.backward()
  assert.equal(controls.getCurrentTime(), 50)
  controls.restart()
  controls.backward()
  assert.equal(controls.getCurrentTime(), 0)
})

test('volume steps stay within the media element range', () => {
  const { player, controls } = setup()
  controls.increaseVolume()
  assert.equal(player.volume(), 1)
  controls.decreaseVolume()
  assert.equal(player.volume(), 0.9)
  player.volume(0.05)
  controls.decreaseVolume()
  assert.equal(player.volume(), 0)
})
