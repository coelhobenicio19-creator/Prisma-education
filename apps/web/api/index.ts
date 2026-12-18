// Roteador único da API PRISMA (Vercel Hobby limit: 12 Serverless Functions; este arquivo consolida todas as rotas em 1 função).
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { error } from './_lib/http.js';
import h_50 from './_routes/profiles/[id]/school/subjects/[sid]/grades.js';
import h_16 from './_routes/profiles/[id]/exams/[eid]/attempts/[aid].js';
import h_43 from './_routes/profiles/[id]/projects/[pid]/tasks/[tid].js';
import h_6 from './_routes/profiles/[id]/atlas/edges/[xid].js';
import h_8 from './_routes/profiles/[id]/atlas/nodes/[nid].js';
import h_27 from './_routes/profiles/[id]/knowledge/entries/[eid].js';
import h_30 from './_routes/profiles/[id]/lab/experiments/[xid].js';
import h_33 from './_routes/profiles/[id]/lia/conversations/[cid]/index.js';
import h_38 from './_routes/profiles/[id]/oral/sessions/[sid].js';
import h_40 from './_routes/profiles/[id]/planner/tasks/[tid].js';
import h_48 from './_routes/profiles/[id]/school/grades/[gid].js';
import h_51 from './_routes/profiles/[id]/school/subjects/[sid].js';
import h_57 from './_routes/profiles/[id]/studio/documents/[did].js';
import h_15 from './_routes/profiles/[id]/exams/[eid]/attempts/index.js';
import h_21 from './_routes/profiles/[id]/flashcards/[fid]/cards/index.js';
import h_42 from './_routes/profiles/[id]/projects/[pid]/tasks/index.js';
import h_46 from './_routes/profiles/[id]/questions/[qid]/answer.js';
import h_5 from './_routes/profiles/[id]/atlas/edges/index.js';
import h_7 from './_routes/profiles/[id]/atlas/nodes/index.js';
import h_13 from './_routes/profiles/[id]/documents/upload.js';
import h_18 from './_routes/profiles/[id]/flashcards/due.js';
import h_20 from './_routes/profiles/[id]/flashcards/review.js';
import h_24 from './_routes/profiles/[id]/knowledge/build-atlas.js';
import h_25 from './_routes/profiles/[id]/knowledge/context.js';
import h_26 from './_routes/profiles/[id]/knowledge/entries/index.js';
import h_28 from './_routes/profiles/[id]/knowledge/profile.js';
import h_29 from './_routes/profiles/[id]/lab/experiments/index.js';
import h_31 from './_routes/profiles/[id]/lia/chat.js';
import h_32 from './_routes/profiles/[id]/lia/conversations/index.js';
import h_37 from './_routes/profiles/[id]/oral/sessions/index.js';
import h_39 from './_routes/profiles/[id]/planner/tasks/index.js';
import h_47 from './_routes/profiles/[id]/school/grades/index.js';
import h_49 from './_routes/profiles/[id]/school/subjects/index.js';
import h_53 from './_routes/profiles/[id]/search/vector.js';
import h_56 from './_routes/profiles/[id]/studio/documents/index.js';
import h_10 from './_routes/profiles/[id]/commitments/[cid].js';
import h_17 from './_routes/profiles/[id]/exams/[eid].js';
import h_22 from './_routes/profiles/[id]/flashcards/[fid]/index.js';
import h_36 from './_routes/profiles/[id]/onboarding/[step].js';
import h_44 from './_routes/profiles/[id]/projects/[pid].js';
import h_4 from './_routes/profiles/[id]/achievements/index.js';
import h_9 from './_routes/profiles/[id]/commitments/index.js';
import h_11 from './_routes/profiles/[id]/dashboard.js';
import h_12 from './_routes/profiles/[id]/documents/index.js';
import h_14 from './_routes/profiles/[id]/exams/index.js';
import h_19 from './_routes/profiles/[id]/flashcards/index.js';
import h_23 from './_routes/profiles/[id]/goals/index.js';
import h_34 from './_routes/profiles/[id]/notifications/index.js';
import h_35 from './_routes/profiles/[id]/onboarding/index.js';
import h_41 from './_routes/profiles/[id]/projects/index.js';
import h_45 from './_routes/profiles/[id]/questions/index.js';
import h_52 from './_routes/profiles/[id]/search/index.js';
import h_54 from './_routes/profiles/[id]/sessions/index.js';
import h_55 from './_routes/profiles/[id]/settings.js';
import h_0 from './_routes/auth/login.js';
import h_1 from './_routes/auth/logout.js';
import h_2 from './_routes/auth/session.js';
import h_58 from './_routes/profiles/[id].js';
import h_3 from './_routes/profiles/index.js';

type RouteEntry = { segs: string[]; handler: (req: VercelRequest, res: VercelResponse) => Promise<any> };

