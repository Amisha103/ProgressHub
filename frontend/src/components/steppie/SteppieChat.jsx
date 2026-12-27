import { useState } from 'react'
import { Send, Sparkles } from 'lucide-react'
import steppieService from '../../services/steppieService'
import StudyMaterial from './StudyMaterial'

const GREETING = 'Hi! What do you want to learn? Tell me what you already know, your weak topics and your time, or just type a goal and click Generate roadmap.'

function SteppieChat({ onGenerate, generating }) {
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [material, setMaterial] = useState('')
  const [showUpload, setShowUpload] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  const busy = sending || generating
  const typed = text.trim()

  // Includes anything still in the input box
  const conversation = () =>
    typed ? [...messages, { role: 'user', text: typed }] : messages

  const goalFrom = (list) =>
    list.find((message) => message.role === 'user')?.text.slice(0, 500) ||
    (material.trim() ? 'Study roadmap from my document' : '')

  const send = async (event) => {
    event.preventDefault()
    if (!typed || busy) return

    const next = conversation()
    setMessages(next)
    setText('')
    try {
      setSending(true)
      setError(err.response?.data?.message || 'Steppie could not reply. Please try again.')
      const reply = await steppieService.chat(goalFrom(next), next)
      setMessages([...next, { role: 'assistant', text: reply }])
    } catch {
      setError('Steppie could not reply. You can still generate the roadmap.')
    } finally {
      setSending(false)
    }
  }

  const generate = async () => {
    const list = conversation()
    if (await onGenerate(goalFrom(list), list, material)) {
      setMessages([])
      setText('')
      setMaterial('')
      setShowUpload(false)
    }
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

      <form className="steppie-chat-form" onSubmit={send}>
        <input
          aria-label="Message Steppie"
          placeholder="e.g. I want to prepare for SDE interviews"
          maxLength={2000}
          value={text}
          disabled={generating}
          onChange={(event) => setText(event.target.value)}
        />
        <button type="submit" className="chat-send" disabled={busy || !typed}>
          <Send size={16} /> Send
        </button>
        <button
          type="button"
          className="chat-generate"
          onClick={generate}
          disabled={busy || !goalFrom(conversation())}
        >
          <Sparkles size={16} /> {generating ? 'Generating...' : 'Generate roadmap'}
        </button>
      </form>

      <p className="steppie-upload-hint">
        Want to use your syllabus or notes?{' '}
        <button type="button" onClick={() => setShowUpload(!showUpload)}>
          {showUpload ? 'Hide upload' : 'Click here to upload'}
        </button>
        {material && !showUpload && ' (document added)'}
      </p>

      {showUpload && <StudyMaterial value={material} onChange={setMaterial} />}
    </div>
  )
}

export default SteppieChat
