import type { PluginContext, PluginContribution, TranscriptDirectiveProps } from '@hermes/plugin-sdk'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { actions } from '../src/blocks/actions/index.ts'
import { choice } from '../src/blocks/choice/index.ts'
import { form } from '../src/blocks/form/index.ts'
import type { Answer } from '../src/core/answer.tsx'
import plugin from '../src/plugin.tsx'
import { SettingsPage } from '../src/settings/SettingsPage.tsx'
import { createChoices } from '../src/theme/choices.ts'
import { host, stubContext } from './sdk-stub.tsx'

afterEach(() => {
  cleanup()
  document.head.replaceChildren()
  vi.restoreAllMocks()
})

const ID = 'a'.repeat(24)
const CHAT = 'chat-1'
const ASK = { ...actions.sample, prompt: 'Send the report?', buttons: [{ label: 'Approve', message: 'Approve the report.' }, { label: 'Reject', message: 'Reject the report.' }] }

type Call = { path: string; method: string; body?: { path?: string; text?: string; token?: string; value?: unknown } }

/**
 * The real plugin against a pretend Hermes. The backend keeps answers the way dashboard/plugin_api.py does:
 * one per block, a second write refused with 409, and an undo that needs the token.
 */
function start(blocks: object[] = [ASK], saved: Record<string, Answer> = {}) {
  const answers: Record<string, Answer & { token: string }> = Object.fromEntries(Object.entries(saved).map(([path, answer]) => [path, { ...answer, token: 'old' }]))
  const calls: Call[] = []
  let down = false
  const rest = vi.fn(async (path: string, options: { method?: string; body?: Call['body'] } = {}) => {
    const call = { path, method: options.method ?? 'GET', body: options.body }
    calls.push(call)
    if (down) throw new Error('connection refused')
    if (call.method === 'GET') {
      const kept = Object.fromEntries(Object.entries(answers).map(([key, { text, value }]) => [key, { text, value }]))
      return Object.keys(kept).length ? { blocks, answers: kept } : { blocks }
    }
    const at = call.body!.path!
    if (path.endsWith('/undo')) {
      const undone = answers[at]?.token === call.body!.token
      if (undone) delete answers[at]
      return { undone }
    }
    if (answers[at]) throw new Error('409: {"detail":"already answered"}')
    answers[at] = { text: call.body!.text!, value: call.body!.value, token: `token-${calls.length}` }
    return { token: answers[at].token }
  })
  const contributions: PluginContribution[] = []
  const { ctx } = stubContext({ registerMany: list => (contributions.push(...list), () => {}), rest: rest as PluginContext['rest'] })
  plugin.register(ctx)
  const directive = contributions[0]!.data as { render: (props: TranscriptDirectiveProps) => ReactNode }
  const tag = (streaming = false, sessionId: null | string = CHAT) => <>{directive.render({ attrs: { id: ID }, sessionId, source: '', streaming })}</>
  return {
    answers,
    ctx,
    posts: () => calls.filter(call => call.method === 'POST'),
    setDown: (value: boolean) => (down = value),
    tag
  }
}

/** A Hermes whose composer takes the message, as it does for a chat that is on screen. */
const composer = (takes = true) => vi.spyOn(host.composer, 'submit').mockReturnValue(takes)
const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name })

