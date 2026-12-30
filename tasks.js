// Vercel serverless endpoint. Gemini key is read only from server environment variables.
const crypto = require('crypto');
const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const agents = [
  ['ALEX','Personal Assistant','Operations','Plans daily work, organizes priorities and coordinates tasks.'],
  ['MAYA','Social Media Manager','Business','Creates social calendars, post ideas and channel plans.'],
  ['NOVA','Social Media Analyst','Business','Analyzes social metrics, audiences and engagement patterns.'],
  ['ARYAN','Business Manager','Business','Builds business operations, offers and execution plans.'],
  ['LEO','Market Researcher','Business','Researches customers, markets, competitors and positioning.'],
  ['VICTOR','CEO Strategist','Business','Turns goals into high-level strategy and measurable milestones.'],
  ['PIXEL','Video Editor','Creative','Plans video edits, scenes, hooks, captions and shot lists.'],
  ['LUNA','Image Creator','Creative','Writes image concepts and prompts for image-generation tools.'],
  ['ZARA','Graphic Designer','Creative','Creates visual identity, layout and design direction.'],
  ['RYAN','Content Writer','Creative','Writes clear captions, scripts, articles and business copy.'],
  ['MAX','YouTube Manager','Business','Plans YouTube videos, titles, thumbnails and channel growth.'],
  ['SOPHIA','Marketing Strategist','Business','Builds campaigns, funnels, messaging and growth plans.'],
  ['FINN','Finance Assistant','Operations','Prepares budgets, cost breakdowns and financial summaries.'],
  ['DATA-X','Data Analyst','Technology','Structures data, metrics, reports and analytical insights.'],
  ['DEV','Website Developer','Technology','Plans and implements websites, frontend and backend work.'],
  ['CODE-X','App Developer','Technology','Plans mobile apps, APIs, architecture and implementation.'],
  ['ORION','Research Agent','Operations','Researches questions and produces evidence-aware summaries.'],
  ['EMMA','Email Manager','Operations','Drafts professional emails and communication workflows.'],
  ['ATLAS','Master Controller','Operations','Understands requests, delegates work and synthesizes team results.']
].map(([id, role, category, specialty]) => ({ id, role, category, specialty }));

function safeJson(text) {
  const cleaned = String(text || '').replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  try { return JSON.parse(cleaned); } catch {
    const start = cleaned.indexOf('{'); const end = cleaned.lastIndexOf('}');
    if (start >= 0 && end > start) return JSON.parse(cleaned.slice(start, end + 1));
    throw new Error('Gemini returned an unreadable response. Please retry.');
  }
}
async function gemini(prompt, systemInstruction) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('Gemini is not configured. Add GEMINI_API_KEY to the .env file and restart the server.');
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent?key=${encodeURIComponent(key)}`;
  const response = await fetch(endpoint, {
    method: 'POST', headers: { 'Content-Type':'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemInstruction }] },
      contents: [{ role:'user', parts:[{ text:prompt }] }],
      generationConfig: { temperature:0.55, maxOutputTokens:1800, responseMimeType:'application/json' }
    }), signal: AbortSignal.timeout(90000)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data?.error?.message || `Gemini API request failed (${response.status}).`;
    throw new Error(message.slice(0, 500));
  }
  const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
  if (!text) throw new Error('Gemini returned an empty response. Check API access and model availability.');
  return text;
}
const agentMap = new Map(agents.map(a => [a.id, a]));
async function executeTask(prompt) {
  const plannerText = await gemini(prompt,
    `You are ATLAS, master controller of Tech Spark's 19-agent team. Choose 1 to 4 relevant specialist agents (never ATLAS) and give each a concrete subtask. Available agents: ${agents.filter(a=>a.id!=='ATLAS').map(a=>`${a.id} (${a.role}; ${a.specialty})`).join('; ')}. Return JSON only: {"assigned":["AGENT_ID"],"delegations":[{"agent":"AGENT_ID","task":"specific subtask"}],"plan":"one sentence"}. Do not invent agent IDs.`);
  const plan = safeJson(plannerText);
  const valid = [...new Set((Array.isArray(plan.assigned) ? plan.assigned : []).filter(id => agentMap.has(id) && id !== 'ATLAS'))].slice(0, 4);
  if (!valid.length) throw new Error('ATLAS could not select a specialist. Please rephrase your task.');
  const delegations = Array.isArray(plan.delegations) ? plan.delegations : [];
  const work = await Promise.all(valid.map(async id => {
    const agent = agentMap.get(id);
    const delegation = delegations.find(d => d && d.agent === id)?.task || `Contribute your specialist expertise to this request: ${prompt}`;
    const output = await gemini(JSON.stringify({ userRequest:prompt, assignedSubtask:delegation }),
      `You are ${agent.id}, the ${agent.role} in Tech Spark AI Agent 19. Specialty: ${agent.specialty}. Complete only your delegated subtask. Be practical, specific and honest. Do not claim to have performed external actions, live research, sent messages, published content or edited files unless a connected tool actually did so. Return JSON only: {"agent":"${agent.id}","status":"completed","summary":"...","deliverable":"...","handoff":"optional next-agent suggestion or empty string"}.`);
    const result = safeJson(output);
    return { agent:id, role:agent.role, status:'completed', summary:String(result.summary || ''), deliverable:String(result.deliverable || output), handoff:String(result.handoff || '') };
  }));
  const finalText = await gemini(JSON.stringify({ request:prompt, plan:plan.plan || '', specialistResults:work }),
    'You are ATLAS, the master controller. Combine the specialist outputs into one useful final answer. Remove repetition, resolve inconsistencies where possible, clearly label assumptions and next steps. Never claim external actions were performed. Return JSON only: {"answer":"complete user-facing response","nextSteps":["..."],"teamSummary":"brief summary"}.');
  const final = safeJson(finalText);
  return { assigned:valid, plan:String(plan.plan || ''), results:work, answer:String(final.answer || 'The team completed its analysis.'), nextSteps:Array.isArray(final.nextSteps) ? final.nextSteps : [], teamSummary:String(final.teamSummary || '') };
}


module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.status(405).json({ error: 'Use POST.' }); return; }
  const prompt = String((req.body && req.body.prompt) || '').trim();
  if (!prompt) { res.status(400).json({ error: 'Please enter a task.' }); return; }
  if (prompt.length > 8000) { res.status(413).json({ error: 'Task is too long. Keep it under 8,000 characters.' }); return; }
  try {
    const result = await executeTask(prompt);
    res.status(200).json({ task: { id: crypto.randomUUID(), prompt, status: 'completed', createdAt: new Date().toISOString(), provider: 'Gemini', ...result } });
  } catch (e) { res.status(502).json({ error: String(e.message || 'Gemini request failed').slice(0, 500) }); }
};
