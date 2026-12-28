// Today's plan is anything scheduled today, unfinished tasks carried over from
// earlier days, and whatever was checked off today regardless of its date.
export function isOnTodaysPlan(task, todayKey) {
  if (!task.scheduledDate || task.scheduledDate === todayKey) return true;
  if (task.done) return task.completedOn === todayKey;
  return task.scheduledDate < todayKey;
}

export function getDailySummary(tasks = [], scheduledHabits = [], completedHabitIds = []) {
  const taskItems = Array.isArray(tasks) ? tasks : [];
  const habitItems = Array.isArray(scheduledHabits) ? scheduledHabits : [];
  const completedIds = new Set(Array.isArray(completedHabitIds) ? completedHabitIds : []);
  const completedTasks = taskItems.filter((task) => task.done === true).length;
  const remainingTasks = taskItems.length - completedTasks;
  const completedHabits = habitItems.filter((habit) => completedIds.has(habit.id)).length;
  const totalItems = taskItems.length + habitItems.length;
  const completedItems = completedTasks + completedHabits;

  return {
    totalTasks: taskItems.length,
    completedTasks,
    remainingTasks,
    completedHabits,
    completedItems,
    totalItems,
    percentage: totalItems ? Math.round((completedItems / totalItems) * 100) : 0,
  };
}
