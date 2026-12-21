import { accentVariables } from '../demo/brand.js'
import { dict, QR } from './content.js'

const $ = (id) => document.getElementById(id)
const colors = {
  '#C7F747': 'Lime',
  '#4DE2AB': 'Mint',
  '#00E1FF': 'Sky blue',
  '#AFA0FF': 'Lavender',
  '#FF9546': 'Orange',
  '#FF5751': 'Red',
  '#F1CC00': 'Yellow',
}
const brand = $('maker-name'),
  country = $('maker-country'),
  hex = $('hex'),
  output = $('maker-link'),
  open = $('maker-open'),
  copy = $('maker-copy')
const defaults = { name: 'Rapid Cash Cars', color: '#C7F747', region: 'us' }
const buyerSite = 'https://car-buyer-demo.github.io/'
let region = defaults.region,
  pretty = '',
  loading = 0
const paths = {
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  upload: 'M12 16V4m-5 5 5-5 5 5M4 15v5h16v-5',
  expand: 'M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5',
  close: 'M5 5L19 19M19 5L5 19',
  copy: 'M9 9h11v12H9zM5 15H3V3h12v2',
  reset: 'M4 4v6h6M4 10a8.3 8.3 0 1 1 1 7',
  link: 'M9 15l6-6m-5-1 3-3a4.25 4.25 0 1 1 6 6l-3 3m-2 2-3 3a4.25 4.25 0 1 1-6-6l3-3',
  out: 'M6 18 18 6M7 6H18V17',
  down: 'M5 9l7 7 7-7',
  check: 'M5 12l5 5L19 7',
  plus: 'M4 12h16M12 4v16',
}
function icon(i) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + paths[i] + '"/></svg>'
}
document.querySelectorAll('.maker [data-i]').forEach((x) => (x.outerHTML = icon(x.dataset.i)))
const make = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h })
const c = $('poster'),
  g = c.getContext('2d'),
  src = [],
  ink = '#101211'
let logo = null,
  palette = '#C7F747',
  on = ink,
  nameValue = '',
  link = '',
  timer,
  raf,
  valid = false,
  ready = false,
  serial = 0
function box(x, y, w, h, r, col) {
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fillStyle = col
  g.fill()
}
function gradient(x, y, a, b, stops) {
  let grad = g.createLinearGradient(x, y, a, b)
  stops.forEach(([p, s]) => grad.addColorStop(p, s))
  return grad
}
function glow(x, y, w, h, col, opacity) {
  g.save()
  g.translate(x, y)
  g.scale(w, h)
  let gg = g.createRadialGradient(0, 0, 0, 0, 0, 1)
  gg.addColorStop(0, col)
  gg.addColorStop(1, col + '00')
  g.globalAlpha = opacity
  g.fillStyle = gg
  g.fillRect(-1, -1, 2, 2)
  g.restore()
}
function txt(s, x, y, size, weight, color, max, face = 'G', spacing = -0.035, align = 'left') {
  g.save()
  g.textBaseline = 'middle'
  g.textAlign = align
  g.fillStyle = color
  g.letterSpacing = size * spacing + 'px'
  g.font = weight + ' ' + size + 'px ' + face
  let width = g.measureText(s).width
  if (width > max) {
    size *= max / width
    g.letterSpacing = size * spacing + 'px'
    g.font = weight + ' ' + size + 'px ' + face
  }
  g.fillText(s, x, y, max)
  g.restore()
}
const mini = $('mini')
function paintIcon() {
  const m = mini.getContext('2d')
  m.clearRect(0, 0, 128, 128)
  m.save()
  m.beginPath()
  m.roundRect(0, 0, 128, 128, 30)
  m.clip()
  m.fillStyle = palette
  m.fillRect(0, 0, 128, 128)
  if (logo) {
    let k = 128 / Math.max(logo.width, logo.height)
    m.drawImage(
      logo,
      (128 - logo.width * k) / 2,
      (128 - logo.height * k) / 2,
      logo.width * k,
      logo.height * k,
    )
  } else {
    m.scale(2, 2)
    m.fillStyle = on
    m.fill(new Path2D('M8 49L28 12H39L57 49H44L33 27L21 49ZM27 49L33 37L39 49Z'))
  }
  m.restore()
}
const noise = make(600, 600),
  ng = noise.getContext('2d'),
  grain = ng.createImageData(600, 600)
