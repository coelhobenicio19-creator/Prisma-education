// /api/profiles/[id]/commitments/[cid] — GET, PATCH, DELETE
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { json, error, readBody, requireUser, methodNotAllowed } from '../../../../_lib/http.js';
import { db } from '../../../../_lib/db.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const user = await requireUser(req, res);
  if (!user) return;
  const profileId = Array.isArray(req.query.id) ? req.query.id[0] : req.query.id;
  const cid = Array.isArray(req.query.cid) ? req.query.cid[0] : req.query.cid;
  if (!profileId || !cid) return error(res, 400, 'id e cid são obrigatórios', 'VALIDATION');

  const existing = await db.getCommitment(cid);
  if (!existing || existing.profile_id !== profileId) return error(res, 404, 'Compromisso não encontrado', 'NOT_FOUND');

  if (req.method === 'GET') {
    return json(res, 200, existing);
  }
  if (req.method === 'PATCH' || req.method === 'PUT') {
    const body = await readBody(req);
    const updates: Record<string, unknown> = {};
    if (body.title !== undefined) updates.title = String(body.title);
    if (body.description !== undefined) updates.description = body.description === null ? null : String(body.description);
    if (body.type !== undefined) updates.type = String(body.type);
    if (body.start_at !== undefined) updates.start_at = String(body.start_at);
    if (body.end_at !== undefined) updates.end_at = String(body.end_at);
    if (body.all_day !== undefined) updates.all_day = Boolean(body.all_day);
    if (body.location !== undefined) updates.location = body.location === null ? null : String(body.location);
    const updated = await db.updateCommitment(cid, updates);
    return json(res, 200, updated);
  }
  if (req.method === 'DELETE') {
    await db.deleteCommitment(cid);
    return json(res, 204, null);
  }
  return methodNotAllowed(res);
}
