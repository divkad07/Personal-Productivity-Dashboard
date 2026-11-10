export function getDailySummary(tasks = [], scheduledHabits = [], completedHabitIds = []) {
  const taskItems = Array.isArray(tasks) ? tasks : [];
  const habitItems = Array.isArray(scheduledHabits) ? scheduledHabits : [];
  const completedIds = new Set(Array.isArray(completedHabitIds) ? completedHabitIds : []);
  const completedTasks = taskItems.filter((task) => task.done === true).length;
  const completedHabits = habitItems.filter((habit) => completedIds.has(habit.id)).length;
  const totalItems = taskItems.length + habitItems.length;
  const completedItems = completedTasks + completedHabits;

  return {
    completedTasks,
    completedHabits,
    completedItems,
    totalItems,
    percentage: totalItems ? Math.round((completedItems / totalItems) * 100) : 0,
  };
}
