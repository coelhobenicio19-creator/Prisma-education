// /api/profiles/[id]/projects/[pid]
import { crudHandler } from '../../../../_lib/crud.js';
export default crudHandler('project', { idParam: 'pid' });
