/** Study data adapter. Uses Supabase REST when configured and local storage for preview. */
import { supabaseConfigured, supabaseRest } from './supabase';
export type StudyWord = { english: string; russian: string; uzbek: string; example: string };
export type SpinTopic = { id: string; kind: 'article' | 'grammar'; day: number; title: string; info: string };
export type StudyTopic = { id: string; day: number; title: string; text: string; words: StudyWord[]; tasks: string; retellUz: string; retellEn: string; retellRu: string; category?: string; level?: string; source?: string; rule?: string; examples?: string; mistakes?: string; notes?: string; exercises?: string; explanationUz?: string; explanationEn?: string; explanationRu?: string; sourceArticleTitle?: string; sourceArticleUrl?: string; sourceArticleText?: string; spinLabel?: string; spinTopicId?: string; spinEnabled?: boolean };
export type Flashcard = StudyWord & { id: string; topicId?: string };
const key = 'study-content-v1';
const empty = { articles: [] as StudyTopic[], grammar: [] as StudyTopic[], spinTopics: [] as SpinTopic[], learned: [] as string[], studied: [] as string[], completedDays: [] as number[], currentDay: 1, streak: 0, lastStudyDate: '' };
type Data = typeof empty;
async function remote<T>(table: string, method = 'GET', body?: unknown): Promise<T> {
  return supabaseRest<T>(table, { method, body });
}
function read(): Data { try { return { ...empty, ...JSON.parse(localStorage.getItem(key) || '{}') }; } catch { return empty; } }
function write(data: Data) { localStorage.setItem(key, JSON.stringify(data)); }
export async function getStudyData(): Promise<Data> {
  if (!supabaseConfigured) return read();
  const [topics, progress, spinTopics] = await Promise.all([remote<Array<{ kind: string; content: StudyTopic }>>('study_topics?select=kind,content&order=day.asc'), remote<Array<{ key: string; value: unknown }>>('study_progress?select=key,value'), remote<SpinTopic[]>('spin_topics?select=id,kind,day,title,info&order=day.asc')]);
  const state = { ...empty, ...Object.fromEntries(progress.map(x => [x.key, x.value])) } as Data;
  state.articles = topics.filter(x => x.kind === 'article').map(x => x.content); state.grammar = topics.filter(x => x.kind === 'grammar').map(x => x.content); state.spinTopics = spinTopics; return state;
}
export async function saveStudyTopic(kind: 'article' | 'grammar', topic: StudyTopic) {
  if (supabaseConfigured) await remote('study_topics?on_conflict=id', 'POST', { id: topic.id, kind, day: topic.day, content: topic });
  else { const data = read(); const field = kind === 'article' ? 'articles' : 'grammar'; data[field] = [...data[field].filter(x => x.id !== topic.id), topic].sort((a,b) => a.day-b.day); write(data); }
}
export async function removeStudyTopic(kind: 'article' | 'grammar', id: string) {
  if (supabaseConfigured) { await remote(`study_topics?id=eq.${encodeURIComponent(id)}&kind=eq.${kind}`, 'DELETE'); return; }
  const data = read(); const field = kind === 'article' ? 'articles' : 'grammar'; data[field] = data[field].filter(x => x.id !== id); write(data);
}
export async function saveSpinTopic(topic: SpinTopic) {
  if (supabaseConfigured) await remote('spin_topics?on_conflict=id', 'POST', topic);
  else { const data=read(); data.spinTopics=[...data.spinTopics.filter(x=>x.id!==topic.id),topic].sort((a,b)=>a.day-b.day); write(data); }
}
export async function removeSpinTopic(id: string) {
  if (supabaseConfigured) { await remote(`spin_topics?id=eq.${encodeURIComponent(id)}`, 'DELETE'); return; }
  const data=read(); data.spinTopics=data.spinTopics.filter(x=>x.id!==id); write(data);
}
export async function updateStudyProgress(patch: Partial<Data>) {
  if (supabaseConfigured) { await Promise.all(Object.entries(patch).map(([key, value]) => remote('study_progress?on_conflict=key', 'POST', { key, value }))); return; }
  write({ ...read(), ...patch });
}
export async function getFlashcards(): Promise<Flashcard[]> { if (supabaseConfigured) return (await remote<Array<{ content: Flashcard }>>('study_cards?select=content&order=created_at.desc')).map(x => x.content); return JSON.parse(localStorage.getItem(`${key}-cards`) || '[]'); }
export async function addFlashcards(cards: Flashcard[]) { if (supabaseConfigured) { await remote('study_cards?on_conflict=id', 'POST', cards.map(content => ({ id: content.id, content }))); return; } localStorage.setItem(`${key}-cards`, JSON.stringify([...await getFlashcards(), ...cards])); }
export async function markLearned(id: string) { const data = await getStudyData(); const learned = data.learned.includes(id) ? data.learned : [...data.learned, id]; await updateStudyProgress({ learned }); }
export async function markStudiedTopic(id: string) { const data=await getStudyData();const isMarked=data.studied.includes(id);const studied=isMarked?data.studied.filter(x=>x!==id):[...data.studied,id];const today=new Date().toISOString().slice(0,10);const yesterday=new Date(Date.now()-86400000).toISOString().slice(0,10);const streak=isMarked?data.streak:data.lastStudyDate===today?data.streak:data.lastStudyDate===yesterday?data.streak+1:1;const day=data.grammar.find(x=>x.id===id)?.day||data.currentDay;const completedDays=isMarked?data.completedDays.filter(x=>x!==day):Array.from(new Set([...data.completedDays,day])).sort((a,b)=>a-b);await updateStudyProgress({studied,completedDays,streak,lastStudyDate:isMarked?data.lastStudyDate:today});return studied; }
