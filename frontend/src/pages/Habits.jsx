
import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'

import HabitCard from '../components/habits/HabitCard'
import HabitForm from '../components/habits/HabitForm'
import habitService from '../services/habitService'
import categoryService from '../services/categoryService'
import '../styles/habits.css'

function Habits() {
  const [habits, setHabits] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editingHabit, setEditingHabit] = useState(null)

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        setError('')

        const [habitsData, categoriesData] = await Promise.all([
          habitService.getHabits(),
          categoryService.getCategories(),
        ])

        setHabits(habitsData)
        setCategories(categoriesData)
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load your habits. Please try again.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  const handleEdit = (habit) => {
    setEditingHabit(habit)
    setShowForm(true)
  }

  const handleSaveHabit = async (habitData) => {
    try {
      setError('')

      if (editingHabit) {
        const updatedHabit = await habitService.updateHabit(
          editingHabit.id,
          habitData
        )

        setHabits((previous) =>
          previous.map((habit) =>
            habit.id === editingHabit.id ? updatedHabit : habit
          )
        )
      } else {
        const newHabit = await habitService.createHabit(habitData)

        setHabits((previous) => [...previous, newHabit])
      }

      setShowForm(false)
      setEditingHabit(null)
    } catch (err) {
      throw err
    }
  }

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to archive this habit?'
    )

    if (!confirmed) return

    try {
      setError('')

      await habitService.archiveHabit(id)

      setHabits((previous) =>
        previous.filter((habit) => habit.id !== id)
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to archive this habit. Please try again.'
      )
    }
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingHabit(null)
  }

  return (
    <div className="habits-page">
      <div className="habits-page-header">
        <div>
          <h2>My Habits</h2>
          <p>Build consistency through small daily actions.</p>
        </div>

        <button
          className="create-habit-button"
          onClick={() => {
            setEditingHabit(null)
            setShowForm(true)
          }}
        >
          <Plus size={18} />
          <span>Add Habit</span>
        </button>
      </div>

      <div className="habits-summary">
        <span>{habits.length} active habits</span>
      </div>

      {error && (
        <div className="auth-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="page-placeholder">
          <p>Loading your habits...</p>
        </div>
      ) : habits.length > 0 ? (
        <div className="habits-grid">
          {habits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={{
                ...habit,
                name: habit.title,
                category: habit.categoryName,
              }}
              onEdit={() => handleEdit(habit)}
              onDelete={handleDelete}
            />
          ))}
        </div>
      ) : (
        <div className="page-placeholder">
          <h3>No habits yet</h3>
          <p>Create your first habit to get started!</p>
        </div>
      )}

      {showForm && (
        <HabitForm
          initialData={editingHabit}
          categories={categories}
          onClose={closeForm}
          onSubmit={handleSaveHabit}
        />
      )}
    </div>
  )
}

export default Habits
