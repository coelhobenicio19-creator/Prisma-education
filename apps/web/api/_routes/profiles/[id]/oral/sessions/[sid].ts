// /api/profiles/[id]/oral/sessions/[sid]
import { crudHandler } from '../../../../../_lib/crud.js';
export default crudHandler('oral_session', { idParam: 'sid' });
