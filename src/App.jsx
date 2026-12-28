import { useEffect, useMemo, useState } from 'react';
import { getGreeting } from './greeting.js';
import { createReminders, formatLongDate } from './reminders.js';
import { getGoalProgress, getGoalSummary } from './goalProgress.js';
import { getDailySummary, isOnTodaysPlan } from './progress.js';

const weekdayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const weekdayShort = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const allDays = [1, 2, 3, 4, 5, 6, 7];

const starterTasks = [
  { id: 1, title: 'Review weekly priorities', time: '09:00 AM', priority: 'High', done: true },
  { id: 2, title: 'Finish project proposal', time: '11:30 AM', priority: 'High', done: false },
  { id: 3, title: 'Take a mindful lunch break', time: '01:00 PM', priority: 'Medium', done: false },
  { id: 4, title: 'Read for 20 minutes', time: '06:00 PM', priority: 'Low', done: false },
];

const starterHabits = [
  { id: 1, name: 'Morning movement', icon: '☀', detail: '15 min stretch', done: true },
  { id: 2, name: 'Drink enough water', icon: '◉', detail: '8 glasses', done: false },
  { id: 3, name: 'Read a little', icon: '▤', detail: '20 minutes', done: false },
];

const starterGoals = [
  { id: 1, name: 'Build a consistent routine', category: 'PERSONAL', progress: 68, color: 'purple' },
  { id: 2, name: 'Learn something new each week', category: 'LEARNING', progress: 42, color: 'orange' },
];

const navigation = [
  { label: 'Overview', icon: 'overview', target: 'overview' },
  { label: 'Reminders', icon: 'reminders', target: 'reminders' },
  { label: 'My tasks', icon: 'tasks', target: 'tasks' },
  { label: 'Habits', icon: 'habits', target: 'habits' },
  { label: 'My goals', icon: 'goals', target: 'goals' },
];

function NavigationIcon({ name }) {
  const paths = {
    overview: 'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z',
    reminders: 'M12 8v4l2.8 1.8 M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
    tasks: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
    habits: 'M20 4C11 4 5 7.8 5 14a6 6 0 0 0 6 6c6.2 0 9-7 9-16ZM4 21c2-5 5-8 10-11',
    goals: 'M20 11.5a8.5 8.5 0 1 1-5.7-8.1M12 8v4l3 2M16 3h5v5M21 3l-9 9',
  };

  return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d={paths[name]} /></svg>;
}

function load(key, fallback) {
  try {
    const saved = JSON.parse(localStorage.getItem(`daylight-${key}`));
    return saved ?? fallback;
  } catch {
    return fallback;
  }
}

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function fromDateKey(key) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function formatShortDate(key) {
  return fromDateKey(key).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function loadTasks() {
  const currentDate = toDateKey(new Date());
  return load('tasks', starterTasks).map((task) => {
    const done = task.done === true || task.done === 1 || task.done === 'true';
    return {
      ...task,
      done,
      // Older versions did not save a task date or a completion date. Start
      // tracking both from this visit instead of guessing.
      scheduledDate: task.scheduledDate ?? currentDate,
      completedOn: done ? task.completedOn ?? currentDate : undefined,
    };
  });
}

function getWeekDays(baseDate) {
  const monday = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    return date;
  });
}

function readHabitData() {
  const currentDate = toDateKey(new Date());
  const savedHabits = load('habits-v2', null);
  const completions = load('habit-completions', {});
  let habits = savedHabits;
  let nextCompletions = completions && typeof completions === 'object' ? completions : {};

  if (!Array.isArray(habits)) {
    let legacyRecords = [];
    try {
      legacyRecords = Object.keys(localStorage)
        .filter((key) => /^daylight-habits-\d{4}-\d{2}-\d{2}$/.test(key))
        .map((key) => ({ date: key.slice('daylight-habits-'.length), habits: load(key.slice('daylight-'.length), null) }))
        .filter((record) => Array.isArray(record.habits))
        .sort((a, b) => a.date.localeCompare(b.date));
    } catch {
      legacyRecords = [];
    }

    const currentRecord = legacyRecords.find((record) => record.date === currentDate);
    const latestRecord = legacyRecords[legacyRecords.length - 1];
    habits = currentRecord?.habits ?? latestRecord?.habits ?? starterHabits;
    legacyRecords.forEach((record) => {
      if (!nextCompletions[record.date]) {
        nextCompletions[record.date] = record.habits.filter((habit) => habit.done).map((habit) => habit.id);
      }
    });
    if (!legacyRecords.length && !nextCompletions[currentDate]) {
      nextCompletions[currentDate] = starterHabits.filter((habit) => habit.done).map((habit) => habit.id);
    }
  }

  return {
    habits: habits.map(({ done, ...habit }) => ({
      ...habit,
      detail: habit.detail ?? '',
      days: Array.isArray(habit.days) ? habit.days : [...allDays],
      startDate: habit.startDate ?? currentDate,
      scheduleHistory: Array.isArray(habit.scheduleHistory) ? habit.scheduleHistory : [],
    })),
    completions: nextCompletions,
  };
}

function toTimeInput(value) {
  if (/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value ?? '')) return value;
  const match = value?.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return '';
  let hour = Number(match[1]) % 12;
  if (match[3].toUpperCase() === 'PM') hour += 12;
  return `${String(hour).padStart(2, '0')}:${match[2]}`;
}

