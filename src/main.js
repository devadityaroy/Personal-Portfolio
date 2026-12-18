import { demo } from './demos.js'
import { profile, projects, experience, education } from './content.js'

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
let stopDemo
dialog.addEventListener('close', () => {
  stopDemo?.()
  $('.demo').replaceChildren()
})
function openDetails(project) {
  stopDemo = demo($('.demo'), project?.demo, reduced)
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
$('#hello').onclick = () => openDetails()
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
  '.work-head,.work-foot,.about-copy>*,.chapter-copy>*',
))
  reveal.observe(el)

const menu = $('#menu')
function toggleMenu(show) {
  menu.setAttribute('aria-expanded', String(show))
  menu.textContent = show ? 'Close' : 'Menu'
}
menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true')
document.addEventListener('click', (e) => {
  if (e.target !== menu) toggleMenu(false)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleMenu(false)
    menu.focus()
  }
})
function element(tag, text, parent) {
  const el = document.createElement(tag)
  if (text) el.textContent = text
  parent.append(el)
  return el
}
for (const [i, item] of experience.entries()) {
  const row = element('article', '', $('#roles'))
  const heading = element('h3', '', row)
  const toggle = element('button', item.title, heading)
  const expand = element('div', '', row)
  const details = element('div', '', expand)
  element('p', item.description, details)
  element('small', item.meta, details)
  expand.id = 'role-' + i
  toggle.setAttribute('aria-controls', expand.id)
  toggle.setAttribute('aria-expanded', String(i === 0))
  expand.inert = i !== 0
  toggle.onclick = () => {
    const opening = toggle.getAttribute('aria-expanded') === 'false'
    for (const btn of $('#roles').querySelectorAll('button')) {
      const open = btn === toggle && opening
      btn.setAttribute('aria-expanded', String(open))
      document.getElementById(btn.getAttribute('aria-controls')).inert = !open
    }
    $('#switch').click()
  }
}
for (const item of education) {
  const row = element('article', '', $('#studies'))
  element('small', item.meta, row)
  element('h3', item.title, row)
  element('p', item.description, row)
}
$('#flip').onclick = () => $('#disk').click()
$('#phone').onclick = () => {
  chime([784, 988, 784, 988, 784, 988], 0.18)
  setTimeout(() => {
    if (!dialog.open) openDetails()
  }, 640)
}
import('./objects.js')
  .then(({ mountObjects }) => mountObjects(reduced, chime))
  .catch(() => {
    $('#flip').hidden = true
    for (const button of document.querySelectorAll('.object:not(#phone)'))
      button.disabled = true
  })

import('./scene.js')
  .then(({ mount }) => mount(reduced, chime))
  .catch((error) => {
    $('.hint').hidden = true
    console.warn('Using the static computer illustration.', error)
  })
