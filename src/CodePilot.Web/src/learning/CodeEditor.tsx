import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type ReactNode,
  type UIEvent,
} from "react";
import { useTranslation } from "react-i18next";
import { Button, Textarea } from "../components";
import styles from "./CodeEditor.module.css";

export interface CodeEditorTemplate {
  id: string;
  label: string;
  code: string;
}

interface CodeSuggestion {
  id: string;
  label: string;
  insertText: string;
  detail: string;
  /** Optional caret offset relative to the end of the inserted text. */
  cursorOffset?: number;
}

export interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  templates?: CodeEditorTemplate[];
  /** Shown in the "next value" box while no suggestion is active. */
  hint?: string;
  /** Optional control id (normally supplied by a wrapping FormField). */
  id?: string;
}

function filterSuggestions(all: CodeSuggestion[], query: string): CodeSuggestion[] {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return all;
  }
  return all
    .filter(
      (suggestion) =>
        suggestion.label.toLowerCase().startsWith(needle) ||
        suggestion.insertText.toLowerCase().startsWith(needle),
    )
    .slice(0, 12);
}

const CSHARP_TOKEN_RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*")|('(?:\\.|[^'\\])*')|(\b\d+(?:\.\d+)?[mMfFdDlL]?\b)|(\b(?:string|int|decimal|double|float|bool|char|var)\b)|(\b(?:true|false|null|if|else|switch|case|for|while|do|break|continue|return|class|public|private|static|void|new|using|namespace)\b)|(\b[A-Za-z_][A-Za-z0-9_]*(?=\s*\())|(\b[A-Za-z_][A-Za-z0-9_]*\b)|([{}()[\];,.=+\-*/%<>!&|?:]+)/g;

function highlightCSharp(code: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let key = 0;
  CSHARP_TOKEN_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = CSHARP_TOKEN_RE.exec(code)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(code.slice(lastIndex, match.index));
    }
    const text = match[0];
    let className: string | undefined;
    if (match[1]) className = styles.tokenComment;
    else if (match[2] || match[3]) className = styles.tokenString;
    else if (match[4]) className = styles.tokenNumber;
    else if (match[5]) className = styles.tokenType;
    else if (match[6]) className = styles.tokenKeyword;
    else if (match[7]) className = styles.tokenMethod;
    else if (match[8]) className = styles.tokenIdentifier;
    else if (match[9]) className = styles.tokenPunctuation;

    nodes.push(
      className ? (
        <span key={key++} className={className}>
          {text}
        </span>
      ) : (
        text
      ),
    );
    lastIndex = match.index + text.length;
  }
  if (lastIndex < code.length) {
    nodes.push(code.slice(lastIndex));
  }
  if (code.endsWith("\n")) {
    nodes.push("\n");
  }
  return nodes;
}

/**
 * Lightweight C# exercise editor: syntax-highlighted overlay, line numbers,
 * template insertion, keyboard-accessible autocomplete and a live "next value"
 * box above the editor. It is a UI aid only; answers are validated by the API.
 */
