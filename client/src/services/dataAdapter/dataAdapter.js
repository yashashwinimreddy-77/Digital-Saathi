import { localAdapter } from './localAdapter';
import { firebaseAdapter } from './firebaseAdapter';

/**
 * Returns active data adapter:
 * - If Firebase env is set -> firebaseAdapter
 * - Default -> localAdapter (Demo Mode)
 */
export const dataAdapter = firebaseAdapter.isConfigured() ? firebaseAdapter : localAdapter;

export default dataAdapter;
