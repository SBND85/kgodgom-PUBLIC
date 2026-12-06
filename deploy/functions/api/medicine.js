// POST /api/medicine - see _lib/oneshot.js
import { handleOneShot } from '../_lib/oneshot.js';
export const onRequest = ({ request, env }) => handleOneShot(request, env, 'medicine');
