import { apiRequest } from "./client";

export interface CourseInfo {
  slug: string;
  title: string;
  description: string;
  level: string;
  estimatedMinutes: number;
}

export interface LessonSummary {
  slug: string;
  title: string;
  summary: string;
  estimatedMinutes: number;
  status: string;
  objectives: string[];
  completed: boolean;
  lastViewedAtUtc: string | null;
}

export interface ModuleInfo {
  slug: string;
  title: string;
  description: string;
  lessons: LessonSummary[];
}

export interface ProgressSummary {
  completedLessons: number;
  totalLessons: number;
  percentComplete: number;
  lastLessonSlug: string | null;
  continueLessonSlug: string | null;
}

export interface Curriculum {
  course: CourseInfo;
  modules: ModuleInfo[];
  progress: ProgressSummary;
}

export interface ContentBlock {
  kind: string;
  text?: string | null;
  caption?: string | null;
  code?: string | null;
  language?: string | null;
  tone?: string | null;
  title?: string | null;
  items?: string[] | null;
  headers?: string[] | null;
  rows?: string[][] | null;
}

export interface LessonSection {
  id: string;
  title: string;
  blocks: ContentBlock[];
}

export interface CommonMistake {
  mistake: string;
  why: string;
  fix: string;
}

export interface ExerciseOption {
  id: string;
  text: string;
}

export interface ExerciseTemplate {
  id: string;
  label: string;
  code: string;
}

export interface Exercise {
  id: string;
  kind: string;
  title: string;
  prompt: string;
  hint: string | null;
  starterCode: string | null;
  options: ExerciseOption[] | null;
  requirementLabels: string[] | null;
  templates: ExerciseTemplate[] | null;
}

export interface LessonProgress {
  completed: boolean;
  completedAtUtc: string | null;
  lastViewedAtUtc: string | null;
}

export interface LessonLink {
  slug: string;
  title: string;
}

export interface LessonDetail {
  slug: string;
  title: string;
  summary: string;
  estimatedMinutes: number;
  moduleSlug: string;
  moduleTitle: string;
  objectives: string[];
  sections: LessonSection[];
  commonMistakes: CommonMistake[];
  exercises: Exercise[];
  progress: LessonProgress;
  nextLesson: LessonLink | null;
}

export interface ExerciseRequirementResult {
  id: string;
  label: string;
  satisfied: boolean;
}

export interface ExerciseCheckResult {
  correct: boolean;
  kind: string;
  staticCheck: boolean;
  message: string;
  explanation: string | null;
  requirements: ExerciseRequirementResult[];
}

export function fetchCurriculum(locale: string, signal?: AbortSignal): Promise<Curriculum> {
  return apiRequest<Curriculum>("/api/v1/learning/curriculum", { method: "GET", locale, signal });
}

export function fetchLesson(slug: string, locale: string, signal?: AbortSignal): Promise<LessonDetail> {
  return apiRequest<LessonDetail>(`/api/v1/learning/lessons/${encodeURIComponent(slug)}`, {
    method: "GET",
    locale,
    signal,
  });
}

export function markLessonViewed(slug: string, locale: string): Promise<LessonProgress> {
  return apiRequest<LessonProgress>(`/api/v1/learning/lessons/${encodeURIComponent(slug)}/view`, {
    method: "POST",
    csrf: true,
    locale,
  });
}

export function setLessonCompletion(slug: string, completed: boolean, locale: string): Promise<LessonProgress> {
  return apiRequest<LessonProgress>(`/api/v1/learning/lessons/${encodeURIComponent(slug)}/completion`, {
    method: "PUT",
    body: { completed },
    csrf: true,
    locale,
  });
}

export function checkExercise(
  slug: string,
  exerciseId: string,
  answer: string,
  locale: string,
): Promise<ExerciseCheckResult> {
  return apiRequest<ExerciseCheckResult>(
    `/api/v1/learning/lessons/${encodeURIComponent(slug)}/exercises/${encodeURIComponent(exerciseId)}/check`,
    {
      method: "POST",
      body: { answer },
      csrf: true,
      locale,
    },
  );
}
