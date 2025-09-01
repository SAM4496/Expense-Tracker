import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  // State for all entries
  const [entries, setEntries] = useState([]);
  
  // State for form inputs
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [type, setType] = useState('expense');
  const [errors, setErrors] = useState({});
  
  // Multi-user state
  const [currentUser, setCurrentUser] = useState('Sam');
  const [users, setUsers] = useState(['Sam']);
  const [newUserName, setNewUserName] = useState('');
  const [showAddUser, setShowAddUser] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  
  // Context menu state
  const [contextMenu, setContextMenu] = useState({
    visible: false,
    x: 0,
    y: 0,
    user: null
  });
  
  // Confirmation dialog state
  const [showConfirmation, setShowConfirmation] = useState({
    visible: false,
    user: null
  });

  // Load users from localStorage FIRST
  useEffect(() => {
    try {
      console.log('Loading users from localStorage...');
      const savedUsers = localStorage.getItem('expenseTrackerUsers');
      const savedCurrentUser = localStorage.getItem('expenseTrackerCurrentUser');
      
      if (savedUsers && savedUsers !== 'undefined' && savedUsers !== 'null') {
        const parsedUsers = JSON.parse(savedUsers);
        if (Array.isArray(parsedUsers) && parsedUsers.length > 0) {
          setUsers(parsedUsers);
          console.log('Loaded users:', parsedUsers);
          
          if (savedCurrentUser && parsedUsers.includes(savedCurrentUser)) {
            setCurrentUser(savedCurrentUser);
            console.log('Set current user to:', savedCurrentUser);
          } else if (parsedUsers.length > 0) {
            setCurrentUser(parsedUsers[0]);
            console.log('Set current user to first user:', parsedUsers[0]);
          }
        }
      } else {
        localStorage.setItem('expenseTrackerUsers', JSON.stringify(['Sam']));
        localStorage.setItem('expenseTrackerCurrentUser', 'Sam');
        console.log('First time load - saved default user Sam');
      }
      
      setIsLoaded(true);
    } catch (error) {
      console.error('Error loading users:', error);
      setUsers(['Sam']);
      setCurrentUser('Sam');
      setIsLoaded(true);
    }
  }, []);

  // Load entries for current user
  useEffect(() => {
    if (!isLoaded || !currentUser) return;
    
    try {
      console.log(`Loading entries for user: ${currentUser}`);
      const storageKey = `expenseTrackerEntries_${currentUser}`;
      const savedEntries = localStorage.getItem(storageKey);
      
      if (savedEntries && savedEntries !== 'undefined' && savedEntries !== 'null') {
        const parsedEntries = JSON.parse(savedEntries);
        if (Array.isArray(parsedEntries)) {
          setEntries(parsedEntries);
          console.log(`Loaded ${parsedEntries.length} entries for ${currentUser}:`, parsedEntries);
        } else {
          setEntries([]);
        }
      } else {
        setEntries([]);
        console.log(`No entries found for ${currentUser}`);
      }
    } catch (error) {
      console.error('Error loading entries:', error);
      setEntries([]);
      localStorage.removeItem(`expenseTrackerEntries_${currentUser}`);
    }
  }, [currentUser, isLoaded]);

  // Save entries whenever they change
  useEffect(() => {
    if (!isLoaded || !currentUser) return;
    
    try {
      const storageKey = `expenseTrackerEntries_${currentUser}`;
      localStorage.setItem(storageKey, JSON.stringify(entries));
      console.log(`Saved ${entries.length} entries for ${currentUser}`);
    } catch (error) {
      console.error('Error saving entries:', error);
    }
  }, [entries, currentUser, isLoaded]);

  // Save users list whenever it changes
  useEffect(() => {
    if (!isLoaded) return;
    
    try {
      localStorage.setItem('expenseTrackerUsers', JSON.stringify(users));
      console.log('Saved users list:', users);
    } catch (error) {
      console.error('Error saving users:', error);
    }
  }, [users, isLoaded]);

  // Save current user whenever it changes
  useEffect(() => {
    if (!isLoaded) return;
    
    try {
      localStorage.setItem('expenseTrackerCurrentUser', currentUser);
      console.log('Saved current user:', currentUser);
    } catch (error) {
      console.error('Error saving current user:', error);
    }
  }, [currentUser, isLoaded]);

  // Close context menu when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      setContextMenu({ visible: false, x: 0, y: 0, user: null });
    };

    if (contextMenu.visible) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [contextMenu.visible]);

  const categories = {
    expense: ['Food', 'Transport', 'Entertainment', 'Bills', 'Shopping', 'Healthcare', 'Other'],
    income: ['Salary', 'Freelance', 'Investment', 'Gift', 'Other']
  };

  const calculateTotals = () => {
    const totalIncome = entries
      .filter(entry => entry.type === 'income')
      .reduce((sum, entry) => sum + entry.amount, 0);
    
    const totalExpenses = entries
      .filter(entry => entry.type === 'expense')
      .reduce((sum, entry) => sum + entry.amount, 0);
    
    const balance = totalIncome - totalExpenses;
    
    return { totalIncome, totalExpenses, balance };
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!description.trim()) {
      newErrors.description = 'Description is required';
    }
    
    if (!amount || amount <= 0) {
      newErrors.amount = 'Amount must be greater than 0';
    }
    
    if (!category) {
      newErrors.category = 'Category is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const addEntry = (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    const newEntry = {
      id: Date.now(),
      description: description.trim(),
      amount: parseFloat(amount),
      category,
      type,
      date: new Date().toLocaleDateString()
    };

    const updatedEntries = [...entries, newEntry];
    setEntries(updatedEntries);
    console.log('Added new entry:', newEntry);
    
    setDescription('');
    setAmount('');
    setCategory('');
    setErrors({});
  };

  const deleteEntry = (id) => {
    const updatedEntries = entries.filter(entry => entry.id !== id);
    setEntries(updatedEntries);
    console.log('Deleted entry with id:', id);
  };

  const addNewUser = () => {
    const trimmedName = newUserName.trim();
    if (trimmedName && !users.includes(trimmedName)) {
      const updatedUsers = [...users, trimmedName];
      setUsers(updatedUsers);
      setNewUserName('');
      setShowAddUser(false);
      setCurrentUser(trimmedName);
      console.log('Added new user:', trimmedName);
    }
  };

  // Handle right-click on user button
  const handleUserRightClick = (e, user) => {
    e.preventDefault();
    
    // Don't show context menu for Sam or if it's the only user
    if (user === 'Sam' || users.length <= 1) {
      return;
    }

    setContextMenu({
      visible: true,
      x: e.pageX,
      y: e.pageY,
      user: user
    });
  };

  // Handle remove user from context menu
  const handleRemoveUserClick = () => {
    setContextMenu({ visible: false, x: 0, y: 0, user: null });
    setShowConfirmation({
      visible: true,
      user: contextMenu.user
    });
  };

  // Confirm user removal
  const confirmRemoveUser = () => {
    const userToRemove = showConfirmation.user;
    if (userToRemove && users.length > 1 && userToRemove !== 'Sam') {
      const updatedUsers = users.filter(user => user !== userToRemove);
      setUsers(updatedUsers);
      
      // If removing current user, switch to first available user
      if (currentUser === userToRemove) {
        setCurrentUser(updatedUsers[0]);
      }
      
      // Remove user's data from localStorage
      localStorage.removeItem(`expenseTrackerEntries_${userToRemove}`);
      console.log('Removed user:', userToRemove);
    }
    
    setShowConfirmation({ visible: false, user: null });
  };

  // Cancel user removal
  const cancelRemoveUser = () => {
    setShowConfirmation({ visible: false, user: null });
  };

  const switchUser = (user) => {
    setCurrentUser(user);
    console.log('Switched to user:', user);
  };

  const { totalIncome, totalExpenses, balance } = calculateTotals();

  if (!isLoaded) {
    return (
      <div className="app loading">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading your expense tracker...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="container">
        <header>
          <h1>💰 Expense Tracker</h1>
          <p>Track your income and expenses with ease</p>
        </header>

        {/* User Management Section */}
        <div className="user-management">
          <div className="user-selector">
            <h3>Select User:</h3>
            <div className="user-buttons">
              {users.map(user => (
                <div key={user} className="user-item">
                  <button
                    className={`user-btn ${currentUser === user ? 'active' : ''}`}
                    onClick={() => switchUser(user)}
                    onContextMenu={(e) => handleUserRightClick(e, user)}
                    title={user !== 'Sam' && users.length > 1 ? 'Right-click to remove user' : ''}
                  >
                    👤 {user}
                  </button>
                </div>
              ))}
              <button
                className="add-user-toggle-btn"
                onClick={() => setShowAddUser(!showAddUser)}
              >
                ➕ Add User
              </button>
            </div>
            
            {/* Add New User Form */}
            {showAddUser && (
              <div className="add-user-form">
                <input
                  type="text"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="Enter new user name"
                  maxLength={20}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      addNewUser();
                    }
                  }}
                />
                <div className="add-user-buttons">
                  <button onClick={addNewUser} disabled={!newUserName.trim() || users.includes(newUserName.trim())}>
                    Add
                  </button>
                  <button onClick={() => {
                    setShowAddUser(false);
                    setNewUserName('');
                  }}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
            
            <p className="current-user">Currently tracking: <strong>{currentUser}</strong></p>
          </div>
        </div>

        {/* Context Menu */}
        {contextMenu.visible && (
          <div 
            className="context-menu" 
            style={{ 
              left: contextMenu.x, 
              top: contextMenu.y 
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="context-menu-item" onClick={handleRemoveUserClick}>
              <span className="context-menu-icon">🗑️</span>
              Remove User
            </div>
          </div>
        )}

        {/* Confirmation Dialog */}
        {showConfirmation.visible && (
          <div className="confirmation-overlay">
            <div className="confirmation-dialog">
              <div className="confirmation-header">
                <span className="confirmation-icon">⚠️</span>
                <h3>Remove User</h3>
              </div>
              <p>
                Are you sure you want to remove <strong>{showConfirmation.user}</strong>? 
                <br />
                <span className="warning-text">This will permanently delete all their data!</span>
              </p>
              <div className="confirmation-buttons">
                <button className="confirm-btn" onClick={confirmRemoveUser}>
                  Remove
                </button>
                <button className="cancel-btn" onClick={cancelRemoveUser}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Summary Cards */}
        <div className="summary-cards">
          <div className="card income">
            <h3>Total Income</h3>
            <p className="amount">₹{totalIncome.toLocaleString()}</p>
          </div>
          <div className="card expense">
            <h3>Total Expenses</h3>
            <p className="amount">₹{totalExpenses.toLocaleString()}</p>
          </div>
          <div className={`card balance ${balance >= 0 ? 'positive' : 'negative'}`}>
            <h3>Balance</h3>
            <p className="amount">₹{balance.toLocaleString()}</p>
          </div>
        </div>

        {/* Add Entry Form */}
        <div className="form-section">
          <h2>Add New Entry for {currentUser}</h2>
          <form onSubmit={addEntry} className="entry-form">
            <div className="form-row">
              <div className="form-group">
                <label>Type</label>
                <select 
                  value={type} 
                  onChange={(e) => {
                    setType(e.target.value);
                    setCategory('');
                  }}
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Category</label>
                <select 
                  value={category} 
                  onChange={(e) => setCategory(e.target.value)}
                  className={errors.category ? 'error' : ''}
                >
                  <option value="">Select Category</option>
                  {categories[type].map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                {errors.category && <span className="error-text">{errors.category}</span>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Description</label>
                <input 
                  type="text" 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter description"
                  className={errors.description ? 'error' : ''}
                />
                {errors.description && <span className="error-text">{errors.description}</span>}
              </div>
              
              <div className="form-group">
                <label>Amount (₹)</label>
                <input 
                  type="number" 
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  className={errors.amount ? 'error' : ''}
                />
                {errors.amount && <span className="error-text">{errors.amount}</span>}
              </div>
            </div>

            <button type="submit" className="add-btn">
              Add {type === 'income' ? 'Income' : 'Expense'}
            </button>
          </form>
        </div>

        {/* Entries List */}
        <div className="entries-section">
          <h2>{currentUser}'s Recent Entries ({entries.length})</h2>
          {entries.length === 0 ? (
            <div className="no-entries">
              <p>No entries yet for {currentUser}. Add your first transaction above!</p>
            </div>
          ) : (
            <div className="entries-list">
              {entries.slice().reverse().map(entry => (
                <div key={entry.id} className={`entry-item ${entry.type}`}>
                  <div className="entry-info">
                    <div className="entry-header">
                      <span className="description">{entry.description}</span>
                      <span className={`amount ${entry.type}`}>
                        {entry.type === 'income' ? '+' : '-'}₹{entry.amount.toLocaleString()}
                      </span>
                    </div>
                    <div className="entry-details">
                      <span className="category">{entry.category}</span>
                      <span className="date">{entry.date}</span>
                    </div>
                  </div>
                  <button 
                    className="delete-btn"
                    onClick={() => deleteEntry(entry.id)}
                    title="Delete entry"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
