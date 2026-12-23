const paths = {
  "type": "/stroke-studio",
  "lens": "/light-room",
  "soundtrack": "/soundtrack-studio",
  "bird": "/night-flight"
}
// A single-use connection between two local DD365 tabs, including file://.
// Only an explicitly selected, flattened picture or a new project made from
// it is sent. Do not include the class work file, personal photos or history.
// Only fixed sibling paths are accepted. No request, storage or shared inbox.
const entries = {
  sign: ['type', 'lens', 'studio'],
  light: ['lens', 'soundtrack', 'editor'],
  night: ['bird', 'soundtrack', 'editor'],
}
const supported = () => /^(https?:|file:)$/.test(location.protocol) && typeof MessageChannel === 'function'
export const together = () => supported() && Boolean(process.env.NEXT_PUBLIC_BASE_PATH)
const here = (name) => paths[name] === process.env.NEXT_PUBLIC_BASE_PATH && location.pathname === paths[name]
const local = (v) => (location.protocol === 'file:' ? v === 'null' || v === 'file://' : v === location.origin)
const tag = 'DD365:in-class:1'
const defaultMessage = '未能連結兩個分頁。請先下載作品，在下一個課堂活動中匯入。'
const good = (b, kind) =>
  b instanceof Blob &&
  b.size > 120 &&
  b.size < 32 * 1024 * 1024 &&
  b.type === (kind === 'sign' ? 'image/png' : 'application/octet-stream')
function destroy(channel) {
  channel.onmessage = null
  channel.close()
}

export function passOn(kind, make) {
  const [from, to, view] = entries[kind]
  if (!together() || !here(from)) return Promise.reject(Error(defaultMessage))
  const key = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('')
  const link = new URL(paths[to] + '#' + view + '-' + kind + '-' + key, location.href)
  return new Promise((resolve, reject) => {
    let child,
      port,
      done = false
    const timeout = setTimeout(() => finish(false), 28000)
    function finish(ok, reason) {
      if (done) return
      done = true
      clearTimeout(timeout)
      window.removeEventListener('message', ready)
      if (port) destroy(port)
      if (ok) resolve()
      else reject(Error(reason || defaultMessage))
    }
    async function ready(e) {
      if (
        done ||
        port ||
        !child ||
        e.source !== child ||
        !local(e.origin) ||
        e.data?.tag !== tag ||
        e.data?.key !== key ||
        e.ports.length !== 1
      )
        return
      port = e.ports[0]
      window.removeEventListener('message', ready)
      port.onmessage = (e) => finish(e.data === true)
      try {
        const b = await make()
        if (!good(b, kind)) throw Error()
        if (done) return
        const bytes = await b.arrayBuffer()
        if (!done) port.postMessage(bytes, [bytes])
      } catch {
        port.postMessage(false)
        finish(false)
      }
    }
    window.addEventListener('message', ready)
    try {
      child = window.open(link.href, '_blank')
    } catch {}
    if (!child) finish(false, '瀏覽器未能開啟新分頁。請先下載作品，再於另一個網頁開啟。')
  })
}

// The child transfers a dedicated port to its opener, then severs the opener
// reference. The file never appears in window.postMessage or in the address.
export function takeIn(allowed, receive, fail) {
  if (!together() || !window.opener) return false
  const [view, kind, key, extra] = location.hash.slice(1).split('-')
  if (!allowed.includes(kind) || extra !== undefined || !/^[0-9a-f]{32}$/.test(key || '')) return false
  const [, to, entry] = entries[kind]
  if (view !== entry || !here(to)) return false
  const peer = window.opener
  const { port1, port2 } = new MessageChannel()
  let done = false
  const timeout = setTimeout(() => finish(false), 25000)
  function finish(ok) {
    if (done) return
    done = true
    clearTimeout(timeout)
    port1.postMessage(ok)
    destroy(port1)
    if (!ok) fail('未能接收作品。請返回原來的分頁，下載作品後再開啟。')
  }
  port1.onmessage = async (e) => {
    if (done) return
    port1.onmessage = null
    try {
      if (!(e.data instanceof ArrayBuffer) || e.data.byteLength > 32 * 1024 * 1024) throw Error()
      const b = new Blob([e.data], { type: kind === 'sign' ? 'image/png' : 'application/octet-stream' })
      if (!good(b, kind)) throw Error()
      await receive(b, kind)
      finish(true)
    } catch {
      finish(false)
    }
  }
  try {
    peer.postMessage({ tag, key }, location.protocol === 'file:' ? '*' : location.origin, [port2])
    window.opener = null
    try {
      history.replaceState(null, '', location.pathname + location.search + '#' + entry)
    } catch {}
  } catch {
    finish(false)
  }
  return true
}
