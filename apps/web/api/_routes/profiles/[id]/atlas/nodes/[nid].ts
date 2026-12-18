// /api/profiles/[id]/atlas/nodes/[nid]
import { crudHandler } from '../../../../../_lib/crud.js';
export default crudHandler('atlas_node', { idParam: 'nid' });