describe('sending an answer', () => {
  it('saves the answer, then sends the message to the chat the board sits in', async () => {
    const submit = composer()
    const { answers, posts, tag } = start()
    render(tag())
    await userEvent.click(await screen.findByRole('button', { name: 'Approve' }))
    await screen.findByText('You chose Approve. Sent as your message.')
    expect(posts()).toEqual([{ path: `/boards/${ID}/answers`, method: 'POST', body: { path: 'blocks[0]', text: 'Approve the report.', value: { button: 0 } } }])
    expect(submit.mock.calls).toEqual([[CHAT, 'Approve the report.']])
    expect(answers['blocks[0]']?.text).toBe('Approve the report.')
  })

  it('sends once on a double click', async () => {
    const submit = composer()
    const { posts, tag } = start()
    render(tag())
    await userEvent.dblClick(await screen.findByRole('button', { name: 'Approve' }))
    await screen.findByText('You chose Approve. Sent as your message.')
    expect(submit).toHaveBeenCalledTimes(1)
    expect(posts()).toHaveLength(1)
  })

  it('sends once when two buttons are clicked before the first has drawn', async () => {
    const submit = composer()
    const { posts, tag } = start()
    render(tag())
    const [approve, reject] = [await screen.findByRole('button', { name: 'Approve' }), button('Reject')]
    approve.click()
    reject.click()
    await screen.findByText('You chose Approve. Sent as your message.')
    expect(submit.mock.calls).toEqual([[CHAT, 'Approve the report.']])
    expect(posts()).toHaveLength(1)
  })

  it('uses the gateway call when no composer for the chat is on screen', async () => {
    const submit = composer(false)
    const request = vi.spyOn(host, 'request').mockResolvedValue({ status: 'queued' })
    const { tag } = start()
    render(tag())
    await userEvent.click(await screen.findByRole('button', { name: 'Reject' }))
    await screen.findByText('You chose Reject. Sent as your message.')
    expect(submit).toHaveBeenCalledTimes(1)
    expect(request.mock.calls).toEqual([['prompt.submit', { session_id: CHAT, text: 'Reject the report.' }]])
  })

  it('takes the save back when sending fails, says so, and sends on a retry', async () => {
    composer(false)
    const request = vi.spyOn(host, 'request').mockRejectedValueOnce(new Error('gateway unreachable'))
    const { answers, posts, tag } = start()
    render(tag())
    await userEvent.click(await screen.findByRole('button', { name: 'Approve' }))
    expect((await screen.findByRole('alert')).textContent).toContain('Hermes could not send your answer. Nothing was sent.')
    expect(posts().map(call => call.path)).toEqual([`/boards/${ID}/answers`, `/boards/${ID}/answers/undo`])
    expect(answers).toEqual({})
    // The block stays unanswered and its controls work again.
    expect(button('Approve').disabled).toBe(false)
    request.mockResolvedValue({ status: 'queued' })
    await userEvent.click(button('Try again'))
    await screen.findByText('You chose Approve. Sent as your message.')
    expect(request).toHaveBeenCalledTimes(2)
    expect(answers['blocks[0]']?.text).toBe('Approve the report.')
  })

  it('sends nothing when the answer cannot be saved', async () => {
    const submit = composer()
    const { setDown, tag } = start()
    render(tag())
    const approve = await screen.findByRole('button', { name: 'Approve' })
    setDown(true)
    await userEvent.click(approve)
    expect((await screen.findByRole('alert')).textContent).toContain('Hermes could not save your answer, so nothing was sent.')
    expect(submit).not.toHaveBeenCalled()
    setDown(false)
    await userEvent.click(button('Try again'))
    await screen.findByText('You chose Approve. Sent as your message.')
    expect(submit).toHaveBeenCalledTimes(1)
  })

  it('keeps what the reader typed when sending fails', async () => {
    composer(false)
    const { tag } = start([form.sample])
    render(tag())
    await userEvent.selectOptions(await screen.findByLabelText('Region'), 'West')
    await userEvent.type(screen.getByLabelText(/Budget/), '5000')
    await userEvent.click(button('Send'))
    await screen.findByRole('alert')
    expect(screen.getByLabelText<HTMLSelectElement>('Region').value).toBe('West')
    expect(screen.getByLabelText<HTMLInputElement>(/Budget/).value).toBe('5000')
    expect(screen.getByLabelText<HTMLInputElement>(/Budget/).disabled).toBe(false)
  })

  it('shows the answer another window sent first, and sends nothing itself', async () => {
    const submit = composer()
    const { answers, tag } = start()
    render(tag())
    const approve = await screen.findByRole('button', { name: 'Approve' })
    answers['blocks[0]'] = { text: 'Reject the report.', value: { button: 1 }, token: 'other-window' }
    await userEvent.click(approve)
    await screen.findByText('You chose Reject. Sent as your message.')
    expect(submit).not.toHaveBeenCalled()
    expect(button('Reject').getAttribute('aria-pressed')).toBe('true')
  })

  it('names a block inside a container by its path', async () => {
    composer()
    const tabs = { type: 'tabs', tabs: [{ label: 'Ask', blocks: [actions.sample, ASK] }, { label: 'More', blocks: [choice.sample] }] }
    const { posts, tag } = start([choice.sample, tabs])
    render(tag())
    await userEvent.click(await screen.findByRole('button', { name: 'Approve' }))
    await screen.findByText('You chose Approve. Sent as your message.')
    expect(posts()[0]!.body!.path).toBe('blocks[1].tabs[0].blocks[1]')
    // The other blocks on the board are still open.
    expect(button('Send it').disabled).toBe(false)
  })
})

