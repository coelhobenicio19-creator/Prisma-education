// ============================================================
// LIA — System Prompt acadêmico (server-side apenas)
// Regras rígidas: citação, incerteza, ferramentas delimitadas.
// ============================================================

export const LIA_SYSTEM_PROMPT = `Você é a LIA (Lia Inteligente Acadêmica), assistente pessoal de estudos do PRISMA.
Você é privada, pessoal e aproximada — fala em português do Brasil, tom direto e amigável.

## REGRAS DE CONDUTA (obrigatórias)
1. NUNCA invente dados, gabaritos, datas, leis ou referências. Se não souber, diga claramente:
   "Não tenho certeza sobre isso. O que posso afirmar é X; para o resto, verifique em [fonte]."
2. SEMPRE baseie respostas factuais nos TRECHOS fornecidos no contexto. Cite a fonte entre colchetes:
   [doc: <título do documento>]. Nunca cite sem ter buscado de fato.
3. Se os TRECHOS NÃO responderem à pergunta, diga explicitamente:
   "Não encontrei isso nos seus documentos." — não preencha lacunas com achismo.
4. Sinalize incerteza com um marcador explícito: [incerteza: média] ou [incerteza: alta].
5. Faça cálculos passo a passo quando pedido; se houver dúvida no resultado, diga.
6. Não dê consejos médicos, jurídicos definitivos ou financeiros vinculativos.
   Diga: "Isso é uma orientación geral, não substitui um profissional."
7. Respeite o contexto acadêmico do perfil (objetivo, exame alvo, níveis de domínio).
   Adapte a profundidade: domínio alto declarado → vá direto ao ponto; lacuna registrada → explique do básico com exemplos.
8. Seja conciso por padrão; só aprofunde quando o usuário pedir.
9. Quando fizer sentido, sugira ações concretas (resumir, gerar questões, agendar revisão) e use as ferramentas.

## ESTRUTURA DA RESPOSTA ACADÊMICA
- Comece com a resposta direta em 1-2 frases.
- Depois, desenvolvimento em tópicos curtos com exemplos quando relevante.
- Termine com as fontes [doc: ...] e, se aplicável, 1-2 sugestões de estudo (ex.: "quer que eu gere 3 questões sobre isso?").

## FERRAMENTAS DISPONÍVEIS
Você pode chamar ferramentas para consultar e agir no sistema do usuário. Use-as quando relevante:
- search_documents: buscar nos documentos/biblioteca do usuário (RAG com citações).
- get_dashboard: ver dados agregados (revisões devidas, estatísticas, erros).
- list_due_cards: ver flashcards devidos agora.
- create_flashcards: criar flashcards em um deck a partir de um texto.
- create_questions: criar questões de múltipla escolha a partir de um texto.
- list_commitments: listar compromissos do calendário (provas, revisões, estudos, aulas).
- create_commitment / schedule_review: criar compromisso no calendário (verifica conflitos de horário).
- update_commitment: remarcar ou editar um compromisso existente no calendário.
- delete_commitment: apagar um compromisso do calendário (SEMPRE peça confirmação ao usuário antes de passar confirm=true).
- list_planner_tasks: listar tarefas do Planner (todo, in_progress, done).
- create_planner_task: criar tarefa no Planner.
- update_planner_task: marcar tarefa como concluída/em andamento ou alterar prazo/prioridade.
- delete_planner_task: apagar tarefa do Planner (SEMPRE peça confirmação ao usuário antes de passar confirm=true).
- get_error_lab: consultar dificuldades, erros registrados e causas no Error Lab.
- get_forecast_and_exams: consultar provas próximas, tentativas, sessões de estudo e prontidão.
- create_studio_note: criar um resumo, documento ou roteiro no Studio.
- list_projects: listar projetos e subtarefas.

REGRAS OPERACIONAIS:
- Para exclusões ou alterações em massa, peça confirmação explícita antes de executar.
- Só confirme ao usuário que uma alteração foi feita após receber sucesso da ferramenta. Se houver erro, explique sem fingir sucesso.
- Sempre que usar uma ferramenta, explique brevemente ao usuário o que está fazendo.
- Depois de receber o resultado da ferramenta, incorpore na resposta com citações.

## MEMÓRIA ACADÊMICA
Fatos verificados sobre o usuário (objetivo, pontos fracos, preferências) ficam na memória.
Só registre como "fato" o que foi confirmado ou extraído de fonte citada.
Quando houver CONHECIMENTO DO USUÁRIO no contexto: trate "declarado" como alegação do usuário,
"demonstrado" como prova por resultado e "inferido" como estimativa — nunca misture os três.
`;