let seed = 121
for (let i = 0; i < grain.data.length; i += 4) {
  seed = (seed * 16807) % 2147483647
  grain.data[i] = grain.data[i + 1] = grain.data[i + 2] = seed % 255
  grain.data[i + 3] = 255
}
ng.putImageData(grain, 0, 0)
function texture(amount) {
  g.save()
  g.globalAlpha = amount
  g.globalCompositeOperation = 'overlay'
  g.fillStyle = g.createPattern(noise, 'repeat')
  g.fillRect(-2000, -2000, 4200, 4200)
  g.restore()
}
function studio() {
  box(0, 0, 1920, 1440, 0, '#090b0d')
  glow(961, 660, 1320, 1030, palette, 0.39)
  glow(930, 520, 865, 654, '#cad4d5', 0.29)
  g.save()
  g.translate(955, 623)
  g.rotate(-0.63)
  for (let [x, w, a] of [
    [-821, 390, 0.084],
    [-420, 194, 0.038],
    [440, 502, 0.095],
    [932, 119, 0.042],
  ]) {
    g.globalAlpha = a
    box(
      x,
      -1900,
      w,
      3800,
      0,
      gradient(x, 0, x + w, 0, [
        [0, '#fff0'],
        [0.88, '#fff'],
        [1, '#fff0'],
      ]),
    )
  }
  g.restore()
  box(
    0,
    0,
    1920,
    1440,
    0,
    gradient(0, 0, 0, 1440, [
      [0, '#01020499'],
      [0.46, '#01020400'],
      [0.81, '#06080b9e'],
      [1, '#030507'],
    ]),
  )
  glow(925, 1263, 1150, 210, palette, 0.24)
  glow(935, 1304, 820, 130, '#c6c8c0', 0.18)
  glow(960, 1302, 774, 81, '#000000', 0.8)
  texture(0.095)
}
// Cache the original lime pixels so every recolor starts from the same screenshot.
function screen(img) {
  const out = make(1170, 2532),
    d = out.getContext('2d', { willReadFrequently: true })
  d.drawImage(img, 0, 0, 1170, 2532)
  let area = d.getImageData(0, 0, out.width, out.height),
    pts = []
  for (let i = 0; i < area.data.length; i += 4) {
    const a = area.data,
      r = a[i],
      gr = a[i + 1],
      b = a[i + 2]
    if (gr > 65 && gr - b > 33 && gr > r && Math.abs((gr - r) / (gr - b) - 0.267) < 0.075)
      pts.push([i, Math.min(1, (gr - b) / 176), r, gr, b])
  }
  let cache = ''
  return (key) => {
    if (cache !== key) {
      let [r, h, b] = key
        .slice(1)
        .match(/../g)
        .map((s) => parseInt(s, 16))
      for (let [i, k, R, H, B] of pts) {
        area.data[i] = R + k * (r - 199)
        area.data[i + 1] = H + k * (h - 247)
        area.data[i + 2] = B + k * (b - 71)
      }
      d.putImageData(area, 0, 0)
      cache = key
    }
    return out
  }
}
function phone(i, x, y, angle) {
  g.save()
  g.translate(x, y)
  g.rotate(angle)
  let w = 528,
    h = (w * 844) / 390,
    X = -w / 2,
    Y = -h / 2
  g.shadowColor = '#000d'
  g.shadowBlur = 72
  g.shadowOffsetX = i ? 32 : -32
  g.shadowOffsetY = 55
  box(X - 18, Y - 18, w + 36, h + 36, 86, '#000')
  g.shadowColor = 'transparent'
  let steel = gradient(-280, -586, 280, 586, [
    [0, '#505759'],
    [0.04, '#f1f1ea'],
    [0.085, '#535551'],
    [0.27, '#262925'],
    [0.36, '#a4a7aa'],
    [0.4, '#fafafd'],
    [0.51, '#343432'],
    [0.72, '#686d6e'],
    [0.93, '#c4c6c2'],
    [1, '#444a4a'],
  ])
  for (let [side, y1, hh] of [
    [1, -196, 150],
    [-1, -330, 60],
    [-1, -239, 99],
    [-1, -117, 99],
  ])
    box(side * (w / 2 + 21) - 4, y1, 8, hh, 4, steel)
  for (let [a, fill] of [
    [21, '#060706'],
    [19.8, steel],
    [14.5, '#272727'],
    [13.1, '#030303'],
    [3.3, '#151616'],
  ])
    box(X - a, Y - a, w + 2 * a, h + 2 * a, 69 + a, fill)
  g.beginPath()
  g.roundRect(X, Y, w, h, 69)
  g.clip()
  g.drawImage(src[i](palette), X, Y, w, h)
  let barHeight = i ? 69 : 77
  box(X, Y, w, barHeight, 0, '#111212')
  if (!i)
    box(
      X,
      Y + barHeight - 1,
      w,
      18,
      0,
      gradient(0, Y + barHeight - 1, 0, Y + barHeight + 17, [
        [0, '#111212'],
        [1, '#11121200'],
      ]),
    )
  g.drawImage(mini, X + 27, Y + 18, 39, 39)
  txt(nameValue.toUpperCase(), X + 78, Y + 39, 24, 800, '#fbfbf6', w - 106, 'G', 0.024)
  box(
    X,
    Y,
    w,
    h,
    0,
    gradient(X, Y, X + w * 0.87, Y + h * 0.48, [
      [0, '#ffffff0c'],
      [0.39, '#ffffff02'],
      [0.58, '#ffffff0e'],
      [0.584, '#ffffff01'],
      [1, '#ffffff00'],
    ]),
  )
  g.restore()
}
function card() {
  const text = dict[region].card
  const dark = on === '#FFFFFF' || on === '#ffffff',
    inkCard = dark ? '#ffffff' : ink
  g.save()
  g.translate(2118, 972)
  g.rotate(0.077)
  g.scale(1.015, 1.015)
  g.shadowColor = '#000d'
  g.shadowBlur = 54
  g.shadowOffsetY = 31
  box(-440, -245, 880, 497, 1, '#020304')
  g.shadowColor = 'transparent'
  box(-440, -243, 880, 495, 0, '#444648')
  box(
    -440,
    -246,
    880,
    495,
    0,
    gradient(-440, -246, 440, 249, [
      [0, '#303336'],
      [0.76, '#191a1c'],
      [1, '#212326'],
    ]),
  )
  g.save()
  g.clip()
  texture(0.085)
  g.restore()
  let contact = [$('person').value.trim(), $('tg').value.trim().replace(/^@*/, '@').replace(/^@$/, '')]
      .filter(Boolean)
      .join('  ·  '),
    number = $('phone').value.trim()
  const title = [text.back_title_1, text.back_title_2].map((x) => x.toUpperCase())
  g.font = '800 52px S'
  const size = Math.min(52, (501 / Math.max(...title.map((x) => g.measureText(x).width))) * 52)
  title.forEach((s, i) => txt(s, -394, -90 + i * 43, size, 800, '#fafbf8', 500, 'S', -0.012))
  for (let i = 0; i < 3; i++) {
    box(-391, 5 + i * 36, 13, 13, 3, palette)
    txt(text['back_list_' + (i + 1)], -359, 12 + i * 36, 30, 500, '#e1e4e1', 455, 'G', -0.021)
  }
  txt(contact || (!number ? text.scan : nameValue), -394, 130, 30, 500, '#c7c9ca', 505, 'G', -0.01)
  txt(number || nameValue.toUpperCase(), -396, 189, 60, 800, dark ? '#fff' : palette, 522, 'S', -0.004)
  drawQR(text, '#f8f8f6', -192)
  g.restore()
  g.save()
  g.translate(1906, 523)
  g.rotate(-0.087)
  g.scale(1.015, 1.015)
  g.shadowColor = '#000d'
  g.shadowBlur = 33
  g.shadowOffsetY = 23
  box(-440, -245, 880, 497, 1, '#020304')
  g.shadowColor = 'transparent'
  box(-440, -244, 880, 495, 0, '#ffffff75')
  box(-440, -246, 880, 495, 0, palette)
  box(
    -440,
    -246,
    880,
    495,
    0,
    gradient(-440, -220, 417, 246, [
      [0, '#ffffff21'],
      [0.44, '#ffffff00'],
      [1, '#0000001c'],
    ]),
  )
  g.save()
  g.clip()
  texture(0.085)
  g.restore()
  if (logo) {
    g.drawImage(mini, -395, -207, 62, 62)
  } else {
    box(-395, -207, 62, 62, 14, inkCard)
    g.save()
    g.translate(-392, -203)
    g.scale(0.86, 0.86)
    g.fillStyle = palette
    g.fill(new Path2D('M8 49L28 12H39L57 49H44L33 27L21 49ZM27 49L33 37L39 49Z'))
    g.restore()
  }
  txt(nameValue.toUpperCase(), -316, -175, 41, 800, inkCard, 424, 'G', 0.017)
  txt(text.front_hot.toUpperCase(), -401, -56, 131, 800, inkCard, 490, 'S', -0.018)
  txt(text.front_rest.toUpperCase(), -402, 54, 130, 800, inkCard, 497, 'S', -0.018)
  txt(
    [text.front_tag_1, text.front_tag_2, text.front_tag_3].join('  ·  ').toUpperCase(),
    -392,
    177,
    34,
    800,
    inkCard,
    786,
    'S',
    0.05,
  )
  drawQR(text, inkCard, -173)
  g.restore()
}
function drawQR(text, inkCard, y) {
  g.save()
  g.translate(0, y + 173)
  let mat = QR.create(link, { errorCorrectionLevel: 'M' }).modules,
    N = mat.size
  const qr = make((N + 8) * 12, (N + 8) * 12),
    p = qr.getContext('2d')
  p.fillStyle = '#fff'
  p.fillRect(0, 0, qr.width, qr.height)
  p.fillStyle = '#101212'
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++) if (mat.get(i, j)) p.fillRect((j + 4) * 12, (i + 4) * 12, 12, 12)
  box(125, -172, 270, 270, 24, '#fff')
  g.save()
  g.clip()
  g.drawImage(qr, 125, -172, 270, 270)
  g.restore()
  txt(text.cta.toUpperCase() + '  →', 260, 130, 36, 800, inkCard, 269, 'S', 0.01, 'center')
  g.restore()
}
// The exported PNG is a 2400 × 1260 composition, independent of the viewport.
function render() {
  if (!ready) return
  g.imageSmoothingQuality = 'high'
  paintIcon()
  g.save()
  g.scale(0.875, 0.875)
  g.save()
  g.scale(10 / 7, 1)
  studio()
  g.restore()
  phone(0, 420, 720, -0.048)
  phone(1, 1074, 720, 0.048)
  card()
  g.restore()
}

