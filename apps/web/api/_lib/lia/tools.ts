// ============================================================
// LIA — Executor de ferramentas (server-side)
// Cada ferramenta chama a camada db com o profile_id do usuário.
// ============================================================

import { db } from '../db.js';

export interface ToolCall {
  id: string;
  type: 'function';
  function: { name: string; arguments: string };
}

export interface ToolResult {
  tool_call_id: string;
  role: 'tool';
  name: string;
  content: string;
}

/**
 * Executa uma tool call da LIA e retorna o resultado em formato de mensagem.
 * Todas as ferramentas verificam ownership implicitamente via profile_id + RLS.
 */
export async function executeToolCall(
  call: ToolCall,
  profileId: string,
  _userId: string
): Promise<ToolResult> {
  let args: any = {};
  try { args = JSON.parse(call.function.arguments || '{}'); } catch { /* args vazio */ }

  try {
    switch (call.function.name) {
      case 'search_documents': {
        const q = String(args.query ?? '');
        const limit = Number(args.limit ?? 5);
        const rows = await db.search(profileId, q, limit);
        const formatted = rows.map((r) => `[fonte: ${r.entity_type}/${r.title}] ${r.snippet}`).join('\n---\n');
        return {
          tool_call_id: call.id, role: 'tool', name: call.function.name,
          content: rows.length
            ? `Trechos encontrados (${rows.length}):\n${formatted}`
            : 'Nenhum trecho relevante encontrado nos documentos.',
        };
      }

      case 'get_dashboard': {
        const data = await db.dashboard(profileId);
        return {
          tool_call_id: call.id, role: 'tool', name: call.function.name,
          content: JSON.stringify(data, null, 2),
        };
      }

      case 'list_due_cards': {
        const limit = Number(args.limit ?? 20);
        const cards = await db.getDueFlashcards(profileId, limit);
        return {
          tool_call_id: call.id, role: 'tool', name: call.function.name,
          content: cards.length
            ? `Flashcards devidos (${cards.length}):\n` + cards.map((c) => `- ${c.front} (deck ${c.deck_id})`).join('\n')
            : 'Nenhum flashcard devido agora.',
        };
      }

      case 'create_flashcards': {
        const deckId = String(args.deck_id ?? '');
        const cards = Array.isArray(args.cards) ? args.cards : [];
        if (!deckId || cards.length === 0) {
          return { tool_call_id: call.id, role: 'tool', name: call.function.name, content: 'Erro: deck_id e cards obrigatórios.' };
        }
        const deck = await db.getDeck(deckId);
        if (!deck || deck.profile_id !== profileId) {
          return { tool_call_id: call.id, role: 'tool', name: call.function.name, content: 'Erro: deck não encontrado ou sem permissão.' };
        }
        const created = [];
        for (const c of cards.slice(0, 50)) { // limite de segurança
          const card = await db.createFlashcard({
            deck_id: deckId, profile_id: profileId,
            type: 'basic', front: String(c.front), back: String(c.back),
            extra_data: null, tags: Array.isArray(c.tags) ? c.tags.map(String) : [],
            source_type: 'lia', source_id: null,
            difficulty: 0.5, stability: 0, retrievability: 0, reps: 0, lapses: 0,
          });
          created.push({ id: card.id, front: card.front });
        }
        return {
          tool_call_id: call.id, role: 'tool', name: call.function.name,
          content: `${created.length} flashcards criados no deck "${deck.name}":\n` + created.map((c) => `- ${c.front}`).join('\n'),
        };
      }

      case 'create_questions': {
        const qs = Array.isArray(args.questions) ? args.questions : [];
        if (qs.length === 0) {
          return { tool_call_id: call.id, role: 'tool', name: call.function.name, content: 'Erro: questions vazio.' };
        }
        const created = [];
        for (const q of qs.slice(0, 30)) {
          const question = await db.createQuestion({
            profile_id: profileId,
            stem: String(q.stem), type: 'multiple_choice',
            alternatives: q.alternatives ?? null,
            correct_answer: q.correct_answer ? String(q.correct_answer) : null,
            explanation: q.explanation ? String(q.explanation) : null,
            subject: args.subject ? String(args.subject) : null,
            topic: args.topic ? String(args.topic) : null,
            difficulty: 0.5, source_type: 'lia', source_id: null,
            tags: [],
          });
          created.push({ id: question.id, stem: question.stem });
        }
        return {
          tool_call_id: call.id, role: 'tool', name: call.function.name,
          content: `${created.length} questões criadas:\n` + created.map((q) => `- ${q.stem}`).join('\n'),
        };
      }

      case 'schedule_review':
      case 'create_commitment': {
        const startAt = String(args.start_at ?? '');
        const endAt = String(args.end_at ?? '');
        if (!startAt || !endAt) {
          return { tool_call_id: call.id, role: 'tool', name: call.function.name, content: 'Erro: start_at e end_at são obrigatórios.' };
        }
        const existing = await db.listCommitments(profileId);
        const conflicts = existing.filter((e) => e.start_at < endAt && e.end_at > startAt);
        const type = call.function.name === 'schedule_review' ? 'review' : String(args.type ?? 'study');
        const c = await db.createCommitment({
          profile_id: profileId,
          title: String(args.title ?? 'Revisão'),
          description: args.description ? String(args.description) : null,
          type,
          start_at: startAt,
          end_at: endAt,
          all_day: Boolean(args.all_day ?? false),
          location: args.location ? String(args.location) : null,
          recurrence_rule: null,
          source_type: 'lia',
          source_id: null,
        });
        const conflictNote = conflicts.length
          ? ` Atenção: há conflito com ${conflicts.map((x) => `"${x.title}" (${x.start_at})`).join(', ')}.`
          : '';
        const label = call.function.name === 'schedule_review' ? 'Revisão agendada' : `Compromisso agendado (${type})`;
        return {
          tool_call_id: call.id, role: 'tool', name: call.function.name,
          content: `${label}: "${c.title}" de ${c.start_at} até ${c.end_at} (id ${c.id}).${conflictNote}`,
        };
      }

      case 'list_commitments': {
        const items = await db.listCommitments(
          profileId,
          args.from ? String(args.from) : undefined,
          args.to ? String(args.to) : undefined
        );
        return {
          tool_call_id: call.id, role: 'tool', name: call.function.name,
          content: items.length
            ? JSON.stringify(items.map((c) => ({ id: c.id, title: c.title, type: c.type, start_at: c.start_at, end_at: c.end_at, description: c.description })))
            : 'Nenhum compromisso encontrado no período.',
        };
      }

      case 'update_commitment': {
        const cid = String(args.commitment_id ?? '');
        const existing = cid ? await db.getCommitment(cid) : null;
        if (!existing || existing.profile_id !== profileId) {
          return { tool_call_id: call.id, role: 'tool', name: call.function.name, content: 'Erro: compromisso não encontrado ou sem permissão.' };
        }
        const updates: Record<string, unknown> = {};
        if (args.title !== undefined) updates.title = String(args.title);
        if (args.type !== undefined) updates.type = String(args.type);
        if (args.start_at !== undefined) updates.start_at = String(args.start_at);
        if (args.end_at !== undefined) updates.end_at = String(args.end_at);
        if (args.description !== undefined) updates.description = String(args.description);
        const updated = await db.updateCommitment(cid, updates);
        return {
          tool_call_id: call.id, role: 'tool', name: call.function.name,
          content: `Compromisso atualizado: "${updated?.title}" (${updated?.start_at} até ${updated?.end_at}).`,
        };
      }

      case 'delete_commitment': {
        const cid = String(args.commitment_id ?? '');
        const existing = cid ? await db.getCommitment(cid) : null;
        if (!existing || existing.profile_id !== profileId) {
          return { tool_call_id: call.id, role: 'tool', name: call.function.name, content: 'Erro: compromisso não encontrado ou sem permissão.' };
        }
        if (args.confirm !== true) {
          return {
            tool_call_id: call.id, role: 'tool', name: call.function.name,
            content: `Confirmação necessária: pergunte ao usuário se deseja realmente excluir o compromisso "${existing.title}" (${existing.start_at}).`,
          };
        }
        await db.deleteCommitment(cid);
        return {
          tool_call_id: call.id, role: 'tool', name: call.function.name,
          content: `Compromisso "${existing.title}" excluído do calendário.`,
        };
      }

      case 'list_planner_tasks': {
        const tasks = await db.gList<any>('planner_task', profileId);
        const filtered = args.status ? tasks.filter((t) => t.status === args.status) : tasks;
        return {
          tool_call_id: call.id, role: 'tool', name: call.function.name,
          content: filtered.length
            ? JSON.stringify(filtered.map((t) => ({ id: t.id, title: t.title, status: t.status, priority: t.priority, due_at: t.due_at, subject: t.subject })))
            : 'Nenhuma tarefa encontrada no Planner.',
        };
      }

      case 'create_planner_task': {
        const title = String(args.title ?? '').trim();
        if (!title) return { tool_call_id: call.id, role: 'tool', name: call.function.name, content: 'Erro: title é obrigatório.' };
        const task = await db.gInsert<any>('planner_task', {
          profile_id: profileId,
          title,
          description: args.description ? String(args.description) : null,
          due_at: args.due_at ? String(args.due_at) : null,
          priority: String(args.priority ?? 'medium'),
          status: 'todo',
          subject: args.subject ? String(args.subject) : null,
          estimated_minutes: args.estimated_minutes ? Number(args.estimated_minutes) : null,
        });
        return {
          tool_call_id: call.id, role: 'tool', name: call.function.name,
          content: `Tarefa criada no Planner: "${task.title}" (id ${task.id}, prioridade ${task.priority}).`,
        };
      }

      case 'update_planner_task': {
        const tid = String(args.task_id ?? '');
        const existing = tid ? await db.gGet<any>('planner_task', tid) : null;
        if (!existing || existing.profile_id !== profileId) {
          return { tool_call_id: call.id, role: 'tool', name: call.function.name, content: 'Erro: tarefa não encontrada ou sem permissão.' };
        }
        const patch: Record<string, unknown> = {};
        if (args.status !== undefined) {
          patch.status = String(args.status);
          patch.completed_at = patch.status === 'done' ? new Date().toISOString() : null;
        }
        if (args.title !== undefined) patch.title = String(args.title);
        if (args.priority !== undefined) patch.priority = String(args.priority);
        if (args.due_at !== undefined) patch.due_at = args.due_at ? String(args.due_at) : null;
        if (args.subject !== undefined) patch.subject = args.subject ? String(args.subject) : null;
        const updated = await db.gUpdate<any>('planner_task', tid, patch);
        return {
          tool_call_id: call.id, role: 'tool', name: call.function.name,
          content: `Tarefa atualizada: "${updated?.title}" -> status ${updated?.status}.`,
        };
      }

      case 'delete_planner_task': {
        const tid = String(args.task_id ?? '');
        const existing = tid ? await db.gGet<any>('planner_task', tid) : null;
        if (!existing || existing.profile_id !== profileId) {
          return { tool_call_id: call.id, role: 'tool', name: call.function.name, content: 'Erro: tarefa não encontrada ou sem permissão.' };
        }
        if (args.confirm !== true) {
          return {
            tool_call_id: call.id, role: 'tool', name: call.function.name,
            content: `Confirmação necessária: pergunte ao usuário se deseja realmente excluir a tarefa "${existing.title}".`,
          };
        }
        await db.gDelete('planner_task', tid);
        return {
          tool_call_id: call.id, role: 'tool', name: call.function.name,
          content: `Tarefa "${existing.title}" excluída do Planner.`,
        };
      }

      case 'get_error_lab': {
        const [questions, dash] = await Promise.all([
          db.listQuestions(profileId, args.subject ? String(args.subject) : undefined),
          db.dashboard(profileId),
        ]);
        const weakTopics = questions
          .filter((q) => q.times_seen > 0 && q.times_correct / q.times_seen < 0.7)
          .slice(0, 15)
          .map((q) => ({ subject: q.subject, topic: q.topic, accuracy: Math.round((q.times_correct / q.times_seen) * 100), times_seen: q.times_seen }));
        return {
          tool_call_id: call.id, role: 'tool', name: call.function.name,
          content: JSON.stringify({ error_summary: dash.error_summary, weak_topics: weakTopics }),
        };
      }

      case 'get_forecast_and_exams': {
        const [exams, attempts, sessions, due, commitments] = await Promise.all([
          db.gList<any>('exam', profileId),
          db.gList<any>('exam_attempt', profileId),
          db.listSessions(profileId),
          db.getDueFlashcards(profileId, 50),
          db.listCommitments(profileId),
        ]);
        const upcomingExams = commitments.filter((c) => c.type === 'exam');
        return {
          tool_call_id: call.id, role: 'tool', name: call.function.name,
          content: JSON.stringify({
            exams_count: exams.length,
            upcoming_exam_commitments: upcomingExams.slice(0, 5),
            recent_attempts: attempts.slice(0, 5),
            sessions_count: sessions.length,
            due_flashcards_count: due.length,
          }),
        };
      }

      case 'create_studio_note': {
        const title = String(args.title ?? '').trim();
        const content = String(args.content ?? '').trim();
        if (!title || !content) {
          return { tool_call_id: call.id, role: 'tool', name: call.function.name, content: 'Erro: title e content são obrigatórios.' };
        }
        const doc = await db.gInsert<any>('studio_document', {
          profile_id: profileId,
          title,
          content,
          kind: String(args.kind ?? 'summary'),
        });
        return {
          tool_call_id: call.id, role: 'tool', name: call.function.name,
          content: `Documento criado no Studio: "${doc.title}" (id ${doc.id}, tipo ${doc.kind}).`,
        };
      }

      case 'list_projects': {
        const [projects, tasks] = await Promise.all([
          db.gList<any>('project', profileId),
          db.gList<any>('project_task', profileId),
        ]);
        return {
          tool_call_id: call.id, role: 'tool', name: call.function.name,
          content: projects.length
            ? JSON.stringify(projects.map((p) => ({
                id: p.id, title: p.title, status: p.status, due_at: p.due_at,
                tasks: tasks.filter((t) => t.project_id === p.id).map((t) => ({ id: t.id, title: t.title, done: t.done })),
              })))
            : 'Nenhum projeto cadastrado.',
        };
      }

      default:
        return { tool_call_id: call.id, role: 'tool', name: call.function.name, content: `Ferramenta desconhecida: ${call.function.name}` };
    }
  } catch (e: any) {
    return { tool_call_id: call.id, role: 'tool', name: call.function.name, content: `Erro ao executar ${call.function.name}: ${e.message}` };
  }
}
