import { useState } from 'react'
import * as pdfjs from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

const LIMIT = 60000

function StudyMaterial({ value, onChange }) {
  const [status, setStatus] = useState('')

  const readPdf = async (event) => {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return

    try {
      setStatus('Reading PDF...')
      const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise
      let text = ''
      for (let n = 1; n <= pdf.numPages && text.length < LIMIT; n++) {
        const content = await (await pdf.getPage(n)).getTextContent()
        text += content.items.map((item) => item.str).join(' ') + '\n'
      }
      if (!text.trim()) {
        setStatus('No text found. Scanned PDFs are not supported.')
        return
      }
      onChange(text.slice(0, LIMIT))
      setStatus(text.length > LIMIT ? 'PDF added (shortened to fit).' : 'PDF added.')
    } catch {
      setStatus('Could not read that PDF.')
    }
  }

  return (
    <div className="study-material">
      <label htmlFor="study-text">Study material (optional)</label>
      <textarea
        id="study-text"
        rows={4}
        maxLength={LIMIT}
        placeholder="Paste a syllabus, job description or notes"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <input type="file" accept="application/pdf" aria-label="Add a PDF" onChange={readPdf} />
      {value && <button type="button" onClick={() => { onChange(''); setStatus('') }}>Clear</button>}
      {status && <p role="status">{status}</p>}
    </div>
  )
}

export default StudyMaterial