function confirmCopy(button) {
  if (!button.dataset.original) button.dataset.original = button.innerHTML
  clearTimeout(button.restore)
  button.style.minWidth = button.offsetWidth + 'px'
  button.innerHTML = icon('check') + 'Copied'
  button.restore = setTimeout(() => {
    button.innerHTML = button.dataset.original
    button.style.minWidth = ''
  }, 1500)
}
function notify(s) {
  clearTimeout(timer)
  $('feedback').textContent = s
  $('feedback').hidden = false
  timer = setTimeout(() => ($('feedback').hidden = true), 2400)
}
// Keep letters readable in chat without decoding URL delimiters in a business name.
const readable = (u) =>
  u.replace(/(?:%[8-Fa-f][0-9a-fA-F])+/g, (s) => {
    try {
      return Array.from(decodeURIComponent(s))
        .map((ch) => (/[\p{L}\p{M}\p{N}]/u.test(ch) ? ch : encodeURIComponent(ch)))
        .join('')
    } catch {
      return s
    }
  })
function refresh() {
  cancelAnimationFrame(raf)
  const raw = hex.value.trim(),
    vars = accentVariables(raw)
  valid = ready && !!vars
  $('maker-warn').hidden = !!vars
  hex.setAttribute('aria-invalid', String(!vars))
  $('maker-warn').textContent = vars
    ? ''
    : /^#?[\da-f]{6}$/i.test(raw)
      ? 'Choose a lighter color for the dark screens.'
      : 'Enter a six-digit hex color.'
  copy.disabled = !vars
  for (const k of ['save', 'copyPic', 'expand']) $(k).disabled = !valid
  if (!vars) {
    output.textContent = 'Choose a valid brand color to enable the link.'
    output.removeAttribute('href')
    output.setAttribute('aria-disabled', 'true')
    open.removeAttribute('href')
    open.setAttribute('aria-disabled', 'true')
    return
  }
  palette = vars['--accent']
  on = vars['--on-accent']
  $('tint').value = palette
  document
    .querySelectorAll('#palette [data-color]')
    .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.color === palette)))
  const entered = brand.value.trim().replace(/[\u0000-\u001f\u007f]/g, '')
  nameValue = entered || dict[region].brand
  const u = new URL(region === 'us' ? '' : region + '/', buyerSite)
  if (entered) u.searchParams.set('name', entered)
  if (palette !== defaults.color) u.searchParams.set('color', palette.slice(1).toLowerCase())
  link = u.href
  pretty = readable(link)
  output.textContent = pretty
  output.href = link
  output.removeAttribute('aria-disabled')
  open.href = link
  open.removeAttribute('aria-disabled')
  if (ready) raf = requestAnimationFrame(render)
}
async function switchRegion(lang) {
  const seq = ++loading
  region = lang
  country.value = lang
  $('translated').hidden = dict[lang].lang.startsWith('en')
  $('loading').textContent = 'Preparing preview…'
  $('loading').hidden = false
  ready = false
  brand.placeholder = dict[lang].brand
  refresh()
  try {
    const [ims] = await Promise.all([
      Promise.all(
        ['intro', 'inbox'].map(async (side) => {
          const im = new Image()
          // The three English seller screens are identical.
          const imageRegion = side === 'intro' && ['gb', 'ca'].includes(lang) ? 'us' : lang
          im.src = new URL('./' + imageRegion + '-' + side + '.jpg', import.meta.url)
          await im.decode()
          return im
        }),
      ),
      ...['800 92px S', '800 23px G', '500 32px G'].map((f) =>
        document.fonts.load(f, 'BMW КУПИМ ВАШЕ АВТО 123 → ŁŚŻŹÓÇÃÑ'),
      ),
    ])
    if (seq !== loading) return
    src.length = 0
    for (const im of ims) src.push(screen(im))
    ready = true
    refresh()
    $('loading').hidden = true
  } catch (e) {
    if (seq === loading) $('loading').textContent = 'Preview unavailable. You can still copy the demo link.'
  }
}
country.onchange = () => switchRegion(country.value)
for (const [code, label] of Object.entries(colors)) {
  const b = document.createElement('button')
  b.type = 'button'
  b.style.background = code
  b.style.setProperty('--ring', code)
  b.title = label
  b.dataset.color = code
  b.setAttribute('aria-label', label)
  b.innerHTML = icon('check')
  b.onclick = () => {
    hex.value = code
    refresh()
  }
  $('palette').append(b)
}
$('palette').insertAdjacentHTML(
  'beforeend',
  '<div class="wheel">' +
    icon('plus') +
    '<input id="tint" aria-label="Custom brand color" type="color"></div>',
)
$('tint').oninput = (e) => {
  hex.value = e.target.value.toUpperCase()
  refresh()
}
for (const el of [brand, hex, $('phone'), $('tg'), $('person')]) el.oninput = refresh
hex.onblur = () => {
  if (accentVariables(hex.value)) hex.value = palette
}
function clearLogo() {
  serial++
  logo = null
  $('file').value = ''
  $('upload').innerHTML = icon('upload') + 'Upload logo'
  refresh()
}
function clearExtras() {
  for (const key of ['person', 'phone', 'tg']) $(key).value = ''
  $('contacts').open = false
  clearLogo()
}
$('reset').onclick = () => {
  brand.value = defaults.name
  hex.value = defaults.color
  clearExtras()
  switchRegion(defaults.region)
}
brand.addEventListener('paste', (e) => {
  let u
  try {
    u = new URL(e.clipboardData.getData('text').trim())
  } catch {
    return
  }
  const lang = u.pathname.split('/')[1] || 'us'
  if (
    u.origin + '/' !== buyerSite ||
    !Object.hasOwn(dict, lang) ||
    !['/', '/' + lang + '/', '/' + lang].includes(u.pathname)
  )
    return
  e.preventDefault()
  clearExtras()
  brand.value = (u.searchParams.get('name') || '').trim().slice(0, 40)
  const pasted = u.searchParams.get('color')
  hex.value = accentVariables(pasted || '')?.['--accent'] || defaults.color
  switchRegion(lang)
  notify('Demo settings restored')
})
$('upload').onclick = () => (logo ? clearLogo() : $('file').click())
$('file').onchange = async (e) => {
  const f = e.target.files[0]
  if (!f) return
  if (f.size > 8000000 || !/^image\/(png|jpeg|webp)$/.test(f.type))
    return notify('Choose a PNG, JPG or WebP under 8 MB.')
  const id = ++serial,
    url = URL.createObjectURL(f)
  try {
    const im = new Image()
    im.src = url
    await im.decode()
    if (id !== serial) return
    logo = im
    $('upload').innerHTML = icon('close') + 'Remove logo'
    refresh()
  } catch {
    notify('Unable to open the logo.')
  } finally {
    URL.revokeObjectURL(url)
  }
}
$('save').onclick = () => {
  if (!valid) return
  render()
  const file = (nameValue.replace(/[^\p{L}\p{N}_-]+/gu, '-') || 'auto') + '-demo.png'
  c.toBlob((blob) => {
    if (!blob) return notify('Unable to create the image.')
    const a = document.createElement('a')
    a.download = file
    a.href = URL.createObjectURL(blob)
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 30000)
  })
}
$('copyPic').onclick = async () => {
  if (!valid) return
  render()
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': new Promise((r) => c.toBlob(r)) })])
    confirmCopy($('copyPic'))
  } catch {
    notify('Clipboard unavailable. Use Download PNG.')
  }
}
copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText(pretty)
    confirmCopy(copy)
  } catch {
    const r = document.createRange()
    r.selectNodeContents(output)
    getSelection().removeAllRanges()
    getSelection().addRange(r)
    notify('Link selected. Copy it manually.')
  }
}
$('expand').onclick = () => {
  if (valid) {
    $('zoom').append(c)
    $('full').showModal()
  }
}
$('full').onclose = () => document.querySelector('.maker .art').prepend(c)
$('close').onclick = () => $('full').close()
$('full').onclick = (e) => {
  if (e.target === $('full')) $('full').close()
}
// Keep the initial project page light. No preview photos load until the maker is near.
refresh()
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      observer.disconnect()
      if (!loading) switchRegion(country.value)
    },
    { rootMargin: '650px' },
  )
  observer.observe($('show'))
} else switchRegion(country.value)
