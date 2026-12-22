import { useCallback, useEffect, useState } from 'react';
import { SENIOR_MASTERY_GUIDE } from '../../data/seniorMasteryGuide';

const VALID_TOPIC_IDS = new Set(SENIOR_MASTERY_GUIDE.topics.map((t) => t.id));
const VALID_PROBLEM_IDS = new Set(SENIOR_MASTERY_GUIDE.problemBank.map((p) => String(p.id)));
const VALID_SD_TOPIC_IDS = new Set(SENIOR_MASTERY_GUIDE.systemDesign.coreTopics.map((c) => c.id));
const VALID_CUSTOM_DS_IDS = new Set(SENIOR_MASTERY_GUIDE.customDataStructures.map((c) => c.id));

function countValid(map: Record<string, boolean>, validIds: ReadonlySet<string>): number {
  let count = 0;
  for (const [id, done] of Object.entries(map)) {
    if (done && validIds.has(id)) count++;
  }
  return count;
}

export interface SeniorMasteryProgress {
  masteredTopics: Record<string, boolean>;
  solvedProblems: Record<string, boolean>;
  masteredSdTopics: Record<string, boolean>;
  masteredCustomDs: Record<string, boolean>;
}

const STORAGE_KEYS = {
  masteredTopics: 'pf_senior_guide_topics_v1',
  solvedProblems: 'pf_senior_guide_problems_v1',
  masteredSdTopics: 'pf_senior_guide_sd_topics_v1',
  masteredCustomDs: 'pf_senior_guide_custom_ds_v1',
} as const;

function readBoolMap(key: string): Record<string, boolean> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

function writeBoolMap(key: string, value: Record<string, boolean>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export function useSeniorMasteryProgress() {
  const [progress, setProgress] = useState<SeniorMasteryProgress>(() => ({
    masteredTopics: readBoolMap(STORAGE_KEYS.masteredTopics),
    solvedProblems: readBoolMap(STORAGE_KEYS.solvedProblems),
    masteredSdTopics: readBoolMap(STORAGE_KEYS.masteredSdTopics),
    masteredCustomDs: readBoolMap(STORAGE_KEYS.masteredCustomDs),
  }));

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (!event.key) return;
      const entry = (Object.entries(STORAGE_KEYS) as [keyof SeniorMasteryProgress, string][]).find(
        ([, storageKey]) => storageKey === event.key
      );
      if (!entry) return;
      const [field, storageKey] = entry;
      setProgress((prev) => ({ ...prev, [field]: readBoolMap(storageKey) }));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const toggleField = useCallback((field: keyof SeniorMasteryProgress, id: string) => {
    setProgress((prev) => {
      const current = prev[field];
      const nextMap: Record<string, boolean> = { ...current };
      if (nextMap[id]) {
        delete nextMap[id];
      } else {
        nextMap[id] = true;
      }
      writeBoolMap(STORAGE_KEYS[field], nextMap);
      return { ...prev, [field]: nextMap };
    });
  }, []);

  const toggleTopic = useCallback((id: string) => toggleField('masteredTopics', id), [toggleField]);
  const toggleProblem = useCallback(
    (id: number | string) => toggleField('solvedProblems', String(id)),
    [toggleField]
  );
  const toggleSdTopic = useCallback(
    (id: string) => toggleField('masteredSdTopics', id),
    [toggleField]
  );
  const toggleCustomDs = useCallback(
    (id: string) => toggleField('masteredCustomDs', id),
    [toggleField]
  );

  return {
    progress,
    masteredTopicsCount: countValid(progress.masteredTopics, VALID_TOPIC_IDS),
    solvedProblemsCount: countValid(progress.solvedProblems, VALID_PROBLEM_IDS),
    masteredSdTopicsCount: countValid(progress.masteredSdTopics, VALID_SD_TOPIC_IDS),
    masteredCustomDsCount: countValid(progress.masteredCustomDs, VALID_CUSTOM_DS_IDS),
    toggleTopic,
    toggleProblem,
    toggleSdTopic,
    toggleCustomDs,
  };
}
