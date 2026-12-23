// Development helper, not part of the plugin: starts a separate copy of the Hermes desktop app with a
// throwaway Hermes home, this plugin linked into it, and a scripted stand-in for the model.
//
// The app, its backend, the chat, the plugin's Python half and its desktop half are all the real ones.
// Only the model is scripted: it calls draw_blocks with a board from a file and then puts the tag the
// tool returned into its reply. Nothing under ~/.hermes is read or written, and the Hermes app that is
// already open is left alone.
//
// It follows the way Hermes's own desktop tests start the app (apps/desktop/e2e/fixtures.ts) and uses
// the Playwright and Electron that the Hermes checkout already has. HERMES_SOURCE names the checkout.
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import http from 'node:http'
import { createRequire } from 'node:module'
import { homedir, tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
export const PLUGIN_ID = 'hermes-inlay'
const source = process.env.HERMES_SOURCE ?? join(homedir(), '.local', 'share', 'hermes-agent')
const desktop = join(source, 'apps', 'desktop')
const fromHermes = createRequire(join(desktop, 'package.json'))

// Names an environment variable that could carry a credential, or the state of the Hermes that ran this script.
const SECRET = /(_API_KEY|_TOKEN|_SECRET|_PASSWORD|_CREDENTIALS|_ACCESS_KEY|_PRIVATE_KEY|_BASE_URL)$/
const inherited = name => SECRET.test(name) || (name.startsWith('HERMES_') && !name.startsWith('HERMES_DESKTOP_'))

/**
 * The stand-in model. `boards` maps a phrase to a board; a message from the reader that contains the
 * phrase gets a draw_blocks call with that board, and the tool's answer gets a short reply with its tag.
 */
export function startModel(boards) {
  const calls = []
  const chunk = (delta, finish = null) =>
    `data: ${JSON.stringify({ id: 'stand-in', object: 'chat.completion.chunk', created: 0, model: 'mock-model', choices: [{ index: 0, delta, finish_reason: finish }] })}\n\n`
  const text = part => (typeof part === 'string' ? part : Array.isArray(part) ? part.map(item => item?.text ?? '').join(' ') : '')

  function answer(messages) {
    const last = messages.at(-1) ?? {}
    if (last.role === 'tool') {
      let result = {}
      try {
        result = JSON.parse(text(last.content))
      } catch {}
      calls.push({ tool: result })
      return { text: result.tag ? `Here it is.\n\n${result.tag}\n\nThe figures are invented.` : `The board was refused: ${text(last.content).slice(0, 400)}` }
    }
    const asked = text([...messages].reverse().find(message => message.role === 'user')?.content)
    const phrase = Object.keys(boards).find(key => asked.includes(key))
    calls.push({ asked: asked.slice(0, 200), phrase: phrase ?? null })
    return phrase ? { text: '', board: boards[phrase] } : { text: 'This stand-in model only draws the boards it was given.' }
  }

  const server = http.createServer((req, res) => {
    if (req.method === 'GET' && req.url === '/v1/models') {
      res.writeHead(200, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify({ object: 'list', data: [{ id: 'mock-model', object: 'model', created: 0, owned_by: 'mock' }] }))
    }
    if (req.method !== 'POST' || !req.url?.startsWith('/v1/chat/completions')) {
      res.writeHead(404)
      return res.end()
    }
    let body = ''
    req.on('data', part => (body += part))
    req.on('end', () => {
      const request = JSON.parse(body || '{}')
      const reply = answer(request.messages ?? [])
      const toolCalls = reply.board && [{ index: 0, id: `call_${calls.length}`, type: 'function', function: { name: 'draw_blocks', arguments: JSON.stringify(reply.board) } }]
      if (!request.stream) {
        res.writeHead(200, { 'Content-Type': 'application/json' })
        const message = { role: 'assistant', content: reply.text || null, ...(toolCalls ? { tool_calls: toolCalls.map(({ index, ...call }) => call) } : {}) }
        return res.end(JSON.stringify({ id: 'stand-in', object: 'chat.completion', created: 0, model: 'mock-model', choices: [{ index: 0, message, finish_reason: toolCalls ? 'tool_calls' : 'stop' }], usage: { prompt_tokens: 10, completion_tokens: 20, total_tokens: 30 } }))
      }
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' })
      for (const word of reply.text ? reply.text.split(/(?<= )/) : []) res.write(chunk({ content: word }))
      res.write(toolCalls ? chunk({ tool_calls: toolCalls }, 'tool_calls') : chunk({}, 'stop'))
      res.write('data: [DONE]\n\n')
      res.end()
    })
  })
  return new Promise(done => server.listen(0, '127.0.0.1', () => done({ url: `http://127.0.0.1:${server.address().port}`, calls, close: () => new Promise(closed => server.close(closed)) })))
}

/** A throwaway Hermes home with the stand-in model set up, and this checkout linked in as the plugin. */
export function makeHome(modelUrl, { plugin = true, preferences } = {}) {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'inlay-live-')))
  const home = join(base, 'hermes-home')
  const userData = join(base, 'electron-user-data')
  mkdirSync(join(home, 'plugins'), { recursive: true })
  mkdirSync(userData, { recursive: true })
  if (plugin) symlinkSync(root, join(home, 'plugins', PLUGIN_ID))
  // JSON is YAML, so the config is written without a YAML library.
  const config = {
    model: { default: 'mock-model', provider: 'custom', base_url: `${modelUrl}/v1`, context_length: 64000 },
    custom_providers: [{ name: 'Mock', base_url: `${modelUrl}/v1`, key_env: 'OPENAI_API_KEY' }],
    auxiliary: { title_generation: { enabled: false } },
    approvals: { mode: 'off' },
    onboarding: { run: false },
    stt: { enabled: false },
    plugins: plugin ? { enabled: [PLUGIN_ID] } : {}
  }
  writeFileSync(join(home, 'config.yaml'), JSON.stringify(config, null, 2))
  writeFileSync(join(home, '.env'), `MOCK_API_KEY=inert-test-key\nOPENAI_BASE_URL=${modelUrl}/v1\nOPENAI_API_KEY=inert-test-key\n`, { mode: 0o600 })
  // Guidance splashes are marked as seen, as Hermes's own tests do, so they do not cover the chat.
  const values = { 'hermes.desktop.guidance.v1': JSON.stringify({ firstTimeSplash: 'seen', renameSplash: 'not_applicable' }), ...preferences }
  writeFileSync(join(home, 'ui-preferences.json'), JSON.stringify({ version: 1, generation: 'inlay-check', revision: 1, values }))
  return { base, home, userData }
}

