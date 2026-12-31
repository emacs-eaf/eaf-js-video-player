export function createControls(player) {
  let pendingTime

  function setCurrentTime(value) {
    const seconds = Number(value)
    if (!Number.isFinite(seconds)) return

    // Restoring a session can happen before the source has loaded.
    if (player.readyState() < 1) {
      pendingTime = seconds
      return
    }
    pendingTime = undefined
    const duration = player.duration()
    const end = Number.isFinite(duration) ? duration : Infinity
    player.currentTime(Math.max(0, Math.min(end, seconds)))
  }

  player.on('loadedmetadata', () => {
    if (pendingTime !== undefined) setCurrentTime(pendingTime)
  })

  function getCurrentTime() {
    return pendingTime ?? player.currentTime()
  }

  return {
    init(file) {
      player.src({ src: file })
    },
    togglePlay() {
      if (player.paused()) player.play()
      else player.pause()
    },
    forward: () => setCurrentTime(getCurrentTime() + 10),
    backward: () => setCurrentTime(getCurrentTime() - 10),
    restart: () => setCurrentTime(0),
    increaseVolume: () => player.volume(Math.min(1, player.volume() + 0.1)),
    decreaseVolume: () => player.volume(Math.max(0, player.volume() - 0.1)),
    getCurrentTime,
    setCurrentTime,
  }
}
