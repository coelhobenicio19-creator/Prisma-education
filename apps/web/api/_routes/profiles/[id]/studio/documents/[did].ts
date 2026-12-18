// /api/profiles/[id]/studio/documents/[did]
import { crudHandler } from '../../../../../_lib/crud.js';
export default crudHandler('studio_document', { idParam: 'did' });
