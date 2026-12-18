import { profile, projects } from './content.js'

const $ = (selector) => document.querySelector(selector)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const [first, ...rest] = profile.role.split(' ')
$('h1 span').textContent = first
$('h1 span + span').textContent = rest.join(' ')
document.title = profile.name + ' — ' + profile.role.replace(/\.$/, '')
for (const key of ['bio', 'statement', 'interests'])
  $('#' + key).textContent = profile[key]
$('#copyright').textContent = '© ' + profile.name

// All sound is synthesized locally after an explicit button press.
let context,
  sound = false
function chime(notes = [440], duration = 0.27) {
  if (!sound) return
  notes.forEach((frequency, index) => {
    const t = context.currentTime + index * 0.065
    const osc = context.createOscillator()
    const volume = context.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(frequency, t)
    volume.gain.setValueAtTime(0.00001, t)
    volume.gain.exponentialRampToValueAtTime(0.065, t + 0.009)
    volume.gain.exponentialRampToValueAtTime(0.00001, t + duration)
    osc.connect(volume).connect(context.destination)
    osc.start(t)
    osc.stop(t + duration)
  })
}
$('#sound').onclick = async () => {
  context ??= new AudioContext()
  await context.resume()
  sound = !sound
  $('#sound').setAttribute('aria-pressed', sound)
  $('#sound span:last-child').textContent = sound ? 'Sound on' : 'Sound off'
  if (sound) chime([330, 494, 659, 988], 0.55)
  else await context.suspend()
}
document
  .querySelectorAll('a[href^="#"]')
  .forEach((a) => a.addEventListener('click', () => chime([523, 784])))
const gallery = $('.gallery'),
  dialog = $('dialog')
let current = 0
const two = (n) => String(n).padStart(2, '0')
function slide(direction = 0) {
  current = (current + direction + projects.length) % projects.length
  const project = projects[current]
  const image = new Image()
  image.src = project.image
  image.alt = project.alt
  const old = gallery.lastElementChild
  gallery.append(image)
  if (old) {
    chime(direction > 0 ? [392, 523] : [523, 392])
    const animation = image.animate(
      [
        {
          clipPath: direction > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)',
          transform: 'scale(1.12)',
        },
        { clipPath: 'inset(0 0 0 0)', transform: 'scale(1)' },
      ],
      {
        duration: reduced.matches ? 0 : 780,
        easing: 'cubic-bezier(.74,0,.16,1)',
      },
    )
    animation.onfinish = () => old.remove()
  }
  gallery.setAttribute('aria-label', 'View ' + project.title)
  $('#count').textContent = two(current + 1) + ' / ' + two(projects.length)
  $('#project strong').textContent = project.title
  $('#project span').textContent = project.category
  if (old && !reduced.matches)
    $('#project').animate(
      [
        { opacity: 0, transform: 'translateY(12px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 470 },
    )
}
slide()
$('#prev').onclick = () => slide(-1)
$('#next').onclick = () => slide(1)
$('#work').addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
    slide(e.key === 'ArrowLeft' ? -1 : 1)
})
let start
gallery.addEventListener(
  'touchstart',
  (e) => {
    start = e.touches[0]
  },
  { passive: true },
)
gallery.addEventListener('touchend', (e) => {
  const end = e.changedTouches[0],
    delta = end.clientX - start.clientX
  if (
    Math.abs(delta) > 40 &&
    Math.abs(delta) > Math.abs(end.clientY - start.clientY)
  ) {
    e.preventDefault()
    slide(delta > 0 ? -1 : 1)
  }
})
function openDetails(project) {
  const contact = !project
  $('#cover').hidden = contact
  if (project) {
    $('#cover').src = project.image
    $('#cover').alt = project.alt
  }
  $('.detail small').textContent = contact
    ? 'Contact'
    : (project.label || 'Concept') + ' / ' + project.category
  $('#dialog-title').textContent = project?.title || 'Say hello'
  $('.detail p').textContent =
    project?.description ||
    (profile.email
      ? 'Get in touch by email.'
      : 'Contact details are coming soon.')
  $('#email').hidden = !contact || !profile.email
  $('#email').textContent = profile.email
  $('#email').href = 'mailto:' + profile.email
  dialog.showModal()
  dialog.scrollTop = 0
  chime([523, 659, 784])
}
gallery.onclick = $('#project').onclick = () => openDetails(projects[current])
$('#contact').onclick = () => openDetails()
$('a[href="#contact"]').onclick = (e) => {
  e.preventDefault()
  openDetails()
}
$('.close').onclick = () => dialog.close()
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close()
}
const reveal = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      if (!reduced.matches)
        entry.target.animate(
          [
            { transform: 'translateY(5vh)', opacity: 0 },
            { transform: 'translateY(0)', opacity: 1 },
          ],
          { duration: 810, easing: 'cubic-bezier(.2,.75,.15,1)' },
        )
      reveal.unobserve(entry.target)
    }
  },
  { threshold: 0.14 },
)
for (const el of document.querySelectorAll(
  '.work-head,.work-foot,.about-copy>*',
))
  reveal.observe(el)

import('./scene.js')
  .then(({ mount }) => mount(reduced, chime))
  .catch((error) => {
    $('.hint').hidden = true
    console.warn('Using the static computer illustration.', error)
  })