function toDisplayTime(value) {
  if (!value) return 'Anytime';
  const [hours, minutes] = value.split(':').map(Number);
  const suffix = hours >= 12 ? 'PM' : 'AM';
  return `${String(hours % 12 || 12).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${suffix}`;
}

function App() {
  const [greeting, setGreeting] = useState(getGreeting);
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const dateKey = toDateKey(currentDate);
  const formattedDate = currentDate.toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });
  const [tasks, setTasks] = useState(loadTasks);
  const [initialHabitData] = useState(readHabitData);
  const [habits, setHabits] = useState(() => initialHabitData.habits);
  const [habitCompletions, setHabitCompletions] = useState(() => initialHabitData.completions);
  const [selectedDate, setSelectedDate] = useState(dateKey);
  const weekDays = useMemo(() => getWeekDays(fromDateKey(selectedDate)), [selectedDate]);
  const [taskSearch, setTaskSearch] = useState('');
  const [focusSeconds, setFocusSeconds] = useState(25 * 60);
  const [focusRunning, setFocusRunning] = useState(false);
  const [goals, setGoals] = useState(() => load('goals', starterGoals));
  const [dismissedReminders, setDismissedReminders] = useState(() => load('reminders-dismissed', {}));
  const [activeNav, setActiveNav] = useState('Overview');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [taskTime, setTaskTime] = useState('');
  const [taskDate, setTaskDate] = useState('');
  const [showHabitForm, setShowHabitForm] = useState(false);
  const [editingHabitId, setEditingHabitId] = useState(null);
  const [habitName, setHabitName] = useState('');
  const [habitDetail, setHabitDetail] = useState('');
  const [habitDays, setHabitDays] = useState([...allDays]);
  const [habitIcon, setHabitIcon] = useState('✦');
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [editingGoalId, setEditingGoalId] = useState(null);
  const [goalName, setGoalName] = useState('');
  const [goalDescription, setGoalDescription] = useState('');
  const [goalDeadline, setGoalDeadline] = useState('');
  const [goalCategory, setGoalCategory] = useState('PERSONAL');
  const [goalProgress, setGoalProgress] = useState('0');
  const [goalMilestones, setGoalMilestones] = useState([]);
  const [milestoneDraft, setMilestoneDraft] = useState('');

  useEffect(() => localStorage.setItem('daylight-tasks', JSON.stringify(tasks)), [tasks]);
  useEffect(() => localStorage.setItem('daylight-habits-v2', JSON.stringify(habits)), [habits]);
  useEffect(() => localStorage.setItem('daylight-habit-completions', JSON.stringify(habitCompletions)), [habitCompletions]);
  useEffect(() => localStorage.setItem('daylight-goals', JSON.stringify(goals)), [goals]);
  useEffect(() => localStorage.setItem('daylight-reminders-dismissed', JSON.stringify(dismissedReminders)), [dismissedReminders]);

  useEffect(() => setSelectedDate(dateKey), [dateKey]);

  useEffect(() => {
    if (!focusRunning) return undefined;
    const timerId = window.setInterval(() => {
      setFocusSeconds((seconds) => {
        if (seconds <= 1) {
          setFocusRunning(false);
          return 0;
        }
        return seconds - 1;
      });
    }, 1000);
    return () => window.clearInterval(timerId);
  }, [focusRunning]);

  useEffect(() => {
    const refreshClock = () => {
      setGreeting(getGreeting());
      setCurrentDate(new Date());
    };
    const timerId = window.setInterval(refreshClock, 60_000);
    return () => window.clearInterval(timerId);
  }, []);

  useEffect(() => {
    const sections = navigation.map(({ target }) => document.getElementById(target)).filter(Boolean);
    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) {
        const item = navigation.find(({ target }) => target === visible.target.id);
        if (item) setActiveNav(item.label);
      }
    }, { rootMargin: '-20% 0px -55% 0px', threshold: [0, 0.15, 0.35] });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!showForm && !showHabitForm && !showGoalForm) return undefined;
    function closeOnEscape(event) {
      if (event.key === 'Escape') {
        setShowForm(false);
        setShowHabitForm(false);
        setShowGoalForm(false);
      }
    }
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [showForm, showHabitForm, showGoalForm]);

  const timerLabel = `${String(Math.floor(focusSeconds / 60)).padStart(2, '0')}:${String(focusSeconds % 60).padStart(2, '0')}`;
  const focusProgress = ((25 * 60 - focusSeconds) / (25 * 60)) * 100;
  const selectedDayIndex = (fromDateKey(selectedDate).getDay() + 6) % 7 + 1;
  const scheduledHabits = habits.filter((habit) => habit.days.includes(selectedDayIndex));
  const completedHabitIds = Array.isArray(habitCompletions[selectedDate]) ? habitCompletions[selectedDate] : [];
  const completedHabitCount = scheduledHabits.filter((habit) => completedHabitIds.includes(habit.id)).length;
  const todayDayIndex = (currentDate.getDay() + 6) % 7 + 1;
  // One set of tasks drives the list, the banner, the tiles and every count.
  const todayTasks = tasks.filter((task) => isOnTodaysPlan(task, dateKey));
  const matchesSearch = (task) => task.title.toLowerCase().includes(taskSearch.trim().toLowerCase());
  const visibleTasks = todayTasks.filter(matchesSearch);
  const otherTasks = tasks.filter((task) => !isOnTodaysPlan(task, dateKey) && matchesSearch(task));
  const todayHabits = habits.filter((habit) => habit.days.includes(todayDayIndex));
  const todayCompletedIds = Array.isArray(habitCompletions[dateKey]) ? habitCompletions[dateKey] : [];
  const dailySummary = getDailySummary(todayTasks, todayHabits, todayCompletedIds);
  const { totalTasks, completedTasks, remainingTasks } = dailySummary;
  const progress = dailySummary.percentage;
  const goalSummary = getGoalSummary(goals);

  const reminders = useMemo(() => createReminders({
    tasks, habits, habitCompletions, goals, dismissedReminders, currentDate,
  }), [currentDate, tasks, habits, habitCompletions, goals, dismissedReminders]);

  function navigateTo(item) {
    setActiveNav(item.label);
    document.getElementById(item.target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function resetFocusTimer() {
    setFocusRunning(false);
    setFocusSeconds(25 * 60);
  }

  function openAdd() {
    setEditingId(null);
    setTitle('');
    setPriority('Medium');
    setTaskTime('');
    setTaskDate(dateKey);
    setShowForm(true);
  }

  function openEdit(task) {
    setEditingId(task.id);
    setTitle(task.title);
    setPriority(task.priority);
    setTaskTime(toTimeInput(task.time));
    setTaskDate(task.scheduledDate ?? dateKey);
    setShowForm(true);
  }

  function saveTask(event) {
    event.preventDefault();
    if (!title.trim()) return;
    const time = toDisplayTime(taskTime);
    if (editingId) {
      setTasks((currentTasks) => currentTasks.map((task) => task.id === editingId
        ? { ...task, title: title.trim(), priority, time, scheduledDate: taskDate }
        : task));
    } else {
      setTasks((currentTasks) => [{ id: Date.now(), title: title.trim(), time, priority, done: false, scheduledDate: taskDate }, ...currentTasks]);
    }
    setShowForm(false);
  }

  function openHabit(habit) {
    setEditingHabitId(habit?.id ?? null);
    setHabitName(habit?.name ?? '');
    setHabitDetail(habit?.detail ?? '');
    setHabitDays(habit?.days ?? [...allDays]);
    setHabitIcon(habit?.icon ?? '✦');
    setShowHabitForm(true);
  }

  function saveHabit(event) {
    event.preventDefault();
    if (!habitName.trim() || habitDays.length === 0) return;
    const nextHabit = {
      id: editingHabitId ?? Date.now(),
      name: habitName.trim(),
      detail: habitDetail.trim(),
      days: [...habitDays].sort((a, b) => a - b),
      icon: habitIcon,
      startDate: editingHabitId
        ? habits.find((habit) => habit.id === editingHabitId)?.startDate ?? dateKey
        : dateKey,
      scheduleHistory: editingHabitId
        ? habits.find((habit) => habit.id === editingHabitId)?.scheduleHistory ?? []
        : [],
    };
    const existingHabit = habits.find((habit) => habit.id === editingHabitId);
    if (existingHabit && existingHabit.days.join(',') !== nextHabit.days.join(',')) {
      nextHabit.scheduleHistory = [
        ...nextHabit.scheduleHistory,
        { effectiveFrom: dateKey, days: [...existingHabit.days] },
      ];
    }
    setHabits(editingHabitId
      ? habits.map((habit) => habit.id === editingHabitId ? { ...habit, ...nextHabit } : habit)
      : [...habits, nextHabit]);
    setShowHabitForm(false);
  }

  function toggleHabitDay(day) {
    setHabitDays(habitDays.includes(day)
      ? habitDays.filter((item) => item !== day)
      : [...habitDays, day]);
  }

  function removeHabit(id) {
    if (window.confirm('Delete this habit? Its saved completion history will remain on this device.')) {
      setHabits(habits.filter((habit) => habit.id !== id));
    }
  }

  function openGoal(goal) {
    setEditingGoalId(goal?.id ?? null);
    setGoalName(goal?.name ?? '');
    setGoalDescription(goal?.description ?? '');
    setGoalDeadline(goal?.deadline ?? '');
    setGoalCategory(goal?.category ?? 'PERSONAL');
    setGoalProgress(String(getGoalProgress(goal ?? {}) ?? 0));
    setGoalMilestones((goal?.milestones ?? []).map((milestone, index) => ({
      id: milestone.id ?? `${Date.now()}-${index}`,
      title: milestone.title ?? milestone.name ?? '',
      done: Boolean(milestone.done),
    })));
    setMilestoneDraft('');
    setShowGoalForm(true);
  }

  function addGoalMilestone() {
    const nextTitle = milestoneDraft.trim();
    if (!nextTitle) return;
    setGoalMilestones((previous) => [...previous, {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      title: nextTitle,
      done: false,
    }]);
    setMilestoneDraft('');
  }

  function toggleGoalMilestone(goalId, milestoneId) {
    setGoals((previous) => previous.map((goal) => {
      if (goal.id !== goalId) return goal;
      const milestones = (goal.milestones ?? []).map((milestone) => milestone.id === milestoneId
        ? { ...milestone, done: !milestone.done }
        : milestone);
      return { ...goal, milestones, progress: getGoalProgress({ ...goal, milestones }) };
    }));
  }

  function saveGoal(event) {
    event.preventDefault();
    if (!goalName.trim()) return;
    const manualValue = Math.max(0, Math.min(100, Number(goalProgress) || 0));
    const milestones = goalMilestones.map((milestone) => ({ ...milestone }));
    const value = milestones.length
      ? getGoalProgress({ milestones })
      : manualValue;
    const categoryColors = { PERSONAL: 'purple', LEARNING: 'blue', HEALTH: 'teal', CAREER: 'amber' };
    const goalDetails = {
      name: goalName.trim(),
      description: goalDescription.trim(),
      deadline: goalDeadline,
      category: goalCategory,
      progress: value,
      milestones,
      color: categoryColors[goalCategory] ?? 'purple',
    };
    if (editingGoalId) {
      setGoals(goals.map((goal) => goal.id === editingGoalId
        ? { ...goal, ...goalDetails }
        : goal));
    } else {
      setGoals([...goals, {
        id: Date.now(), ...goalDetails,
      }]);
    }
    setShowGoalForm(false);
  }

  function toggleTask(id) {
    setTasks((currentTasks) => currentTasks.map((task) => task.id === id ? { ...task, done: !task.done, completedOn: task.done ? undefined : dateKey } : task));
  }

  function deleteTask(id) {
    setTasks((currentTasks) => currentTasks.filter((task) => task.id !== id));
  }

  function toggleHabit(id) {
    setHabitCompletions((currentCompletions) => {
      const current = currentCompletions[selectedDate] ?? [];
      const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
      return { ...currentCompletions, [selectedDate]: next };
    });
  }

  function removeGoal(id) {
    if (window.confirm('Delete this goal?')) setGoals(goals.filter((goal) => goal.id !== id));
  }

  function dismissReminder(reminder) {
    setDismissedReminders((previous) => ({ ...previous, [reminder.key]: true }));
  }

  function completeReminder(reminder) {
    if (reminder.taskId !== undefined) {
      setTasks((previous) => previous.map((task) => task.id === reminder.taskId ? { ...task, done: true, completedOn: dateKey } : task));
    }
    if (reminder.habitId !== undefined) {
      setSelectedDate(reminder.date);
      setHabitCompletions((previous) => {
        const current = previous[reminder.date] ?? [];
        return current.includes(reminder.habitId)
          ? previous
          : { ...previous, [reminder.date]: [...current, reminder.habitId] };
      });
    }
    const destination = navigation.find((item) => item.target === reminder.target);
    if (destination) navigateTo(destination);
  }

  const renderTask = (task, showDate = false) => (
    <div className={`task-row ${task.done ? 'task-done' : ''}`} key={task.id}>
      <button className={`check-button ${task.done ? 'checked' : ''}`} aria-label={task.done ? `Mark ${task.title} incomplete` : `Complete ${task.title}`} aria-pressed={task.done} onClick={() => toggleTask(task.id)}>{task.done ? '✓' : ''}</button>
      <div className="task-main"><span className="task-name">{task.title}</span><span className="task-time"><span aria-hidden="true">◷</span> {showDate && `${formatShortDate(task.scheduledDate)} · `}{task.time}</span></div>
      <span className={`priority priority-${task.priority.toLowerCase()}`}><i />{task.priority}</span>
      <div className="item-actions task-actions"><button className="item-action" aria-label={`Edit ${task.title}`} onClick={() => openEdit(task)}>✎</button><button className="item-action delete-action" aria-label={`Delete ${task.title}`} onClick={() => deleteTask(task.id)}>×</button></div>
    </div>
  );

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#overview" onClick={() => navigateTo(navigation[0])}>
          <span className="brand-mark" aria-hidden="true" />
          <span className="brand-wordmark">Daymark<span className="brand-dot">.</span><small>PLAN WITH PURPOSE</small></span>
        </a>
        <div className="nav-caption">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          {navigation.map((item) => (
            <button
              key={item.label}
              className={`nav-link ${activeNav === item.label ? 'selected' : ''}`}
              aria-current={activeNav === item.label ? 'location' : undefined}
              onClick={() => navigateTo(item)}
            >
              <span className="nav-icon"><NavigationIcon name={item.icon} /></span>
              <span>{item.label}</span>
              {item.label === 'My tasks' && <span className="nav-count">{remainingTasks}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="quote-card">
            <span className="quote-spark" aria-hidden="true">✦</span>
            <p>Small steps every day add up to big change.</p>
            <span className="quote-author">A NOTE TO YOURSELF</span>
          </div>
          <div className="profile">
            <div className="avatar" aria-hidden="true">✦</div>
            <div><strong>Your personal space</strong><small>A little better, each day</small></div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <a className="mobile-brand" href="#overview" onClick={() => navigateTo(navigation[0])}>
            <span className="brand-mark" aria-hidden="true" />Daymark<span className="brand-dot">.</span>
          </a>
          <label className="task-search">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.6" /><path d="m16 16 4.2 4.2" /></svg>
            <input aria-label="Search tasks" type="search" placeholder="Search your tasks" value={taskSearch} onChange={(event) => setTaskSearch(event.target.value)} />
          </label>
          <time className="top-date" dateTime={dateKey}>{formattedDate}</time>
        </header>

        <div className="content-wrap">
          <section className="welcome" id="overview">
            <div className="welcome-copy">
              <div className="eyebrow">{formattedDate.toUpperCase()}</div>
              <h1>{greeting}</h1>
              <p>Make a little space for what matters. One thoughtful step at a time.</p>
              <div className="welcome-task-note"><span className="welcome-note-icon" aria-hidden="true">✓</span><span><strong>{remainingTasks} {remainingTasks === 1 ? 'task' : 'tasks'} to go</strong><small>{completedTasks} of {totalTasks} {totalTasks === 1 ? 'task' : 'tasks'} checked off today</small></span></div>
            </div>
            <div className="welcome-art" aria-hidden="true"><img src={`${import.meta.env.BASE_URL}dahlia-welcome.svg`} alt="" /></div>
          </section>

          <section className="stats-grid" aria-label="Today's summary">
            <article className="stat-card">
              <div className="stat-top"><span className="stat-label">TODAY'S TASKS</span><span className="stat-icon blue" aria-hidden="true">☷</span></div>
              <div className="stat-value">{totalTasks}<span className="stat-note">on your plan</span></div>
              <div className="stat-foot">Your plan, your pace</div>
            </article>
            <article className="stat-card">
              <div className="stat-top"><span className="stat-label">COMPLETED</span><span className="stat-icon green" aria-hidden="true">✓</span></div>
              <div className="stat-value">{completedTasks}<span className="stat-note">of {totalTasks} tasks</span></div>
              <div className="stat-foot">Keep that momentum</div>
            </article>
            <article className="stat-card">
              <div className="stat-top"><span className="stat-label">DAILY PROGRESS</span><span className="stat-icon lilac" aria-hidden="true">↗</span></div>
              <div className="stat-value">{progress}<span className="percent">%</span><span className="stat-note">tasks + habits today</span></div>
              <div className="mini-progress" role="progressbar" aria-label="Daily progress across today's tasks and habits" aria-valuenow={progress} aria-valuemin="0" aria-valuemax="100"><span style={{ width: `${progress}%` }} /></div>
            </article>
            <article className="stat-card attention-stat">
              <a className="stat-link" href="#reminders" onClick={(event) => { event.preventDefault(); navigateTo(navigation[1]); }}>
                <div className="stat-top"><span className="stat-label">NEEDS ATTENTION</span><span className="stat-icon attention-icon" aria-hidden="true">!</span></div>
                <div className="stat-value">{reminders.length}<span className="stat-note">items to revisit</span></div>
                <div className="stat-foot">{reminders.length ? 'Open reminders' : 'You are all caught up'}</div>
              </a>
            </article>
          </section>

          <section className="dashboard-grid" aria-label="Your day">
            <article className="panel task-panel" id="tasks">
              <div className="panel-heading">
                <div><div className="panel-title-row"><h2>Today's tasks</h2><span className="pill-count">{remainingTasks} left</span></div><p>A clear list makes room for clear thinking.</p></div>
                <button className="text-button" onClick={openAdd}><span aria-hidden="true">＋</span> Add task</button>
              </div>
              <div className="task-list">
                {tasks.length === 0 ? <div className="empty-state">Nothing on your list yet. Add a task to get started.</div>
                  : visibleTasks.length > 0 ? visibleTasks.map((task) => renderTask(task))
                    : taskSearch.trim() ? otherTasks.length === 0 && <div className="empty-state">No tasks match “{taskSearch}”. Try a different search.</div>
                      : <div className="empty-state">Nothing planned for today. Add a task to get started.</div>}
                {otherTasks.length > 0 && <details className="other-tasks" open={taskSearch.trim() ? true : undefined}>
                  <summary>Upcoming and earlier tasks ({otherTasks.length})</summary>
                  {otherTasks.map((task) => renderTask(task, true))}
                </details>}
              </div>
              <div className="task-footer"><span><span className="tiny-dot green-dot" />{completedTasks} completed</span><span>{remainingTasks} remaining</span></div>
            </article>

            <aside className="widget-rail" aria-label="Planning tools">
              <article className="panel focus-panel" aria-labelledby="focus-title">
                <div className="widget-heading"><div><span className="widget-kicker">A MOMENT FOR YOU</span><h2 id="focus-title">Focus session</h2></div><span className="focus-duration">25 MIN</span></div>
                <div className="focus-content">
                  <div className="timer-ring" style={{ '--timer-progress': `${focusProgress}%` }} role="timer" aria-label={`Focus timer ${timerLabel}`} aria-live="off"><span>{timerLabel}</span></div>
                  <img className="focus-art" src={`${import.meta.env.BASE_URL}dahlia-focus.svg`} alt="" />
                </div>
                <p className="focus-caption" aria-live="polite">{focusSeconds === 0 ? 'Lovely work. Take a short break.' : focusRunning ? 'One thing at a time. You’ve got this.' : 'A little focus goes a long way.'}</p>
                <div className="focus-actions"><button className="focus-start" onClick={() => { if (focusSeconds === 0) setFocusSeconds(25 * 60); setFocusRunning(!focusRunning || focusSeconds === 0); }}>{focusRunning ? 'Pause' : focusSeconds === 0 ? 'Start again' : 'Start focus'}</button><button className="focus-reset" onClick={resetFocusTimer}>Reset</button></div>
              </article>

              <section className="panel reminders-panel" id="reminders" aria-labelledby="reminders-title">
                <div className="widget-heading reminder-heading"><div><span className="widget-kicker">A QUICK CHECK-IN</span><h2 id="reminders-title">Reminders</h2></div><span className={`reminder-total ${reminders.length ? 'has-reminders' : ''}`}>{reminders.length}</span></div>
                {reminders.length === 0 ? (
                  <div className="reminders-empty" role="status"><span aria-hidden="true">✓</span><div><strong>You're all caught up!</strong><p>Nothing needs your attention.</p></div></div>
                ) : (
                  <div className="reminder-list" aria-live="polite">
                    {reminders.map((reminder) => (
                      <article className="reminder-card" key={reminder.key}>
                        <span className="reminder-icon" aria-hidden="true">{reminder.icon}</span>
                        <div className="reminder-copy">
                          <div className="reminder-meta"><span className="reminder-type">{reminder.type}</span><time dateTime={reminder.date}>{formatLongDate(reminder.date)}</time></div>
                          <strong>{reminder.title}</strong><p>{reminder.message}</p>
                        </div>
                        <div className="reminder-actions">
                          <button className="reminder-view" onClick={() => {
                            if (reminder.habitId !== undefined) setSelectedDate(reminder.date);
                            const destination = navigation.find((item) => item.target === reminder.target);
                            if (destination) navigateTo(destination);
                          }}>View</button>
                          {reminder.canComplete && <button className="reminder-complete" onClick={() => completeReminder(reminder)}>Complete</button>}
                          <button className="reminder-dismiss" onClick={() => dismissReminder(reminder)} aria-label={`Dismiss reminder for ${reminder.title}`}>Dismiss</button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </aside>
          </section>

          <section className="panel habit-panel" id="habits">
            <div className="compact-heading">
              <div className="panel-title-row"><h2>Daily habits</h2><span className="pill-count" role="status">{completedHabitCount} of {scheduledHabits.length} done · {weekdayShort[selectedDayIndex - 1]}</span>{selectedDate !== dateKey && <button className="today-button" type="button" aria-label="Show today's habits" onClick={() => setSelectedDate(dateKey)}>Today</button>}</div>
              <div className="day-selector" role="group" aria-label="Choose a day to view habits">
                {weekDays.map((date, index) => {
                  const key = toDateKey(date);
                  const selected = key === selectedDate;
                  const isToday = key === dateKey;
                  return <button className={`day-choice ${selected ? 'selected' : ''} ${isToday ? 'is-today' : ''}`} key={key} aria-label={`${weekdayNames[index]}, ${date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}${isToday ? ', today' : ''}`} aria-pressed={selected} onClick={() => setSelectedDate(key)}><span>{weekdayShort[index]}</span><b>{date.getDate()}</b></button>;
                })}
              </div>
              <button className="text-button" onClick={() => openHabit()}><span aria-hidden="true">＋</span> Add habit</button>
            </div>
            <div className="habit-list">
              {scheduledHabits.length === 0 ? <div className="empty-state">No habits planned for {weekdayNames[selectedDayIndex - 1]}. Add one or edit a habit's schedule.</div> : scheduledHabits.map((habit) => {
                const done = completedHabitIds.includes(habit.id);
                return <div className={`habit-item ${done ? 'habit-complete' : ''}`} key={habit.id}>
                  <button className="habit-row" aria-pressed={done} aria-label={`Mark ${habit.name} ${done ? 'not done' : 'done'}`} onClick={() => toggleHabit(habit.id)}>
                    <span className={`habit-check ${done ? 'checked' : ''}`} aria-hidden="true">{done ? '✓' : ''}</span><span className="habit-symbol" aria-hidden="true">{habit.icon}</span><span className="habit-copy"><strong>{habit.name}</strong><small>{habit.detail || 'Daily practice'}</small></span>
                  </button>
                  <div className="item-actions habit-actions"><button className="item-action" aria-label={`Edit ${habit.name}`} onClick={() => openHabit(habit)}>✎</button><button className="item-action delete-action" aria-label={`Delete ${habit.name}`} onClick={() => removeHabit(habit.id)}>×</button></div>
                </div>;
              })}
            </div>
          </section>

          <section className="panel goals-panel" id="goals">
            <div className="compact-heading">
              <div className="panel-title-row"><h2>Long-term goals</h2><span className="pill-count">{goalSummary.activeCount} active · {goalSummary.completedCount} completed</span></div>
              <div className="goals-overall" title={goalSummary.trackedActiveCount ? `Average across ${goalSummary.trackedActiveCount} tracked active goal${goalSummary.trackedActiveCount === 1 ? '' : 's'}` : 'Add progress or milestones to track'}>
                <span>Overall</span>
                <div className="goal-summary-track" role="progressbar" aria-label="Overall progress across active goals with progress data" aria-valuenow={goalSummary.overallProgress} aria-valuemin="0" aria-valuemax="100"><span style={{ width: `${goalSummary.overallProgress}%` }} /></div>
                <strong>{goalSummary.overallProgress}%</strong>
              </div>
              <button className="text-button" onClick={() => openGoal()}><span aria-hidden="true">＋</span> Add goal</button>
            </div>
            <div className="goal-grid">{goals.length === 0 ? <div className="empty-state">No long-term goals yet. Add one to start tracking it.</div> : goals.map((goal) => {
              const progressValue = getGoalProgress(goal);
              const isComplete = progressValue !== null && progressValue >= 100;
              const isOverdue = Boolean(goal.deadline && goal.deadline < dateKey && !isComplete);
              const statusLabel = isComplete ? 'Completed' : isOverdue ? 'Overdue' : 'In progress';
              const milestones = goal.milestones ?? [];
              const completedMilestones = milestones.filter((milestone) => milestone.done).length;
              return <div className="goal-card" key={goal.id}>
                <div className="goal-line">
                  <strong className="goal-name">{goal.name}</strong>
                  <b className="goal-percent">{progressValue === null ? 'Not set' : `${Math.round(progressValue)}%`}</b>
                  <div className="item-actions goal-actions"><button className="item-action" aria-label={`Edit ${goal.name}`} onClick={() => openGoal(goal)}>✎</button><button className="item-action delete-action" aria-label={`Delete ${goal.name}`} onClick={() => removeGoal(goal.id)}>×</button></div>
                </div>
                {progressValue !== null && <div className="goal-track" role="progressbar" aria-label={`${goal.name} progress`} aria-valuenow={progressValue} aria-valuemin="0" aria-valuemax="100"><span className={isComplete ? 'complete' : isOverdue ? 'overdue' : 'active'} style={{ width: `${progressValue}%` }} /></div>}
                <div className="goal-meta">
                  <span className={`goal-category ${goal.color}`}>{goal.category}</span>
                  <span className={`goal-status ${isComplete ? 'status-complete' : isOverdue ? 'status-overdue' : 'status-active'}`}>{statusLabel}</span>
                  {goal.deadline && <span className="goal-deadline">Due {fromDateKey(goal.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>}
                </div>
                {(goal.description || milestones.length > 0) && <details className="goal-milestones">
                  <summary>{milestones.length > 0 ? `Milestones ${completedMilestones}/${milestones.length}` : 'Details'}</summary>
                  {goal.description && <p className="goal-description">{goal.description}</p>}
                  {milestones.length > 0 && <ul>{milestones.map((milestone) => <li key={milestone.id}><label><input type="checkbox" checked={Boolean(milestone.done)} onChange={() => toggleGoalMilestone(goal.id, milestone.id)} /><span className={milestone.done ? 'milestone-done' : ''}>{milestone.title}</span></label></li>)}</ul>}
                </details>}
              </div>;
            })}</div>
          </section>
          <footer className="page-footer">Made for your everyday <span>♡</span><span className="footer-right">A little better, every day.</span></footer>
        </div>
      </main>

      <nav className="mobile-nav" aria-label="Mobile navigation">
        {navigation.map((item) => (
          <button key={item.label} className={activeNav === item.label ? 'selected' : ''} aria-current={activeNav === item.label ? 'location' : undefined} onClick={() => navigateTo(item)}>
            <span aria-hidden="true"><NavigationIcon name={item.icon} /></span><small>{item.label === 'My tasks' ? 'Tasks' : item.label}</small>
            {item.label === 'My tasks' && remainingTasks > 0 && <i>{remainingTasks}</i>}
          </button>
        ))}
      </nav>

      {showForm && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowForm(false); }}>
          <form className="task-modal" onSubmit={saveTask} role="dialog" aria-modal="true" aria-labelledby="task-modal-title">
            <div className="modal-heading"><div><span className="eyebrow">YOUR DAILY PLAN</span><h2 id="task-modal-title">{editingId ? 'Edit task' : 'Add a task'}</h2><p>Give this task a name and a place in your day.</p></div><button type="button" className="close-button" onClick={() => setShowForm(false)} aria-label="Close task form">×</button></div>
            <label htmlFor="task-title">Task name</label>
            <input id="task-title" autoFocus maxLength="100" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Finish project proposal" required />
            <div className="form-field-grid">
              <div><label htmlFor="task-priority">Priority</label><select id="task-priority" value={priority} onChange={(event) => setPriority(event.target.value)}><option>High</option><option>Medium</option><option>Low</option></select></div>
              <div><label htmlFor="task-time">Time <span className="optional-label">Optional</span></label><input id="task-time" type="time" value={taskTime} onChange={(event) => setTaskTime(event.target.value)} /></div>
            </div>
            <label htmlFor="task-date">Scheduled day</label><input id="task-date" type="date" value={taskDate} onChange={(event) => setTaskDate(event.target.value)} required />
            <p className="form-hint">Choose when you plan to do this. Past unfinished tasks will appear in Reminders.</p>
            <div className="modal-actions"><button type="button" className="cancel-button" onClick={() => setShowForm(false)}>Cancel</button><button className="primary-button" type="submit">{editingId ? 'Save changes' : 'Add task'}</button></div>
          </form>
        </div>
      )}

      {showHabitForm && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowHabitForm(false); }}>
          <form className="task-modal" onSubmit={saveHabit} role="dialog" aria-modal="true" aria-labelledby="habit-modal-title">
            <div className="modal-heading"><div><span className="eyebrow">YOUR DAILY ROUTINE</span><h2 id="habit-modal-title">{editingHabitId ? 'Edit habit' : 'Add a habit'}</h2><p>Choose the days you want this habit to appear.</p></div><button type="button" className="close-button" onClick={() => setShowHabitForm(false)} aria-label="Close habit form">×</button></div>
            <label htmlFor="habit-name">Habit name</label><input id="habit-name" autoFocus maxLength="70" value={habitName} onChange={(event) => setHabitName(event.target.value)} placeholder="e.g. Take a short walk" required />
            <label htmlFor="habit-detail">A little detail <span className="optional-label">Optional</span></label><input id="habit-detail" maxLength="90" value={habitDetail} onChange={(event) => setHabitDetail(event.target.value)} placeholder="e.g. 15 minutes outside" />
            <label htmlFor="habit-icon">Symbol</label><select id="habit-icon" value={habitIcon} onChange={(event) => setHabitIcon(event.target.value)}><option value="✦">✦ Spark</option><option value="☀">☀ Sun</option><option value="◉">◉ Circle</option><option value="▤">▤ Book</option></select>
            <fieldset className="schedule-field"><legend>Schedule</legend><div className="schedule-options">{weekdayShort.map((day, index) => <button className={habitDays.includes(index + 1) ? 'selected' : ''} type="button" key={day} aria-pressed={habitDays.includes(index + 1)} onClick={() => toggleHabitDay(index + 1)}>{day}</button>)}</div><small>Select at least one day.</small></fieldset>
            <div className="modal-actions"><button type="button" className="cancel-button" onClick={() => setShowHabitForm(false)}>Cancel</button><button className="primary-button" type="submit" disabled={!habitDays.length || !habitName.trim()}>{editingHabitId ? 'Save habit' : 'Add habit'}</button></div>
          </form>
        </div>
      )}

      {showGoalForm && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowGoalForm(false); }}>
          <form className="task-modal" onSubmit={saveGoal} role="dialog" aria-modal="true" aria-labelledby="goal-modal-title">
            <div className="modal-heading"><div><span className="eyebrow">YOUR BIGGER PICTURE</span><h2 id="goal-modal-title">{editingGoalId ? 'Update goal' : 'Add a long-term goal'}</h2><p>Break a big achievement into smaller steps, or track its progress yourself.</p></div><button type="button" className="close-button" onClick={() => setShowGoalForm(false)} aria-label="Close goal form">×</button></div>
            <label htmlFor="goal-name">Goal name</label><input id="goal-name" autoFocus value={goalName} onChange={(event) => setGoalName(event.target.value)} placeholder="What would you like to work toward?" required />
            <label htmlFor="goal-description">Description <span className="optional-label">Optional</span></label><textarea id="goal-description" rows="3" value={goalDescription} onChange={(event) => setGoalDescription(event.target.value)} placeholder="Add a little context or your next milestone" />
            <div className="form-field-grid"><div><label htmlFor="goal-category">Area</label><select id="goal-category" value={goalCategory} onChange={(event) => setGoalCategory(event.target.value)}><option value="PERSONAL">Personal</option><option value="LEARNING">Learning</option><option value="HEALTH">Health</option><option value="CAREER">Career</option></select></div><div><label htmlFor="goal-deadline">Target date <span className="optional-label">Optional</span></label><input id="goal-deadline" type="date" value={goalDeadline} onChange={(event) => setGoalDeadline(event.target.value)} /></div></div>
            <fieldset className="milestone-field"><legend>Milestones <span className="optional-label">Optional</span></legend><p className="form-hint">Add smaller steps. Checking them off will calculate your goal progress.</p><div className="milestone-editor-row"><input aria-label="New milestone" value={milestoneDraft} onChange={(event) => setMilestoneDraft(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); addGoalMilestone(); } }} placeholder="e.g. Draft the first case study" /><button type="button" className="milestone-add-button" onClick={addGoalMilestone} disabled={!milestoneDraft.trim()}>Add step</button></div>{goalMilestones.length > 0 && <ul className="milestone-editor-list">{goalMilestones.map((milestone) => <li key={milestone.id}><span>{milestone.title}</span><button type="button" aria-label={`Remove milestone ${milestone.title}`} onClick={() => setGoalMilestones((previous) => previous.filter((item) => item.id !== milestone.id))}>Remove</button></li>)}</ul>}</fieldset>
            {goalMilestones.length === 0 ? <><label htmlFor="goal-progress">Progress so far (0–100%)</label><input id="goal-progress" type="number" min="0" max="100" step="1" value={goalProgress} onChange={(event) => setGoalProgress(event.target.value)} /><p className="form-hint">Manual progress is used when this goal has no milestones.</p></> : <p className="milestone-progress-note">Progress from milestones · <strong>{getGoalProgress({ milestones: goalMilestones })}%</strong></p>}
            <div className="modal-actions"><button type="button" className="cancel-button" onClick={() => setShowGoalForm(false)}>Cancel</button><button className="primary-button" type="submit">{editingGoalId ? 'Save goal' : 'Add goal'}</button></div>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;
