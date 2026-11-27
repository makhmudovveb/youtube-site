import { useEffect, useState } from 'react';
import { LessonCard } from '../components/LessonCard';
import { Seo } from '../components/Seo';
import { SkeletonCards } from '../components/SkeletonCards';
import { getLessons } from '../lib/contentService';
import type { Lesson } from '../types';
import { useApp } from '../context/AppContext';

export default function LessonsPage() {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [level, setLevel] = useState('all');
  const { lang, t } = useApp();

  useEffect(() => {
    void getLessons()
      .then(setLessons)
      .catch(() => setLessons([]))
      .finally(() => setLoading(false));
  }, []);

  const shown = level === 'all' ? lessons : lessons.filter((x) => x.level === level);

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <Seo title={t.lessons} description="Видеоуроки английского языка." />
      <h1 className="text-4xl font-black">{t.lessons}</h1>
      <p className="mt-3 text-slate-500">
        {lang === 'ru' ? 'Выберите тему и учитесь в своём темпе.' : 'Mavzuni tanlang va o‘z ritmingizda o‘rganing.'}
      </p>
      <div className="my-7 flex flex-wrap gap-2">
        {['all', 'A1', 'A2', 'B1', 'B2', 'C1'].map((item) => (
          <button
            onClick={() => setLevel(item)}
            key={item}
            className={'rounded-full px-4 py-2 text-sm font-semibold ' + (level === item ? 'bg-brand-600 text-white' : 'bg-white dark:bg-slate-900')}
          >
            {item === 'all' ? (lang === 'ru' ? 'Все уровни' : 'Barcha darajalar') : item}
          </button>
        ))}
      </div>
      {loading ? (
        <SkeletonCards count={6} variant="lesson" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((lesson) => <LessonCard lesson={lesson} key={lesson.id} />)}
        </div>
      )}
    </section>
  );
}
