// Small, self-contained studies for the three sample projects.
let audio
function playNote(frequency, length = 0.48, shape = 'sine') {
  audio ??= new AudioContext()
  if (audio.state !== 'running') audio.resume()
  const t = audio.currentTime
  const oscillator = audio.createOscillator(),
    envelope = audio.createGain()
  oscillator.type = shape
  oscillator.frequency.value = frequency
  envelope.gain.setValueAtTime(0.0001, t)
  envelope.gain.exponentialRampToValueAtTime(0.11, t + 0.015)
  envelope.gain.exponentialRampToValueAtTime(0.0001, t + length)
  oscillator.connect(envelope).connect(audio.destination)
  oscillator.start(t)
  oscillator.stop(t + length)
}

function button(parent, label, onClick) {
  const el = document.createElement('button')
  el.type = 'button'
  el.textContent = label
  parent.append(el)
  el.onclick = onClick
  return el
}

function player(el, cassette) {
  const panel = document.createElement('div')
  panel.className = 'deck'
  const pattern = [0, 2, 4, 5, 4, 2, 3, 1],
    alternate = [5, 7, 4, 3, 0, 3, 2, 4]
  const tones = [261.63, 293.66, 329.63, 349.23, 392, 440, 493.88, 523.25]
  let interval,
    beat = 0,
    side = 0
  function tick() {
    const note = (side ? alternate : pattern)[beat]
    playNote(tones[note], 0.47, cassette ? 'sine' : 'triangle')
    if (cassette && beat % 2 === 0) playNote(tones[note] / 2, 0.69)
    panel.children[beat].classList.add('lit')
    panel.children[(beat + 7) % 8].classList.remove('lit')
    beat = (beat + 1) % 8
  }
  const controls = document.createElement('div')
  controls.className = 'demo-controls'
  const play = button(controls, 'Play loop', () => {
    if (interval) {
      clearInterval(interval)
      interval = null
      play.textContent = 'Play loop'
      panel.querySelector('.lit')?.classList.remove('lit')
    } else {
      tick()
      interval = setInterval(tick, 250)
      play.textContent = 'Pause'
    }
  })
  if (cassette) {
    const change = button(controls, 'Switch to side B', () => {
      side = 1 - side
      change.textContent = side ? 'Switch to side A' : 'Switch to side B'
      beat = 0
      panel.querySelector('.lit')?.classList.remove('lit')
      if (!interval) play.click()
    })
    for (let i = 0; i < 8; i++) panel.append(document.createElement('i'))
  } else {
    for (const [i, label] of [
      'C',
      'D',
      'E',
      'F',
      'G',
      'A',
      'B',
      'C′',
    ].entries()) {
      const key = button(panel, label, () =>
        playNote(tones[i], 0.64, 'triangle'),
      )
      key.setAttribute('aria-label', 'Play ' + label)
    }
  }
  el.append(panel, controls)
  return () => clearInterval(interval)
}
function lights(el, reduced) {
  const field = document.createElement('div')
  field.className = 'light-field'
  for (let i = 0; i < 63; i++) field.append(document.createElement('i'))
  const control = document.createElement('input')
  control.type = 'range'
  control.min = '1'
  control.max = '9'
  control.value = '4'
  control.setAttribute('aria-label', 'Wave frequency')
  el.append(field, control)
  let raf
  function draw(now) {
    const t = reduced.matches ? 0 : now * 0.0026
    const frequency = Number(control.value)
    for (let i = 0; i < field.children.length; i++) {
      const a = 0.5 + 0.5 * Math.sin(t + i * frequency * 0.073)
      const b = 0.5 + 0.5 * Math.cos(i * 0.23 - t * 0.5)
      const light = field.children[i]
      light.style.transform = 'scaleY(' + (0.15 + 0.5 * a + 0.34 * b) + ')'
      light.style.opacity = 0.4 + 0.6 * a
    }
    if (!reduced.matches) raf = requestAnimationFrame(draw)
  }
  control.oninput = () => {
    if (reduced.matches) draw(0)
  }
  draw(0)
  return () => cancelAnimationFrame(raf)
}
export function demo(el, name, reduced) {
  el.replaceChildren()
  el.hidden = !name
  el.dataset.study = name || ''
  if (!name) return
  if (name === 'lights') return lights(el, reduced)
  return player(el, name === 'tape')
}
