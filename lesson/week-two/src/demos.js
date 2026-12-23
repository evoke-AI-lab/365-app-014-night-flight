// Each example contains only preset classroom data. The ordinary task links
// and the links encoded in QR codes stay at the starting question.
export const demos = {
  type: ['T01', '試印「品」字', '把格數由 22 調至 24，兩個版本有甚麼變化？'],
  sun: ['S01', '安排 24 人集合', '轉換隊形，兩次小息都有遮蔭的站位會增加嗎？'],
  lens: ['L03', '比較兩個倒像', '光屏沒有移動，哪兩個距離互相交換了？'],
  sing: ['M01', '調準兩個音', '把兩個音調準，再聽一次完整樂句。'],
  vote: ['V01', '重排第 18 號票', '試改第二志願，再試只填首選。誰會勝出？'],
  bird: ['B01', '拆解第 9 格', '拖動兩行規則交換次序，再試三條航線。'],
}
// No cookies or local storage. Only these two constant URLs can select
// a classroom mode. No student content travels between the web apps.
export const demoSearch = '?week=2&demo=1'
export const classSearch = '?week=2&class=1'
export const exampleQuery = (id) => demoSearch + '#' + demos[id][0]
export const demoHref = (id) => id + '.html' + exampleQuery(id)