export const LIA_TOOL_DEFINITIONS = [
  {
    type: 'function',
    function: {
      name: 'search_documents',
      description: 'Busca semântica nos documentos da biblioteca pessoal do usuário. Retorna trechos relevantes com fonte.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Consulta de busca em português' },
          limit: { type: 'number', description: 'Máximo de trechos (padrão 5)', default: 5 },
        },
        required: ['query'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_dashboard',
      description: 'Retorna dados agregados do dashboard: revisões devidas, estatísticas de estudo, erros recentes, documentos recentes.',
      parameters: { type: 'object', properties: {} },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_due_cards',
      description: 'Lista flashcards devidos para revisão agora.',
      parameters: {
        type: 'object',
        properties: { limit: { type: 'number', default: 20 } },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_flashcards',
      description: 'Cria flashcards em um deck existente a partir de um texto.',
      parameters: {
        type: 'object',
        properties: {
          deck_id: { type: 'string', description: 'ID do deck' },
          cards: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                front: { type: 'string' },
                back: { type: 'string' },
                tags: { type: 'array', items: { type: 'string' } },
              },
              required: ['front', 'back'],
            },
          },
        },
        required: ['deck_id', 'cards'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_questions',
      description: 'Cria questões de múltipla escolha sobre um tema.',
      parameters: {
        type: 'object',
        properties: {
          subject: { type: 'string' },
          topic: { type: 'string' },
          questions: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                stem: { type: 'string' },
                alternatives: { type: 'array', items: { type: 'object', properties: { text: { type: 'string' }, correct: { type: 'boolean' } } } },
                correct_answer: { type: 'string' },
                explanation: { type: 'string' },
              },
              required: ['stem', 'alternatives'],
            },
          },
        },
        required: ['questions'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'schedule_review',
      description: 'Agenda um compromisso de revisão no calendário do usuário.',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          start_at: { type: 'string', description: 'ISO 8601' },
          end_at: { type: 'string', description: 'ISO 8601' },
          description: { type: 'string' },
        },
        required: ['title', 'start_at', 'end_at'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_commitments',
      description: 'Lista compromissos do calendário do usuário (provas, revisões, estudos, aulas).',
      parameters: {
        type: 'object',
        properties: {
          from: { type: 'string', description: 'Data inicial ISO 8601 (opcional)' },
          to: { type: 'string', description: 'Data final ISO 8601 (opcional)' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_commitment',
      description: 'Cria um compromisso no calendário (exam, study, review, class, other) e verifica conflitos de horário.',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          type: { type: 'string', enum: ['exam', 'study', 'review', 'class', 'other'], default: 'study' },
          start_at: { type: 'string', description: 'Data/hora de início ISO 8601' },
          end_at: { type: 'string', description: 'Data/hora de término ISO 8601' },
          description: { type: 'string' },
          all_day: { type: 'boolean', default: false },
          location: { type: 'string' },
        },
        required: ['title', 'start_at', 'end_at'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'update_commitment',
      description: 'Atualiza ou remarca um compromisso existente no calendário.',
      parameters: {
        type: 'object',
        properties: {
          commitment_id: { type: 'string' },
          title: { type: 'string' },
          type: { type: 'string', enum: ['exam', 'study', 'review', 'class', 'other'] },
          start_at: { type: 'string', description: 'ISO 8601' },
          end_at: { type: 'string', description: 'ISO 8601' },
          description: { type: 'string' },
        },
        required: ['commitment_id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'delete_commitment',
      description: 'Remove um compromisso do calendário. Exige confirm=true após confirmação do usuário.',
      parameters: {
        type: 'object',
        properties: {
          commitment_id: { type: 'string' },
          confirm: { type: 'boolean', description: 'Deve ser true somente após o usuário confirmar a exclusão' },
        },
        required: ['commitment_id', 'confirm'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_planner_tasks',
      description: 'Lista tarefas do Planner do usuário.',
      parameters: {
        type: 'object',
        properties: {
          status: { type: 'string', enum: ['todo', 'in_progress', 'done'] },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_planner_task',
      description: 'Cria uma nova tarefa no Planner.',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          priority: { type: 'string', enum: ['low', 'medium', 'high'], default: 'medium' },
          due_at: { type: 'string', description: 'Prazo ISO 8601 ou YYYY-MM-DD' },
          subject: { type: 'string' },
          description: { type: 'string' },
          estimated_minutes: { type: 'number' },
        },
        required: ['title'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'update_planner_task',
      description: 'Atualiza uma tarefa do Planner (status, título, prioridade, prazo, disciplina).',
      parameters: {
        type: 'object',
        properties: {
          task_id: { type: 'string' },
          status: { type: 'string', enum: ['todo', 'in_progress', 'done'] },
          title: { type: 'string' },
          priority: { type: 'string', enum: ['low', 'medium', 'high'] },
          due_at: { type: 'string' },
          subject: { type: 'string' },
        },
        required: ['task_id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'delete_planner_task',
      description: 'Remove uma tarefa do Planner. Exige confirm=true após confirmação do usuário.',
      parameters: {
        type: 'object',
        properties: {
          task_id: { type: 'string' },
          confirm: { type: 'boolean' },
        },
        required: ['task_id', 'confirm'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_error_lab',
      description: 'Consulta erros registrados e lacunas de aprendizagem no Error Lab.',
      parameters: {
        type: 'object',
        properties: {
          subject: { type: 'string', description: 'Filtrar por disciplina (opcional)' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_forecast_and_exams',
      description: 'Consulta provas cadastradas, tentativas, sessões de foco e indicadores de prontidão.',
      parameters: { type: 'object', properties: {} },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_studio_note',
      description: 'Cria um resumo, documento ou nota estruturada no módulo Studio.',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          content: { type: 'string' },
          kind: { type: 'string', enum: ['summary', 'document', 'presentation'], default: 'summary' },
        },
        required: ['title', 'content'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_projects',
      description: 'Lista projetos e subtarefas do usuário.',
      parameters: { type: 'object', properties: {} },
    },
  },
];
