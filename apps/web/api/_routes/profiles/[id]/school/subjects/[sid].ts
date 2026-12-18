// /api/profiles/[id]/school/subjects/[sid]
import { crudHandler } from '../../../../../_lib/crud.js';
export default crudHandler('school_subject', { idParam: 'sid' });