const ROUTES: RouteEntry[] = [
  { segs: ["profiles","[id]","school","subjects","[sid]","grades"], handler: h_50 },
  { segs: ["profiles","[id]","exams","[eid]","attempts","[aid]"], handler: h_16 },
  { segs: ["profiles","[id]","projects","[pid]","tasks","[tid]"], handler: h_43 },
  { segs: ["profiles","[id]","atlas","edges","[xid]"], handler: h_6 },
  { segs: ["profiles","[id]","atlas","nodes","[nid]"], handler: h_8 },
  { segs: ["profiles","[id]","knowledge","entries","[eid]"], handler: h_27 },
  { segs: ["profiles","[id]","lab","experiments","[xid]"], handler: h_30 },
  { segs: ["profiles","[id]","lia","conversations","[cid]"], handler: h_33 },
  { segs: ["profiles","[id]","oral","sessions","[sid]"], handler: h_38 },
  { segs: ["profiles","[id]","planner","tasks","[tid]"], handler: h_40 },
  { segs: ["profiles","[id]","school","grades","[gid]"], handler: h_48 },
  { segs: ["profiles","[id]","school","subjects","[sid]"], handler: h_51 },
  { segs: ["profiles","[id]","studio","documents","[did]"], handler: h_57 },
  { segs: ["profiles","[id]","exams","[eid]","attempts"], handler: h_15 },
  { segs: ["profiles","[id]","flashcards","[fid]","cards"], handler: h_21 },
  { segs: ["profiles","[id]","projects","[pid]","tasks"], handler: h_42 },
  { segs: ["profiles","[id]","questions","[qid]","answer"], handler: h_46 },
  { segs: ["profiles","[id]","atlas","edges"], handler: h_5 },
  { segs: ["profiles","[id]","atlas","nodes"], handler: h_7 },
  { segs: ["profiles","[id]","documents","upload"], handler: h_13 },
  { segs: ["profiles","[id]","flashcards","due"], handler: h_18 },
  { segs: ["profiles","[id]","flashcards","review"], handler: h_20 },
  { segs: ["profiles","[id]","knowledge","build-atlas"], handler: h_24 },
  { segs: ["profiles","[id]","knowledge","context"], handler: h_25 },
  { segs: ["profiles","[id]","knowledge","entries"], handler: h_26 },
  { segs: ["profiles","[id]","knowledge","profile"], handler: h_28 },
  { segs: ["profiles","[id]","lab","experiments"], handler: h_29 },
  { segs: ["profiles","[id]","lia","chat"], handler: h_31 },
  { segs: ["profiles","[id]","lia","conversations"], handler: h_32 },
  { segs: ["profiles","[id]","oral","sessions"], handler: h_37 },
  { segs: ["profiles","[id]","planner","tasks"], handler: h_39 },
  { segs: ["profiles","[id]","school","grades"], handler: h_47 },
  { segs: ["profiles","[id]","school","subjects"], handler: h_49 },
  { segs: ["profiles","[id]","search","vector"], handler: h_53 },
  { segs: ["profiles","[id]","studio","documents"], handler: h_56 },
  { segs: ["profiles","[id]","commitments","[cid]"], handler: h_10 },
  { segs: ["profiles","[id]","exams","[eid]"], handler: h_17 },
  { segs: ["profiles","[id]","flashcards","[fid]"], handler: h_22 },
  { segs: ["profiles","[id]","onboarding","[step]"], handler: h_36 },
  { segs: ["profiles","[id]","projects","[pid]"], handler: h_44 },
  { segs: ["profiles","[id]","achievements"], handler: h_4 },
  { segs: ["profiles","[id]","commitments"], handler: h_9 },
  { segs: ["profiles","[id]","dashboard"], handler: h_11 },
  { segs: ["profiles","[id]","documents"], handler: h_12 },
  { segs: ["profiles","[id]","exams"], handler: h_14 },
  { segs: ["profiles","[id]","flashcards"], handler: h_19 },
  { segs: ["profiles","[id]","goals"], handler: h_23 },
  { segs: ["profiles","[id]","notifications"], handler: h_34 },
  { segs: ["profiles","[id]","onboarding"], handler: h_35 },
  { segs: ["profiles","[id]","projects"], handler: h_41 },
  { segs: ["profiles","[id]","questions"], handler: h_45 },
  { segs: ["profiles","[id]","search"], handler: h_52 },
  { segs: ["profiles","[id]","sessions"], handler: h_54 },
  { segs: ["profiles","[id]","settings"], handler: h_55 },
  { segs: ["auth","login"], handler: h_0 },
  { segs: ["auth","logout"], handler: h_1 },
  { segs: ["auth","session"], handler: h_2 },
  { segs: ["profiles","[id]"], handler: h_58 },
  { segs: ["profiles"], handler: h_3 },
];

export const config = { api: { bodyParser: true }, maxDuration: 60 };

function extractPath(req: VercelRequest): string {
  const qRoute = Array.isArray(req.query?.__route) ? req.query.__route[0] : req.query?.__route;
  if (typeof qRoute === 'string' && qRoute.length > 0) {
    return qRoute.replace(/^\/+|\/+$/g, '');
  }
  const rawUrl = req.url ?? '/api';
  return rawUrl.split('?')[0].replace(/^\/api\/?/, '').replace(/\/+$/, '');
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const pathOnly = extractPath(req);
  const parts = pathOnly ? pathOnly.split('/').map(decodeURIComponent) : [];

  for (const route of ROUTES) {
    if (route.segs.length !== parts.length) continue;
    const params: Record<string, string> = {};
    let match = true;
    for (let i = 0; i < route.segs.length; i++) {
      const s = route.segs[i];
      if (s.startsWith('[') && s.endsWith(']')) {
        params[s.slice(1, -1)] = parts[i];
      } else if (s !== parts[i]) {
        match = false;
        break;
      }
    }
    if (match) {
      req.query = { ...(req.query ?? {}), ...params };
      // Garante que requireUser() e handlers vejam a URL /api/<pathOnly> original
      req.url = `/api/${pathOnly}`;
      return route.handler(req, res);
    }
  }

  return error(res, 404, `Rota não encontrada: /api/${pathOnly}`, 'NOT_FOUND');
}
