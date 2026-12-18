// /api/profiles/[id]/planner/tasks/[tid]
import { crudHandler } from '../../../../../_lib/crud.js';
export default crudHandler('planner_task', { idParam: 'tid' });
