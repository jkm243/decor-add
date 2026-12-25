/** Quota de stockage par compte : 100 Mo (migration 20261225130000_storage_100mb). */
export const DEFAULT_STORAGE_LIMIT = 100 * 1024 * 1024;

/**
 * Applique un plancher de 100 Mo même si un compte porte encore l'ancienne
 * valeur par défaut (50 Mo) avant l'application de la migration. Un quota
 * personnalisé supérieur reste respecté.
 */
export function effectiveStorageLimit(storedLimit: number) {
  return Math.max(storedLimit || 0, DEFAULT_STORAGE_LIMIT);
}
