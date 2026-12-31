import { useEffect, useSyncExternalStore } from 'react'
import { Send, Sparkles } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { generate, getState, send, setOwner, subscribe, update } from './chatStore'
import StudyMaterial from './StudyMaterial'

const GREETING = 'Hi! What do you want to learn? Tell me what you already know, your weak topics and your time, or just type a goal and click Generate roadmap.'

function SteppieChat() {
  const { user } = useAuth()
  const { messages, text, material, showUpload, sending, generating, error } =
    useSyncExternalStore(subscribe, getState)

  useEffect(() => setOwner(user?.email), [user?.email])

  const busy = sending || generating
  const typed = text.trim()

  const conversation = () =>
    typed ? [...messages, { role: 'user', text: typed }] : messages

  const goalFrom = (list) =>
    list.find((message) => message.role === 'user')?.text.slice(0, 500) ||
    (material.trim() ? 'Study roadmap from my document' : '')

  const handleSend = (event) => {
    event.preventDefault()
    if (!typed || busy) return

    const next = conversation()
    send(next, goalFrom(next))
  }

  const handleGenerate = () => {
    const list = conversation()
    generate(list, goalFrom(list))
  }

  return (
    <div className="steppie-chat">
      <div className="steppie-chat-messages" aria-live="polite">
        <div className="steppie-bubble assistant">{GREETING}</div>
        {messages.map((message, index) => (
          <div key={index} className={`steppie-bubble ${message.role}`}>
            {message.text}
          </div>
        ))}
        {busy && (
          <div className="steppie-bubble assistant">
            {generating ? 'Building your roadmap, this can take a minute...' : 'Thinking...'}
          </div>
        )}
      </div>

      {error && <p role="alert">{error}</p>}

      <form className="steppie-chat-form" onSubmit={handleSend}>
        <input
          name="message"
          aria-label="Message Steppie"
          placeholder="e.g. I want to prepare for SDE interviews"
          maxLength={2000}
          value={text}
          disabled={generating}
          onChange={(event) => update({ text: event.target.value })}
        />
        <button type="submit" className="chat-send" disabled={busy || !typed}>
          <Send size={16} /> Send
        </button>
        <button
          type="button"
          className="chat-generate"
          onClick={handleGenerate}
          disabled={busy || !goalFrom(conversation())}
        >
          <Sparkles size={16} /> {generating ? 'Generating...' : 'Generate roadmap'}
        </button>
      </form>

      <p className="steppie-upload-hint">
        Want to use your syllabus or notes?{' '}
        <button type="button" onClick={() => update({ showUpload: !showUpload })}>
          {showUpload ? 'Hide upload' : 'Click here to upload'}
        </button>
        {material && !showUpload && ' (document added)'}
      </p>

      {showUpload && <StudyMaterial value={material} onChange={(value) => update({ material: value })} />}
    </div>
  )
}

export default SteppieChat