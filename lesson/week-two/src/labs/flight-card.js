import { paper, label, rect, roundedClip } from '../ui.js'
import { commandText, mapCode, starCount, simulate } from '../engines/airmail.js'
import { art } from './runway-film.js'
import qrcode from 'qrcode-generator'
export const display = (code) => code.match(/.{1,5}/g).join('-')
export function shareURL(code) {
  if (!/^https?:$/.test(location.protocol)) return ''
  const u = new URL(location.href)
  u.hash = 'play-' + code
  u.search = ''
  return u.href
}
export function qr(code) {
  const q = qrcode(0, 'M')
  q.addData(shareURL(code) || code)
  q.make()
  return q
}
export function card(map, name, blocks = null, plan) {
  const code = mapCode(map),
    c = paper(1728, 1660),
    board = document.createElement('canvas')
  const path = blocks ? blocks.map((b) => b.body.repeat(b.times)).join('') : ''
  const records = simulate(map, path).frames,
    show = qr(code)
  art(board, map, records, records.length - 1, 1.28)
  rect(c, 0, 0, 1728, 1660, 0, '#10162f')
  label(c, 'DD365     /    014      夜航紙鳥', 69, 75, 30, '#92eedc')
  label(c, blocks ? '程式飛行紀錄' : '同學挑戰書', 1662, 75, 31, '#d9dfff', 'right')
  label(c, name, 66, 177, 66, '#fff4d1')
  label(
    c,
    starCount(map) + ' 顆星    ／    ' + (map.wind ? '有上升氣流' : '沒有氣流'),
    1659,
    177,
    32,
    '#e3e7f2',
    'right',
  )
  c.save()
  roundedClip(c, 65, 256, 1598, 938, 35)
  c.drawImage(board, 65, 256, 1598, 938)
  c.restore()
  label(
    c,
    blocks ? commandText(blocks) : '你能讓紙鳥接齊星星，飛到終點嗎？',
    68,
    1290,
    49,
    '#f8e29f',
    'left',
    700,
    1230,
  )
  label(
    c,
    blocks
      ? `用了 ${blocks.reduce((s, b) => s + b.body.length + Number(b.times > 1), 0)} 塊積木　／　最少需要 ${plan.min} 塊　／　${plan.count} 條可行航線`
      : '用升高、直飛、下降及重複積木，編排九步的航線。',
    70,
    1387,
    35,
    '#e4e6f6',
    'left',
    540,
    1230,
  )
  label(c, '關卡代碼　' + display(code), 70, 1495, 40, '#91f6e1', 'left', 660, 1230)
  label(
    c,
    shareURL(code) ? '掃描右方圖碼以接收挑戰。' : '掃描右方圖碼取得文字，在「選關」貼上。',
    70,
    1582,
    30,
    '#bdc7e9',
  )
  const size = 293,
    n = show.getModuleCount(),
    scale = Math.floor(size / (n + 8)),
    pad = (size - n * scale) / 2
  rect(c, 1366, 1270, size, size, 18, 'white')
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++)
      if (show.isDark(i, j))
        rect(
          c,
          Math.floor(1366 + pad + j * scale),
          Math.floor(1270 + pad + i * scale),
          scale,
          scale,
          0,
          '#131336',
        )
  return c.canvas
}
