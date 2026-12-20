import React from 'react';
import { ALL_SUBJECTS, getChaptersForSubjects } from '../data/syllabus';
import { SubjectId } from '../types/nstse';

export const SyllabusOverview: React.FC<{ subjects?: SubjectId[] }> = ({ subjects = ALL_SUBJECTS }) => {
  const relevant = subjects.filter((s) => s === 'Mathematics' || s === 'Critical Thinking');
  if (!relevant.length) return null;
  const chapters = getChaptersForSubjects(relevant);

  return (
    <details open className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm">
      <summary className="cursor-pointer font-semibold text-slate-900">Mathematics and Critical Thinking syllabus</summary>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        {relevant.map((subject) => (
          <div key={subject}>
            <h3 className="font-semibold text-slate-800">{subject}</h3>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-slate-600">
              {chapters.filter((chapter) => chapter.subject === subject).map((chapter) => (
                <li key={chapter.id}>{chapter.name}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </details>
  );
};
