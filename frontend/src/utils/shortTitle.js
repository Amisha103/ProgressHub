const FILLER = /^(hi|hello|hey)[,!.\s]+|^(please\s+)?((i\s+(want|need|wish|would like|am trying)|i'd like|i wanna)(\s+to)?|help me( to)?|can you help me( to)?)\s+/i
const ACRONYMS = ['java', 'sde', 'dsa', 'rag', 'sql', 'aws', 'ai', 'ml', 'api', 'os', 'dbms', 'oops', 'css', 'html']

// "i want to learn java and have uploaded the pdf" -> "Learn Java"
export default function shortTitle(text = '') {
  const core = text
    .trim()
    .replace(FILLER, '')
    .replace(FILLER, '')
    .split(/[.,;\n]|\s+(?:and|but|so)\s+(?=i\b|have\b|my\b|also\b)|\s+(?:because|using the)\s+/i)[0]
    .trim()

  const words = (core || text).split(/\s+/).map((word, index) => {
    const lower = word.toLowerCase()
    if (lower === 'java') return 'Java'
    if (ACRONYMS.includes(lower)) return lower.toUpperCase()
    if (index > 0 && ['for', 'to', 'of', 'in', 'on', 'the', 'a', 'and', 'with'].includes(lower)) return lower
    return word.charAt(0).toUpperCase() + word.slice(1)
  })

  const title = words.slice(0, 6).join(' ')
  return words.length > 6 ? `${title}…` : title
}
