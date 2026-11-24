import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Trash2, Edit2, CheckCircle, RefreshCw, Layers } from 'lucide-react';

const App = () => {
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem('vtodo_tasks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [inputValue, setInputValue] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [editId, setEditId] = useState(null);
  const [editValue, setEditValue] = useState('');

  // Persist to local storage
  useEffect(() => {
    localStorage.setItem('vtodo_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const newTask = {
      id: Date.now(),
      text: inputValue.trim(),
      completed: false,
      priority: 'Medium',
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

  return (
    <div className="container">
      <header>
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Vision Tasker
        </motion.h1>
        <p className="subtitle">Focus on what matters. Track your productivity.</p>
      </header>

      {/* Stats Section */}
      <div className="progress-container">
        <div className="progress-header">
          <span>Your Progress</span>
          <span>{stats.progress}% Done ({stats.completed}/{stats.total})</span>
        </div>
        <div className="progress-bar">
          <motion.div
            className="progress-fill"
            initial={{ width: 0 }}
            animate={{ width: `${stats.progress}%` }}
          />
        </div>
      </div>

      {/* Input Group */}
      <form className="input-group" onSubmit={addTask}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <input
            className="primary-input"
            type="text"
            placeholder="What needs to be done?"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
          <button type="submit" className="add-btn">
            <Plus size={20} />
            <span>Add Task</span>
          </button>
        </div>

        {/* Search & Filter */}
        <div style={{ display: 'flex', gap: '8px', marginTop: '1rem' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search
              size={18}
              style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}
            />
            <input
              className="primary-input"
              style={{ paddingLeft: '40px', width: '100%', height: '42px' }}
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </form>

      {/* Filter Chips */}
      <div className="filter-container">
        {['all', 'pending', 'completed'].map(f => (
          <button
            key={f}
            className={`filter-chip ${filter === f ? 'active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Tasks List */}
      <div className="todo-list">
        <AnimatePresence mode='popLayout'>
          {filteredTasks.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}
            >
              <Layers size={48} style={{ opacity: 0.4, marginBottom: '1rem', color: 'var(--primary)' }} />
              <p>No tasks found.</p>
            </motion.div>
          ) : (
            filteredTasks.map((task) => (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, scale: 0.9, x: -20 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.9, x: 20 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className="todo-item"
              >
                <div
                  className={`todo-check ${task.completed ? 'completed' : ''}`}
                  onClick={() => toggleComplete(task.id)}
                >
                  {task.completed && <CheckCircle size={14} color="white" />}
                </div>

                {editId === task.id ? (
                  <input
                    autoFocus
                    className="todo-text edit-input"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onBlur={() => saveEdit(task.id)}
                    onKeyDown={(e) => e.key === 'Enter' && saveEdit(task.id)}
                  />
                ) : (
                  <span className={`todo-text ${task.completed ? 'completed' : ''}`}>
                    {task.text}
                  </span>
                )}

                <div className="todo-actions">
                  <button className="action-btn" onClick={() => startEdit(task.id, task.text)}>
                    <Edit2 size={16} />
                  </button>
                  <button className="action-btn delete" onClick={() => deleteTask(task.id)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {tasks.length > 0 && stats.completed > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center' }}
        >
          <button
            className="filter-chip"
            style={{ display: 'flex', gap: '6px', alignItems: 'center' }}
            onClick={() => setTasks(tasks.filter(t => !t.completed))}
          >
            <RefreshCw size={14} /> Clear Completed
          </button>
        </motion.div>
      )}
    </div>
  );
};

export default App;
