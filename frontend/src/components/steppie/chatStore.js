import steppieService from '../../services/steppieService'

// Lives outside React, so it survives moving between pages
const empty = {
  owner: null, messages: [], text: '', material: '', showUpload: false,
  sending: false, generating: false, error: '', lastRoadmap: null,
}
let state = empty
let session = 0
const listeners = new Set()

export const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
export const getState = () => state
export const update = (changes) => {
  state = { ...state, ...changes }
  listeners.forEach((listener) => listener())
}

// A different account must never see this chat
export const setOwner = (owner) => {
  if (state.owner === owner) return
  session += 1
  update({ ...empty, owner })
}

const errorText = (err, fallback) => err.response?.data?.message || fallback

export async function send(next, goal) {
  const mine = session
  update({ messages: next, text: '', sending: true, error: '' })
  try {
    const reply = await steppieService.chat(goal, next)
    if (mine === session) update({ messages: [...next, { role: 'assistant', text: reply }] })
  } catch (err) {
    if (mine === session) update({ error: errorText(err, 'Steppie could not reply. Please try again.') })
  } finally {
    if (mine === session) update({ sending: false })
  }
}

export async function generate(list, goal) {
  const mine = session
  const { material } = state
  update({ messages: list, text: '', generating: true, error: '' })
  try {
    const roadmap = await steppieService.generateRoadmap(goal, list, material)
    if (mine === session) update({ messages: [], material: '', showUpload: false, lastRoadmap: roadmap })
  } catch (err) {
    if (mine === session) update({ error: errorText(err, 'Unable to generate your roadmap. Please try again.') })
  } finally {
    if (mine === session) update({ generating: false })
  }
}