function environment(place) {
  const clean = Object.fromEntries(Object.entries(process.env).filter(([name, value]) => value && !inherited(name)))
  return {
    ...clean,
    HERMES_HOME: place.home,
    HERMES_DESKTOP_USER_DATA_DIR: place.userData,
    HERMES_DESKTOP_IGNORE_EXISTING: '1',
    HERMES_DESKTOP_ISOLATED_BACKEND: '1',
    HOME: place.base,
    HERMES_DESKTOP_HERMES_ROOT: source,
    HERMES_DESKTOP_APP_NAME: `HermesInlayCheck-${Date.now()}`,
    HERMES_DESKTOP_SKIP_QUIT_CONFIRM: '1',
    HERMES_DESKTOP_SKIP_PROTOCOL_REGISTRATION: '1'
  }
}

/** Starts the app on a home from makeHome. The window opens at `width` by `height`. */
export async function openApp(place, { width = 1220, height = 800, colorScheme, reducedMotion } = {}) {
  const { _electron } = fromHermes('@playwright/test')
  writeFileSync(join(place.userData, 'window-state.json'), JSON.stringify({ x: 40, y: 40, width, height, isMaximized: false }))
  writeFileSync(join(place.userData, 'zoom-state.json'), JSON.stringify({ zoomLevel: 0 }))
  const app = await _electron.launch({
    executablePath: fromHermes('electron'),
    args: [desktop, '--disable-gpu', '--no-sandbox'],
    env: environment(place),
    cwd: desktop,
    ...(colorScheme ? { colorScheme } : {})
  })
  const page = await app.firstWindow()
  if (colorScheme || reducedMotion) await page.emulateMedia({ ...(colorScheme ? { colorScheme } : {}), ...(reducedMotion ? { reducedMotion: 'reduce' } : {}) })
  const errors = []
  page.on('pageerror', error => errors.push(String(error)))
  page.on('console', message => message.type() === 'error' && errors.push(message.text().slice(0, 300)))
  return { app, page, errors }
}

export const composer = page =>
  page.locator('[data-slot="composer-root"]').locator('[contenteditable="true"]:visible, textarea:not([aria-hidden="true"]):not(.sr-only):visible').first()

/** Waits until the chat's message box can be typed in, which is when the app and its backend are up. */
export async function ready(page, timeout = 180_000) {
  await composer(page).waitFor({ state: 'visible', timeout })
}

/** Types a message into the chat and sends it. */
export async function ask(page, words) {
  const box = composer(page)
  await box.evaluate(node => node.focus({ preventScroll: true }))
  await page.keyboard.type(words)
  await page.keyboard.press('Enter')
}

/** The boards drawn in the chat, oldest first. */
export const boards = page => page.locator('[data-inlay-board]')

/** Waits for the newest board to finish loading and returns it. */
export async function drawn(page, count = 1, timeout = 120_000) {
  const board = boards(page).nth(count - 1)
  await board.waitFor({ state: 'visible', timeout })
  await board.locator('.inlay-block').first().waitFor({ state: 'visible', timeout })
  await page.waitForFunction(index => !document.querySelectorAll('[data-inlay-board]')[index]?.querySelector('.inlay-loading'), count - 1, { timeout })
  return board
}

/** Saves a picture of one element only, so nothing else in the window is in the file. */
export async function picture(locator, file) {
  mkdirSync(dirname(file), { recursive: true })
  await locator.scrollIntoViewIfNeeded()
  await locator.screenshot({ path: file, animations: 'disabled' })
  return file
}

/** Closes the app, stops the backend it started and removes the throwaway home. */
export async function closeAll({ app, model, place, keepHome = false }) {
  await app?.close().catch(() => undefined)
  await model?.close()
  if (place && !keepHome) {
    // The app leaves its backend running. Only processes whose command line names this throwaway home are stopped.
    stopBackends(place)
    await new Promise(done => setTimeout(done, 3000))
    stopBackends(place)
    rmSync(place.base, { recursive: true, force: true, maxRetries: 10, retryDelay: 500 })
  }
}

/** Stops every process whose command line or environment names this throwaway home, and no other. */
export function stopBackends(place) {
  const rows = spawnSync('ps', ['eww', '-axo', 'pid=,command='], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).stdout.split('\n')
  const ours = rows.filter(row => row.includes(place.base)).map(row => Number(row.trim().split(/\s+/)[0]))
  for (const pid of ours) if (pid && pid !== process.pid) spawnSync('kill', [String(pid)])
  return ours.length
}
