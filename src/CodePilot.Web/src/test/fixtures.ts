import type { CurrentUser } from "../api/auth";
import type { Curriculum, LessonDetail } from "../api/learning";

export const learnerUser: CurrentUser = {
  userId: "11111111-1111-1111-1111-111111111111",
  email: "ada@example.com",
  displayName: "Ada",
  preferredLanguage: "en",
  roles: ["learner"],
};

export const curriculumFixture: Curriculum = {
  course: {
    slug: "csharp-foundations",
    title: "C# Foundations",
    description: "Start from zero and learn to write clear, correct C# programs.",
    level: "Beginner",
    estimatedMinutes: 90,
  },
  modules: [
    {
      slug: "csharp-basics",
      title: "Your First C# Programs",
      description: "Learn how C# stores values and how expressions combine them.",
      lessons: [
        {
          slug: "variables-and-data-types",
          title: "Variables and Data Types",
          summary: "Store values in named variables and pick the right built-in type.",
          estimatedMinutes: 25,
          status: "published",
          objectives: ["Explain what a variable is.", "Declare variables with explicit C# types."],
          completed: false,
          lastViewedAtUtc: null,
        },
        {
          slug: "operators-and-expressions",
          title: "Operators and Expressions",
          summary: "Combine values with arithmetic, comparison and logical operators.",
          estimatedMinutes: 25,
          status: "published",
          objectives: ["Use arithmetic operators."],
          completed: false,
          lastViewedAtUtc: null,
        },
      ],
    },
    {
      slug: "control-flow",
      title: "Making Decisions and Repeating Work",
      description: "Next you will make programs react to values with conditions and repeat work with loops.",
      lessons: [
        {
          slug: "conditionals",
          title: "Conditionals: if, else and switch",
          summary: "Choose between paths in a program.",
          estimatedMinutes: 25,
          status: "coming-soon",
          objectives: ["Write if, else if and else branches."],
          completed: false,
          lastViewedAtUtc: null,
        },
        {
          slug: "loops",
          title: "Loops: Repeating Work with for and while",
          summary: "Repeat a block of code.",
          estimatedMinutes: 30,
          status: "coming-soon",
          objectives: ["Use for loops."],
          completed: false,
          lastViewedAtUtc: null,
        },
      ],
    },
  ],
  progress: {
    completedLessons: 0,
    totalLessons: 2,
    percentComplete: 0,
    lastLessonSlug: null,
    continueLessonSlug: "variables-and-data-types",
  },
};

export const lessonFixture: LessonDetail = {
  slug: "variables-and-data-types",
  title: "Variables and Data Types",
  summary: "Store values in named variables and pick the right built-in type.",
  estimatedMinutes: 25,
  moduleSlug: "csharp-basics",
  moduleTitle: "Your First C# Programs",
  objectives: ["Explain what a variable is.", "Declare variables with explicit C# types."],
  sections: [
    {
      id: "what-is-a-variable",
      title: "What is a variable?",
      blocks: [
        { kind: "paragraph", text: "A variable is a named place in memory that stores a value." },
        { kind: "code", language: "csharp", caption: "A variable stores a value", code: "int completedLessons = 3;" },
        { kind: "list", items: ["int is the type.", "completedLessons is the name."] },
        { kind: "callout", tone: "note", title: "C# is statically typed", text: "A variable keeps its type." },
        {
          kind: "table",
          headers: ["Type", "Use it for"],
          rows: [
            ["int", "Counts"],
            ["decimal", "Money"],
          ],
        },
      ],
    },
  ],
  commonMistakes: [
    {
      mistake: "decimal price = 19.99;",
      why: "19.99 is a double literal.",
      fix: "Add the m suffix: 19.99m.",
    },
  ],
  exercises: [
    {
      id: "choose-decimal-type",
      kind: "single-choice",
      title: "Choose the right type for money",
      prompt: "Which C# type should you use for a price?",
      hint: null,
      starterCode: null,
      options: [
        { id: "double", text: "double" },
        { id: "decimal", text: "decimal" },
      ],
      requirementLabels: null,
      templates: null,
    },
    {
      id: "declare-profile-variables",
      kind: "code",
      title: "Declare a student profile",
      prompt: "Write four declarations.",
      hint: "Use one line per variable.",
      starterCode: "// Declare the four variables.\n",
      options: null,
      requirementLabels: ["A string named studentName", "A decimal named tuition"],
      templates: [
        { id: "string-template", label: "String variable template", code: 'string studentName = "Ada";' },
        { id: "number-template", label: "Number and decimal template", code: "int age = 25;\ndecimal tuition = 149.90m;" },
      ],
    },
  ],
  progress: { completed: false, completedAtUtc: null, lastViewedAtUtc: null },
  nextLesson: { slug: "operators-and-expressions", title: "Operators and Expressions" },
};
