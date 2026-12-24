import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { ApiError } from "../api/client";
import { checkExercise, type Exercise, type ExerciseCheckResult } from "../api/learning";
import { Alert, Badge, Button, FormField, Heading, RadioGroup, Stack, Text, Textarea } from "../components";
import styles from "./ExerciseCard.module.css";

export interface ExerciseCardProps {
  lessonSlug: string;
  exercise: Exercise;
  locale: string;
}

export function ExerciseCard({ lessonSlug, exercise, locale }: ExerciseCardProps) {
  const { t } = useTranslation(["learning", "common", "errors"]);
  const [selected, setSelected] = useState("");
  const [code, setCode] = useState(exercise.starterCode ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ExerciseCheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isChoice = exercise.kind === "single-choice";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (isChoice && !selected) {
      setError(t("lesson.exerciseChooseAnswer"));
      return;
    }
    if (!isChoice && !code.trim()) {
      setError(t("lesson.exerciseWriteCode"));
      return;
    }

    setSubmitting(true);
    try {
      const checked = await checkExercise(lessonSlug, exercise.id, isChoice ? selected : code, locale);
      setResult(checked);
    } catch (caught) {
      if (caught instanceof ApiError) {
        if (caught.kind === "network") {
          setError(t("network.unreachable", { ns: "errors" }));
        } else if (caught.kind === "rateLimited") {
          setError(t("rateLimited", { ns: "errors" }));
        } else if (caught.kind === "validation") {
          setError(t("badRequest", { ns: "errors" }));
        } else {
          setError(t("generic", { ns: "errors" }));
        }
      } else {
        setError(t("generic", { ns: "errors" }));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <article className={styles.card} aria-labelledby={`exercise-${exercise.id}-title`}>
      <Stack gap="4">
        <Heading level={3} size="md" id={`exercise-${exercise.id}-title`}>
          {exercise.title}
        </Heading>
        <form className={styles.form} noValidate onSubmit={(event) => void handleSubmit(event)}>
          {isChoice ? (
            <RadioGroup
              legend={exercise.prompt}
              hint={t("lesson.exerciseChoiceHint")}
              options={(exercise.options ?? []).map((option) => ({ value: option.id, label: option.text }))}
              value={selected}
              onChange={setSelected}
            />
          ) : (
            <Stack gap="3">
              <Text>{exercise.prompt}</Text>
              {exercise.requirementLabels && exercise.requirementLabels.length > 0 ? (
                <div>
                  <Text size="sm" weight="semibold">
                    {t("lesson.requirementsTitle")}
                  </Text>
                  <ul className={styles.requirementHintList}>
                    {exercise.requirementLabels.map((label, index) => (
                      <li key={index}>{label}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <FormField label={t("lesson.exerciseCodeLabel")} hint={t("lesson.exerciseCodeHint")}>
                <Textarea
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  rows={8}
                  spellCheck={false}
                  autoCapitalize="off"
                  autoCorrect="off"
                  className={styles.codeInput}
                />
              </FormField>
              {exercise.hint ? (
                <Text size="sm" tone="secondary">
                  {exercise.hint}
                </Text>
              ) : null}
            </Stack>
          )}

          {error ? <Alert variant="danger">{error}</Alert> : null}

          <div>
            <Button type="submit" loading={submitting}>
              {submitting
                ? t("lesson.checking")
                : result && !result.correct
                  ? t("lesson.tryAgain")
                  : t("lesson.checkAnswer")}
            </Button>
          </div>
        </form>

        {result ? (
          <Alert
            variant={result.correct ? "success" : "danger"}
            title={result.correct ? t("lesson.correctTitle") : t("lesson.incorrectTitle")}
          >
            <Stack gap="2">
              <Text size="sm">{result.message}</Text>
              {result.requirements.length > 0 ? (
                <ul className={styles.resultList}>
                  {result.requirements.map((requirement) => (
                    <li key={requirement.id} className={styles.resultItem}>
                      <Badge tone={requirement.satisfied ? "success" : "danger"}>
                        {requirement.satisfied ? t("lesson.requirementMet") : t("lesson.requirementMissing")}
                      </Badge>
                      <span>{requirement.label}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              {result.explanation ? (
                <div>
                  <Text size="sm" weight="semibold">
                    {t("lesson.explanationLabel")}
                  </Text>
                  <Text size="sm">{result.explanation}</Text>
                </div>
              ) : null}
            </Stack>
          </Alert>
        ) : null}
      </Stack>
    </article>
  );
}
