import { useEffect, useState } from 'react'
import categoryService from '../../services/categoryService'

// The backend recreates these, so they can't be renamed or deleted
const DEFAULTS = ['fitness', 'education', 'self-care', 'productivity',
  'health', 'finance', 'others']

function CategoryManager() {
  const [categories, setCategories] = useState([])
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [editing, setEditing] = useState(null)     // { id, name }
const [deletingId, setDeletingId] = useState(null)
  const load = async () => setCategories(await categoryService.getCategories())

  const run = async (action, errorText) => {
    try {
      setMessage('')
      await action()
      await load()
    } catch {
      setMessage(errorText)
    }
  }

  useEffect(() => {
    run(async () => {}, 'Unable to load categories.')
  }, [])

  const handleAdd = (event) => {
    event.preventDefault()
    if (!name.trim()) return
    run(async () => {
      await categoryService.createCategory({ name: name.trim() })
      setName('')
    }, 'Unable to add. That name may already exist.')
  }

const handleRename = () => {
  const newName = editing.name.trim()
  if (!newName) return
  run(async () => {
    await categoryService.updateCategory(editing.id, { name: newName })
    setEditing(null)
  }, 'Unable to rename. That name may already exist.')
}

const handleDelete = (category) => {
  setDeletingId(null)
  run(() => categoryService.deleteCategory(category.id),
    'Unable to delete. A habit may still be using this category.')
}

  return (
    <section className="settings-card">
      <div className="settings-card-heading">
        <div>
          <h3>Categories</h3>
          <p>Organise your habits.</p>
        </div>
      </div>

      <form className="settings-name-row" onSubmit={handleAdd}>
        <input
          aria-label="New category name"
          placeholder="New category"
          maxLength={100}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <button type="submit" disabled={!name.trim()}>Add</button>
      </form>
      {message && <p className="settings-name-message" role="status">{message}</p>}
      <details className="category-dropdown">
  <summary>View categories ({categories.length})</summary>
<ul className="category-list">
  {categories.map((category) => (
    <li key={category.id}>
      {editing?.id === category.id ? (
        <>
          <input
            aria-label="Category name"
            autoFocus
            maxLength={100}
            value={editing.name}
            onChange={(e) => setEditing({ id: category.id, name: e.target.value })}
          />
          <span className="category-actions">
            <button type="button" onClick={handleRename}>Save</button>
            <button type="button" onClick={() => setEditing(null)}>Cancel</button>
          </span>
        </>
      ) : (
        <>
          <span>{category.name}</span>
          {!DEFAULTS.includes(category.name.toLowerCase()) && (
            <span className="category-actions">
              {deletingId === category.id ? (
                <>
                  <button type="button" onClick={() => setDeletingId(null)}>Cancel</button>
                  <button type="button" onClick={() => handleDelete(category)}>Confirm delete</button>
                </>
              ) : (
                <>
                  <button type="button" onClick={() => setEditing({ id: category.id, name: category.name })}>Rename</button>
                  <button type="button" onClick={() => setDeletingId(category.id)}>Delete</button>
                </>
              )}
            </span>
          )}
        </>
      )}
    </li>
  ))}
</ul>
</details>
    </section>
  )
}

export default CategoryManager