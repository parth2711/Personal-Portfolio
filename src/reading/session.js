import { Peer } from 'peerjs'

const channelLabel = 'portfolio-pages'
const connectionTimeout = 35000

export function connectSession({ hostId, getPage, pageCount, onPage, onStatus }) {
  const hosting = !hostId
  const id = 'portfolio-' + crypto.randomUUID()
  const peer = new Peer(id)
  let reader = null
  let closed = false
  let timer
  let ready = false

  function close() {
    if (closed) return
    closed = true
    clearTimeout(timer)
    peer.destroy()
  }

  function fail(message) {
    if (closed) return
    close()
    onStatus({ name: 'error', message })
  }

  function armTimeout(callback) {
    clearTimeout(timer)
    timer = setTimeout(callback, connectionTimeout)
  }

  function waitForReader() {
    if (closed) return
    if (peer.disconnected) {
      fail('The invitation has expired. Start a new session to invite someone again.')
      return
    }
    onStatus({ name: 'waiting', id })
  }

  function attach(connection) {
    if (closed || connection.label !== channelLabel || reader) {
      connection.on('open', () => connection.send({ type: 'busy' }))
      return
    }
    reader = connection
    ready = false
    function disconnected() {
      if (closed || reader !== connection) return
      clearTimeout(timer)
      reader = null
      ready = false
      if (hosting) waitForReader()
      else fail('The session ended. You can keep reading here.')
    }
    armTimeout(() => {
      disconnected()
      connection.close()
    })
    connection.on('close', disconnected)
    connection.on('error', disconnected)
    connection.on('open', () => {
      if (closed || reader !== connection) return
      if (hosting) {
        clearTimeout(timer)
        ready = true
        connection.send({ type: 'page', page: getPage() })
        onStatus({ name: 'connected' })
      }
    })
    connection.on('data', (data) => {
      if (closed || reader !== connection) return
      if (!hosting && data?.type === 'busy') {
        fail('Two readers are already in this session.')
        return
      }
      if (data?.type !== 'page' || !Number.isInteger(data.page) || data.page < 0 || data.page >= pageCount) return
      if (!ready) {
        clearTimeout(timer)
        ready = true
        onStatus({ name: 'connected' })
      }
      onPage(data.page)
      // The host orders turns so simultaneous requests settle on the same page.
      if (hosting) connection.send({ type: 'page', page: data.page })
    })
  }

  armTimeout(() => fail('Couldn’t reach the reading service. Try again in a moment.'))
  peer.on('open', () => {
    if (closed) return
    clearTimeout(timer)
    if (hosting) waitForReader()
    else attach(peer.connect(hostId, { label: channelLabel, reliable: true, serialization: 'json' }))
  })
  peer.on('connection', (connection) => {
    if (hosting) attach(connection)
    else connection.on('open', () => connection.close())
  })
  peer.on('error', (error) => {
    if (ready && reader?.open) return
    fail(error.type === 'peer-unavailable'
      ? 'This invitation has ended. Ask the host for a new link.'
      : 'Couldn’t connect. Check your connection and try again.')
  })
  peer.on('disconnected', () => {
    if (!ready) fail('The reading service disconnected. Try again in a moment.')
  })

  return {
    close,
    turn(page) {
      if (ready && reader?.open) reader.send({ type: 'page', page })
    },
  }
}
