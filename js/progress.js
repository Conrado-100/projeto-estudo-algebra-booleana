/**
 * Gerenciador de Progresso com salvamento local (localStorage)
 */
const ProgressManager = {
  STORAGE_KEY: 'boole_lab_progress',

  getCompletedModules() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      if (!data) return [];

      const completed = JSON.parse(data);
      if (!Array.isArray(completed)) {
        localStorage.removeItem(this.STORAGE_KEY);
        return [];
      }

      return completed.filter((moduleId) => typeof moduleId === 'string');
    } catch (error) {
      localStorage.removeItem(this.STORAGE_KEY);
      return [];
    }
  },

  markCompleted(moduleId) {
    const completed = this.getCompletedModules();
    if (!completed.includes(moduleId)) {
      completed.push(moduleId);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(completed));
    }
  },

  calculatePercentage(totalModules) {
    const completed = this.getCompletedModules().length;
    if (!Number.isFinite(totalModules) || totalModules <= 0) return 0;
    return Math.min(100, Math.round((completed / totalModules) * 100));
  }
};