describe('drawing never sends', () => {
  it('sends nothing while an unanswered board is drawn, redrawn or left', async () => {
    const submit = composer()
    const request = vi.spyOn(host, 'request')
    const { posts, tag } = start([ASK, choice.sample, form.sample])
    const view = render(tag())
    await screen.findByRole('button', { name: 'Approve' })
    view.rerender(tag())
    view.unmount()
    render(tag())
    await screen.findByRole('button', { name: 'Approve' })
    expect(posts()).toEqual([])
    expect(submit).not.toHaveBeenCalled()
    expect(request).not.toHaveBeenCalled()
  })

  it('restores a saved answer locked, and sends nothing', async () => {
    const submit = composer()
    const { posts, tag } = start([ASK, choice.sample, form.sample], {
      'blocks[0]': { text: 'Approve the report.', value: { button: 0 } },
      'blocks[1]': { text: 'x', value: { options: [1, 3] } },
      'blocks[2]': { text: 'x', value: { fields: ['East', '12', 'hello', true] } }
    })
    render(tag())
    await screen.findByText('You chose Approve. Sent as your message.')
    expect(button('Approve').disabled).toBe(true)
    expect(button('Approve').getAttribute('aria-pressed')).toBe('true')
    expect(button('Reject').getAttribute('aria-pressed')).toBe('false')
    expect(screen.getAllByRole<HTMLInputElement>('checkbox').slice(0, 4).map(box => box.checked)).toEqual([false, true, false, true])
    expect(screen.getByLabelText<HTMLSelectElement>('Region').value).toBe('East')
    expect(screen.getByLabelText<HTMLInputElement>(/Budget/).value).toBe('12')
    expect(screen.getByLabelText<HTMLInputElement>('Include last year').checked).toBe(true)
    for (const send of screen.getAllByRole<HTMLButtonElement>('button', { name: 'Send' })) expect(send.disabled).toBe(true)
    // A click on a locked block does nothing.
    button('Approve').click()
    await userEvent.click(button('Reject'))
    expect(posts()).toEqual([])
    expect(submit).not.toHaveBeenCalled()
  })

  it('stays locked when the board is drawn again in the same session', async () => {
    composer()
    const { tag } = start()
    const view = render(tag())
    await userEvent.click(await screen.findByRole('button', { name: 'Approve' }))
    await screen.findByText('You chose Approve. Sent as your message.')
    view.unmount()
    // The answer is kept with the remembered board, so it shows before the backend is asked again.
    render(tag())
    expect(screen.getByText('You chose Approve. Sent as your message.')).toBeTruthy()
    expect(button('Approve').disabled).toBe(true)
  })

  it('is only a preview on the settings page', async () => {
    const submit = composer()
    const { ctx, posts } = start()
    render(<SettingsPage choices={createChoices(ctx)} />)
    const send = screen.getAllByRole<HTMLButtonElement>('button', { name: 'Send' })
    expect(send.length).toBeGreaterThan(0)
    for (const control of send) expect(control.disabled).toBe(true)
    expect(screen.getAllByText('This is a preview, so it sends nothing.').length).toBeGreaterThan(0)
    button('Send it').click()
    expect(posts()).toEqual([])
    expect(submit).not.toHaveBeenCalled()
  })
})

describe('waiting for the agent', () => {
  it('disables the controls with the reason while the reply streams, then enables them', async () => {
    const submit = composer()
    const { posts, tag } = start([ASK, choice.sample])
    const view = render(tag(true))
    const approve = await screen.findByRole<HTMLButtonElement>('button', { name: 'Approve' })
    expect(approve.disabled).toBe(true)
    expect(screen.getAllByRole<HTMLInputElement>('checkbox').every(box => box.matches(':disabled'))).toBe(true)
    const reason = 'The agent is still working. You can answer when its reply is finished.'
    expect(screen.getAllByText(reason)).toHaveLength(2)
    // The reason is tied to the controls, so a screen reader reads it with them.
    expect(document.getElementById(approve.closest('[role="group"]')!.getAttribute('aria-describedby')!)?.textContent).toBe(reason)
    approve.click()
    expect(posts()).toEqual([])
    view.rerender(tag(false))
    await waitFor(() => expect(button('Approve').disabled).toBe(false))
    expect(screen.queryByText(reason)).toBeNull()
    await userEvent.click(button('Approve'))
    await screen.findByText('You chose Approve. Sent as your message.')
    expect(submit).toHaveBeenCalledTimes(1)
  })

  it('cannot send from a board that is not in a chat', async () => {
    const submit = composer()
    const { posts, tag } = start()
    render(tag(false, null))
    const approve = await screen.findByRole<HTMLButtonElement>('button', { name: 'Approve' })
    expect(approve.disabled).toBe(true)
    expect(screen.getByText('This board is not in an open chat, so it cannot send an answer.')).toBeTruthy()
    approve.click()
    expect(posts()).toEqual([])
    expect(submit).not.toHaveBeenCalled()
  })
})
