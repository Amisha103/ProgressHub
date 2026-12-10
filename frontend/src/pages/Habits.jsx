
import { useState } from 'react'
import { Plus } from 'lucide-react'

import HabitCard from '../components/habits/HabitCard'
import HabitForm from '../components/habits/HabitForm'

function Habits() {
  const [habits, setHabits] = useState([
    {
      id: 1,
      name: 'Morning Exercise',
      category: 'Health',
      icon: '🏃',
      color: '#eef2ff',
      streak: 5,
      completed: false,
    },
    {
      id: 2,
      name: 'Read Every Day',
      category: 'Learning',
      icon: '📚',
      color: '#fef3c7',
      streak: 8,
      completed: true,
    },
    {
      id: 3,
      name: 'Drink More Water',
      category: 'Health',
      icon: '💧',
      color: '#dbeafe',
      streak: 3,
      completed: false,
    },
  ])

  const [showForm, setShowForm] = useState(false)
  const [editingHabit, setEditingHabit] = useState(null)

  const handleSaveHabit = (habitData) => {
    if (editingHabit) {
      setHabits((previous) =>
        previous.map((habit) =>
          habit.id === editingHabit.id
            ? { ...habit, ...habitData }
            : habit
        )
      )
    } else {
      setHabits((previous) => [
        ...previous,
        {
          ...habitData,
          id: Date.now(),
          streak: 0,
          completed: false,
        },
      ])
    }

    setShowForm(false)
    setEditingHabit(null)
  }

  const handleEdit = (habit) => {
    setEditingHabit(habit)
    setShowForm(true)
  }

  const handleDelete = (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this habit?'
    )

    if (confirmed) {
      setHabits((previous) =>
        previous.filter((habit) => habit.id !== id)
      )
    }
  }

  const handleToggle = (id, completed) => {
    setHabits((previous) =>
      previous.map((habit) =>
        habit.id === id
          ? { ...habit, completed }
          : habit
      )
    )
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
          onClick={() => setShowForm(true)}
        >
          <Plus size={18} />
          <span>Add Habit</span>
        </button>
      </div>

      <div className="habits-summary">
        <span>{habits.length} total habits</span>
      </div>

      <div className="habits-grid">
        {habits.map((habit) => (
          <HabitCard
            key={habit.id}
            habit={habit}
            onToggle={handleToggle}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ))}
      </div>

      {showForm && (
        <HabitForm
          initialData={editingHabit}
          onSubmit={handleSaveHabit}
          onClose={closeForm}
        />
      )}
    </div>
  )
}

export default Habits
