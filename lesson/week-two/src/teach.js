// icons: Maximize Pencil Eraser Minimize2
import { blackboard } from '../../isomers/src/blackboard.js'
const a = (name, k) => '[data-act="' + name + '"]' + (k === undefined ? '' : '[data-k="' + k + '"]')
const surfaces = {
  type: ['.enamel', '#shop', null, () => [[a('show', 'sign')], [a('show', 'proof')], ['#thickness', '筆粗']]],
  sun: [
    '.scene',
    '#school',
    '.timebar',
    (get) =>
      get('#campusOnly').hidden
        ? [[a('noon')], ['#poleHeight', '桿高', (v) => v + ' m']]
        : [0, 1]
            .map((i) => [a('period', i), get(a('period', i) + ' b')?.textContent])
            .concat([
              [a('both'), get(a('both')).getAttribute('aria-pressed') === 'true' ? '單一時間' : '疊影'],
            ]),
  ],
  lens: [
    '.lightroom',
    '#optic',
    '.opt-bar',
    () => [
      ['.lensRack', '焦距', { list: '[data-act=lens]' }],
      [a('inspect'), '放大光屏'],
    ],
  ],
  sing: [
    '.scoreFrame',
    '#stave,#keyboard',
    '.scoreKeys',
    () => [
      [a('prev'), '前一音'],
      [a('contrast'), '示範與試唱'],
      [a('next'), '下一音'],
    ],
  ],
  bird: [
    '.flightStage',
    '#flight',
    '.player',
    () => [
      [a('viewBird', 'map')],
      [a('viewBird', 'ride')],
      [a('fly', 'u')],
      [a('fly', '.')],
      [a('fly', 'd')],
    ],
  ],
  vote: [
    '#tally',
    null,
    null,
    (get) => [
      (!get(a('back')).disabled || !get(a('next')).hidden) && [a('back'), '上一步'],
      [a('step')],
      [a('next')],
      matchMedia('(max-height:520px) and (min-width:520px)').matches && [a('flow')],
    ],
  ],
}
export function bigView(product, svg, stop) {
  const [scene, canvas, player, commands] = surfaces[product.id]
  if (canvas) for (const n of document.querySelectorAll(canvas)) n.setAttribute('data-big-picture', '')
  if (player) document.querySelector(player).setAttribute('data-big-player', '')
  blackboard({ caption: product.name, scene, commands, svg, stop, tools: '.topend' })
}
