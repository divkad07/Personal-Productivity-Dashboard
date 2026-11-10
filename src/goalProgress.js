export function getGoalProgress(goal) {
  if (Array.isArray(goal.milestones) && goal.milestones.length > 0) {
    const completed = goal.milestones.filter((milestone) => milestone.done).length;
    return Math.round((completed / goal.milestones.length) * 100);
  }

  if (goal.progress === undefined || goal.progress === null || goal.progress === '') return null;
  const value = Number(goal.progress);
  return Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : null;
}

export function getGoalSummary(goals) {
  const progresses = goals.map(getGoalProgress);
  const completedCount = progresses.filter((progress) => progress !== null && progress >= 100).length;
  const activeProgress = progresses.filter((progress) => progress === null || progress < 100);
  const trackableProgress = activeProgress.filter((progress) => progress !== null);
  const overallProgress = trackableProgress.length
    ? Math.round(trackableProgress.reduce((total, progress) => total + progress, 0) / trackableProgress.length)
    : 0;

  return {
    activeCount: activeProgress.length,
    completedCount,
    trackedActiveCount: trackableProgress.length,
    overallProgress,
  };
}
