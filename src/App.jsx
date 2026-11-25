import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Trash2, Edit2, CheckCircle, CheckCircle2, Clock, Sparkles } from 'lucide-react';

const DEFAULT_TASKS = [
  {
    id: 1,
    text: "Finalize MERN Stack portfolio & deploy on Vercel",
    completed: true,
    priority: "High",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString()
  },
  {
    id: 2,
    text: "Review React 19 hooks & performance optimization",
    completed: false,
    priority: "High",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString()
  },
  {
    id: 3,
    text: "Practice REST API & JWT authentication interview questions",
    completed: false,
    priority: "Medium",
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString()
  }
];

const App = () => {
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem('daily_doer_tasks') || localStorage.getItem('vtodo_tasks');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const hasOldDummy = parsed.some(t => t.text?.toLowerCase().includes('get job'));
          if (!hasOldDummy) return parsed;
        }
      }
      return DEFAULT_TASKS;
    } catch {
      return DEFAULT_TASKS;
    }
  });

  const [inputValue, setInputValue] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [editId, setEditId] = useState(null);
  const [editValue, setEditValue] = useState('');

  // Persist to local storage
  useEffect(() => {
    localStorage.setItem('daily_doer_tasks', JSON.stringify(tasks));
    localStorage.setItem('vtodo_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const newTask = {
      id: Date.now(),
      text: inputValue.trim(),
      completed: false,
      priority: priority,
      createdAt: new Date().toISOString()
    };

    setTasks([newTask, ...tasks]);
    setInputValue('');
  };

  const toggleComplete = (id) => {
    setTasks(tasks.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  const startEdit = (id, text) => {
    setEditId(id);
    setEditValue(text);
  };

  const saveEdit = (id) => {
    if (!editValue.trim()) return;
    setTasks(tasks.map(task =>
      task.id === id ? { ...task, text: editValue.trim() } : task
    ));
    setEditId(null);
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchSearch = task.text.toLowerCase().includes(searchQuery.toLowerCase());
      if (filter === 'completed') return matchSearch && task.completed;
      if (filter === 'pending') return matchSearch && !task.completed;
      return matchSearch;
    });
  }, [tasks, searchQuery, filter]);

  const stats = {
    total: tasks.length,
    completed: tasks.filter(t => t.completed).length,
    pending: tasks.filter(t => !t.completed).length,
    progress: tasks.length > 0 ? Math.round((tasks.filter(t => t.completed).length / tasks.length) * 100) : 0
  };

  const formatTime = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return '';
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return isToday ? `Today, ${timeStr}` : `${date.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${timeStr}`;
  };

  return (
    <div className="container">
      <header>
        <motion.div 
          className="header-badge"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <Sparkles size={13} />
          <span>Smart Task Manager</span>
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Daily Doer
        </motion.h1>
        <p className="subtitle">Focus on what matters. Track your productivity.</p>
      </header>

      {/* Stats Section */}
      <div className="progress-container">
        <div className="progress-header">
          <span>Task Progress</span>
          <span className="progress-value">{stats.progress}% Done ({stats.completed}/{stats.total})</span>
        </div>
        <div className="progress-bar">
          <motion.div
            className="progress-fill"
            initial={{ width: 0 }}
            animate={{ width: `${stats.progress}%` }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Input Group */}
      <form className="input-group" onSubmit={addTask}>
        <div className="input-row">
          <input
            className="primary-input"
            type="text"
            placeholder="What needs to be done?"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
          <button type="submit" className="add-btn" disabled={!inputValue.trim()}>
            <Plus size={20} />
            <span>Add Task</span>
          </button>
        </div>

        {/* Priority Picker */}
        <div className="form-meta-row">
          <div className="priority-picker">
            <span className="picker-label">Priority:</span>
            {(['Low', 'Medium', 'High']).map((p) => (
              <button
                key={p}
                type="button"
                className={`priority-select-btn priority-${p.toLowerCase()} ${priority === p ? 'active' : ''}`}
                onClick={() => setPriority(p)}
              >
                <span className={`priority-indicator-dot ${p.toLowerCase()}`} />
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Search */}
        <div className="search-wrapper">
          <Search
            size={18}
            className="search-icon"
          />
          <input
            className="search-input"
            type="text"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </form>

      {/* Filter Chips */}
      <div className="filter-container">
        {[
          { key: 'all', label: 'All', count: stats.total },
          { key: 'pending', label: 'Pending', count: stats.pending },
          { key: 'completed', label: 'Completed', count: stats.completed }
        ].map(f => (
          <button
            key={f.key}
            type="button"
            className={`filter-chip ${filter === f.key ? 'active' : ''}`}
            onClick={() => setFilter(f.key)}
          >
            <span>{f.label}</span>
            <span className="chip-count">{f.count}</span>
          </button>
        ))}
      </div>

      {/* Tasks List */}
      <div className="todo-list">
        <AnimatePresence mode='popLayout'>
          {filteredTasks.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="empty-state"
            >
              <div className="empty-state-icon">
                <CheckCircle2 size={36} />
              </div>
              <p className="empty-title">No tasks found</p>
              <p className="empty-desc">
                {searchQuery
                  ? `No tasks matching "${searchQuery}". Try a different keyword.`
                  : filter !== 'all'
                  ? `You have no ${filter} tasks right now.`
                  : "No tasks found. Add one above!"}
              </p>
            </motion.div>
          ) : (
            filteredTasks.map((task) => (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, scale: 0.96, y: -10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 10 }}
                transition={{ type: "spring", stiffness: 350, damping: 26 }}
                className={`todo-item ${task.completed ? 'is-completed' : ''}`}
              >
                <button
                  type="button"
                  aria-label={task.completed ? "Mark task as incomplete" : "Mark task as completed"}
                  className={`todo-check ${task.completed ? 'completed' : ''}`}
                  onClick={() => toggleComplete(task.id)}
                >
                  {task.completed && <CheckCircle size={15} color="white" />}
                </button>

                <div className="todo-content">
                  {editId === task.id ? (
                    <input
                      autoFocus
                      className="edit-input"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onBlur={() => saveEdit(task.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveEdit(task.id);
                        if (e.key === 'Escape') setEditId(null);
                      }}
                    />
                  ) : (
                    <div className="task-info">
                      <span className={`todo-text ${task.completed ? 'completed' : ''}`}>
                        {task.text}
                      </span>
                      <div className="task-meta">
                        <span className={`badge-priority badge-${(task.priority || 'medium').toLowerCase()}`}>
                          {task.priority || 'Medium'}
                        </span>
                        {task.createdAt && (
                          <span className="task-timestamp">
                            <Clock size={11} />
                            {formatTime(task.createdAt)}
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="todo-actions">
                  <button 
                    type="button"
                    title="Edit task"
                    className="action-btn" 
                    onClick={() => startEdit(task.id, task.text)}
                  >
                    <Edit2 size={16} />
                  </button>
                  <button 
                    type="button"
                    title="Delete task"
                    className="action-btn delete" 
                    onClick={() => deleteTask(task.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Action Controls */}
      {tasks.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bottom-actions"
        >
          <button
            type="button"
            className="btn-clear-completed"
            disabled={stats.completed === 0}
            onClick={() => setTasks(tasks.filter(t => !t.completed))}
          >
            Clear Completed {stats.completed > 0 ? `(${stats.completed})` : ''}
          </button>
          <button
            type="button"
            className="btn-clear-all"
            onClick={() => {
              if (window.confirm("Are you sure you want to clear all tasks?")) {
                setTasks([]);
              }
            }}
          >
            Clear All
          </button>
        </motion.div>
      )}
    </div>
  );
};

export default App;