export function CodeEditor({ value, onChange, templates = [], hint, id }: CodeEditorProps) {
  const { t } = useTranslation(["learning", "common"]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const highlightRef = useRef<HTMLPreElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const pendingCaret = useRef<number | null>(null);
  const listboxId = useId();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [forced, setForced] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const baseSuggestions = useMemo<CodeSuggestion[]>(
    () => [
      { id: "type-string", label: "string", insertText: "string ", detail: t("editor.suggestions.string") },
      { id: "type-int", label: "int", insertText: "int ", detail: t("editor.suggestions.int") },
      { id: "type-decimal", label: "decimal", insertText: "decimal ", detail: t("editor.suggestions.decimal") },
      { id: "type-bool", label: "bool", insertText: "bool ", detail: t("editor.suggestions.bool") },
      { id: "type-char", label: "char", insertText: "char ", detail: t("editor.suggestions.char") },
      { id: "keyword-var", label: "var", insertText: "var ", detail: t("editor.suggestions.var") },
      {
        id: "method-console",
        label: "Console.WriteLine",
        insertText: "Console.WriteLine()",
        cursorOffset: -1,
        detail: t("editor.suggestions.console"),
      },
      { id: "bool-true", label: "true", insertText: "true", detail: t("editor.suggestions.true") },
      { id: "bool-false", label: "false", insertText: "false", detail: t("editor.suggestions.false") },
      {
        id: "snippet-string",
        label: 'string name = "";',
        insertText: 'string studentName = "Ada";',
        detail: t("editor.suggestions.stringVar"),
      },
      {
        id: "snippet-int",
        label: "int count = 0;",
        insertText: "int age = 25;",
        detail: t("editor.suggestions.intVar"),
      },
      {
        id: "snippet-decimal",
        label: "decimal price = 0m;",
        insertText: "decimal tuition = 149.90m;",
        detail: t("editor.suggestions.decimalVar"),
      },
      {
        id: "snippet-bool",
        label: "bool isReady = true;",
        insertText: "bool isEnrolled = true;",
        detail: t("editor.suggestions.boolVar"),
      },
    ],
    [t],
  );

  const templateSuggestions = useMemo<CodeSuggestion[]>(
    () =>
      templates.map((template) => ({
        id: `template-${template.id}`,
        label: template.label,
        insertText: template.code,
        detail: t("editor.kinds.template"),
      })),
    [t, templates],
  );

  const allSuggestions = useMemo(
    () => [...baseSuggestions, ...templateSuggestions],
    [baseSuggestions, templateSuggestions],
  );

  const suggestions = useMemo(() => filterSuggestions(allSuggestions, query), [allSuggestions, query]);
  const effectiveIndex = suggestions.length > 0 ? Math.min(activeIndex, suggestions.length - 1) : 0;
  const activeSuggestion = open && suggestions.length > 0 ? suggestions[effectiveIndex] : null;

  useEffect(() => {
    setActiveIndex(0);
  }, [open, query]);

  useEffect(() => {
    if (pendingCaret.current === null) {
      return;
    }
    const element = textareaRef.current;
    if (element) {
      element.focus();
      element.setSelectionRange(pendingCaret.current, pendingCaret.current);
    }
    pendingCaret.current = null;
  }, [value]);

  const highlighted = useMemo(() => highlightCSharp(value), [value]);
  const lineNumbers = useMemo(
    () => Array.from({ length: Math.max(1, value.split("\n").length) }, (_, index) => index + 1),
    [value],
  );

  const insertSuggestion = (suggestion: CodeSuggestion) => {
    const textarea = textareaRef.current;
    const start = textarea?.selectionStart ?? value.length;
    const end = textarea?.selectionEnd ?? start;
    const before = value.slice(0, start);
    const tokenMatch = before.match(/[A-Za-z_][A-Za-z0-9_]*$/);
    const tokenStart = tokenMatch ? start - tokenMatch[0].length : start;
    const nextValue = value.slice(0, tokenStart) + suggestion.insertText + value.slice(end);
    pendingCaret.current =
      tokenStart + suggestion.insertText.length + (suggestion.cursorOffset ?? 0);
    onChange(nextValue);
    setOpen(false);
    setForced(false);
    setQuery("");
  };

  const applyTemplate = (template: CodeEditorTemplate) => {
    const textarea = textareaRef.current;
    const isFocused = textarea !== null && document.activeElement === textarea;
    const start = isFocused ? (textarea?.selectionStart ?? value.length) : value.length;
    const end = isFocused ? (textarea?.selectionEnd ?? start) : value.length;
    const before = value.slice(0, start);
    const after = value.slice(end);
    const leading = before.length > 0 && !before.endsWith("\n") ? "\n" : "";
    const block = `${leading}${template.code}`;
    const trailing = after.startsWith("\n") ? "" : "\n";
    const inserted = `${block}${trailing}`;
    pendingCaret.current = before.length + inserted.length;
    onChange(before + inserted + after);
    setOpen(false);
    setForced(false);
    setQuery("");
  };

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const nextValue = event.target.value;
    onChange(nextValue);
    const caret = event.target.selectionStart ?? nextValue.length;
    const before = nextValue.slice(0, caret);
    const token = before.match(/[A-Za-z_][A-Za-z0-9_]*$/)?.[0] ?? "";
    if (token.length > 0) {
      setQuery(token);
      setForced(false);
      setOpen(true);
    } else if (forced) {
      setQuery("");
      setOpen(true);
    } else {
      setQuery("");
      setOpen(false);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.ctrlKey || event.metaKey) && event.code === "Space") {
      event.preventDefault();
      const caret = event.currentTarget.selectionStart ?? value.length;
      const before = value.slice(0, caret);
      const token = before.match(/[A-Za-z_][A-Za-z0-9_]*$/)?.[0] ?? "";
      setQuery(token);
      setForced(true);
      setOpen(true);
      setActiveIndex(0);
      return;
    }

    if (!open || suggestions.length === 0) {
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (Math.min(index, suggestions.length - 1) + 1) % suggestions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex(
        (index) => (Math.min(index, suggestions.length - 1) - 1 + suggestions.length) % suggestions.length,
      );
    } else if (event.key === "Enter" || event.key === "Tab") {
      event.preventDefault();
      const suggestion = suggestions[Math.min(activeIndex, suggestions.length - 1)];
      if (suggestion) {
        insertSuggestion(suggestion);
      }
    } else if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      setForced(false);
      setQuery("");
    }
  };

  const handleScroll = (event: UIEvent<HTMLTextAreaElement>) => {
    const { scrollTop, scrollLeft } = event.currentTarget;
    if (highlightRef.current) {
      highlightRef.current.scrollTop = scrollTop;
      highlightRef.current.scrollLeft = scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = scrollTop;
    }
  };

  const clearCode = () => {
    pendingCaret.current = 0;
    onChange("");
    setOpen(false);
    setForced(false);
    setQuery("");
  };

  return (
    <div className={styles.editor}>
      {templates.length > 0 || value.length > 0 ? (
        <div className={styles.toolbar} role="group" aria-label={t("editor.templatesLabel")}>
          <span className={styles.toolbarLabel}>{t("editor.templatesLabel")}</span>
          {templates.map((template) => (
            <Button
              key={template.id}
              type="button"
              size="sm"
              variant="outline"
              onClick={() => applyTemplate(template)}
            >
              {template.label}
            </Button>
          ))}
          {value.length > 0 ? (
            <Button type="button" size="sm" variant="ghost" onClick={clearCode}>
              {t("editor.clearCode")}
            </Button>
          ) : null}
        </div>
      ) : null}

      <div className={styles.nextValue} role="status" aria-live="polite" aria-atomic="true">
        <span className={styles.nextValueLabel}>{t("editor.nextValueLabel")}</span>
        {activeSuggestion ? (
          <>
            <code className={styles.nextValueCode}>{activeSuggestion.insertText.trimEnd()}</code>
            <span className={styles.nextValueDetail}>{activeSuggestion.detail}</span>
          </>
        ) : (
          <span className={styles.nextValueDetail}>{hint ?? t("editor.nextValueIdle")}</span>
        )}
      </div>

      <div className={styles.shell}>
        <div ref={gutterRef} className={styles.gutter} aria-hidden="true">
          {lineNumbers.map((line) => (
            <span key={line} className={styles.lineNumber}>
              {line}
            </span>
          ))}
        </div>
        <div className={styles.surface}>
          <pre ref={highlightRef} className={styles.highlight} aria-hidden="true">
            <code>{highlighted}</code>
          </pre>
          <Textarea
            ref={textareaRef}
            id={id}
            value={value}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onScroll={handleScroll}
            rows={10}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            wrap="off"
            aria-autocomplete="list"
            className={styles.input}
          />
        </div>
      </div>

      {open && suggestions.length > 0 ? (
        <ul id={listboxId} role="listbox" aria-label={t("editor.suggestionsLabel")} className={styles.suggestions}>
          {suggestions.map((suggestion, index) => {
            const isActive = index === effectiveIndex;
            return (
              <li
                key={suggestion.id}
                role="option"
                aria-selected={isActive}
                className={`${styles.suggestion} ${isActive ? styles.suggestionActive : ""}`}
                onMouseDown={(event) => {
                  event.preventDefault();
                  insertSuggestion(suggestion);
                }}
                onMouseEnter={() => setActiveIndex(index)}
              >
                <span className={styles.suggestionLabel}>{suggestion.label}</span>
                <span className={styles.suggestionDetail}>{suggestion.detail}</span>
              </li>
            );
          })}
        </ul>
      ) : null}

      <span className={styles.shortcutHint}>{t("editor.shortcutHint")}</span>
    </div>
  );
}
