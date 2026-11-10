import { getGoalProgress } from './goalProgress.js';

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

export function formatLongDate(key) {
  return fromDateKey(key).toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });
}

function dayDistance(from, to) {
  const [fromYear, fromMonth, fromDay] = from.split('-').map(Number);
  const [toYear, toMonth, toDay] = to.split('-').map(Number);
  return Math.round((Date.UTC(toYear, toMonth - 1, toDay) - Date.UTC(fromYear, fromMonth - 1, fromDay)) / 86_400_000);
}

export function createReminders({ tasks, habits, habitCompletions, goals, dismissedReminders, currentDate }) {
  const todayKey = toDateKey(currentDate);
  const pending = [];
  const dateLabel = (key) => formatLongDate(key);

  tasks.forEach((task) => {
    if (!task.done && task.scheduledDate && task.scheduledDate < todayKey) {
      const key = `task:${task.id}:${task.scheduledDate}`;
      pending.push({
        key, type: "Today's Tasks", icon: '☷', date: task.scheduledDate,
        title: task.title,
        message: `This task is still unfinished from ${dateLabel(task.scheduledDate)}.`,
        target: 'tasks', taskId: task.id, canComplete: true,
      });
    }
  });

  habits.forEach((habit) => {
    if (!habit.startDate || habit.startDate >= todayKey) return;
    for (let cursor = fromDateKey(habit.startDate); toDateKey(cursor) < todayKey; cursor.setDate(cursor.getDate() + 1)) {
      const dayKey = toDateKey(cursor);
      const dayIndex = (cursor.getDay() + 6) % 7 + 1;
      // A schedule edit applies from its edit date forward. Earlier missed days
      // keep using the schedule that was in effect before that edit.
      const schedule = [...(habit.scheduleHistory ?? [])]
        .filter((entry) => entry.effectiveFrom > dayKey)
        .sort((a, b) => a.effectiveFrom.localeCompare(b.effectiveFrom))[0]?.days ?? habit.days;
      if (!schedule.includes(dayIndex)) continue;
      const doneThatDay = Array.isArray(habitCompletions[dayKey]) && habitCompletions[dayKey].includes(habit.id);
      if (!doneThatDay) {
        const key = `habit:${habit.id}:${dayKey}`;
        pending.push({
          key, type: 'Daily Habits', icon: '◉', date: dayKey,
          title: habit.name,
          message: `This habit was scheduled but not completed on ${dateLabel(dayKey)}.`,
          target: 'habits', habitId: habit.id, canComplete: true,
        });
      }
    }
  });

  goals.forEach((goal) => {
    const goalProgress = getGoalProgress(goal);
    if (!goal.deadline || goalProgress >= 100) return;
    const daysRemaining = dayDistance(todayKey, goal.deadline);
    if (daysRemaining > 7) return;
    const deadlineLabel = dateLabel(goal.deadline);
    const kind = daysRemaining < 0 ? 'overdue' : 'approaching';
    const key = `goal:${goal.id}:${goal.deadline}:${kind}`;
    pending.push({
      key, type: 'Personal Goals', icon: '◎', date: goal.deadline,
      title: goal.name,
      message: daysRemaining < 0
        ? `This goal passed its target date of ${deadlineLabel}.`
        : daysRemaining === 0
          ? `This goal is due today, ${deadlineLabel}.`
          : `This goal is due in ${daysRemaining} days, on ${deadlineLabel}.`,
      target: 'goals', goalId: goal.id, canComplete: false,
    });
  });

  return pending
    .filter((reminder) => !dismissedReminders[reminder.key])
    .sort((a, b) => a.date.localeCompare(b.date) || a.type.localeCompare(b.type));
}

