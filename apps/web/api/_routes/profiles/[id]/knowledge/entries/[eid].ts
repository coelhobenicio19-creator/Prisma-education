// /api/profiles/[id]/knowledge/entries/[eid]
import { crudHandler } from '../../../../../_lib/crud.js';
export default crudHandler('knowledge_entry', { idParam: 'eid' });
