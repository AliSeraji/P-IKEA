import { type KeyboardEvent, useId, useState } from "react";
import { toSearchOptions } from "./suggestions";
import { useSuggestions } from "./use-suggestions";

const NO_SUGGESTIONS = { categories: [], products: [], total: 0 };

/** The text, the suggestions for it and the arrow keys (the ARIA "combobox" pattern). */
export function useSearchBox(query = "") {
  const listId = useId();
  const [text, setText] = useState(query);
  const [isOpen, setIsOpen] = useState(false);
  const [chosenKey, setChosenKey] = useState<string | null>(null);

  const [shownQuery, setShownQuery] = useState(query);
  if (query !== shownQuery) {
    setShownQuery(query);
    setText(query);
  }

  const result = useSuggestions(isOpen ? text : "");
  const options = result
    ? toSearchOptions(result.search, result.suggestions)
    : toSearchOptions("", NO_SUGGESTIONS);
  const activeIndex = options.findIndex(({ key }) => key === chosenKey);
  const activeKey = activeIndex >= 0 ? chosenKey : null;

  function type(value: string) {
    setText(value);
    setIsOpen(true);
    setChosenKey(null);
  }

  function close() {
    setIsOpen(false);
    setChosenKey(null);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // While composing (some keyboards), Enter and the arrows belong to the keyboard.
    if (event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setIsOpen(true);
      if (options.length === 0) return;
      const step = event.key === "ArrowDown" ? 1 : -1;
      // One place more than the options: the text itself.
      const places = options.length + 1;
      const next = (activeIndex + 1 + step + places) % places;
      setChosenKey(next === 0 ? null : options[next - 1].key);
    } else if (event.key === "Enter" && activeKey !== null) {
      event.preventDefault();
      document.getElementById(`${listId}-${activeKey}`)?.click();
    }
  }

  return {
    listId,
    text,
    type,
    close,
    setIsOpen,
    isOpen,
    options,
    activeKey,
    isWithoutResults: result?.suggestions.total === 0 && options.length === 0,
    inputProps: {
      role: "combobox",
      "aria-autocomplete": "list" as const,
      "aria-expanded": isOpen && options.length > 0,
      "aria-controls": listId,
      "aria-activedescendant":
        activeKey === null ? undefined : `${listId}-${activeKey}`,
      onKeyDown,
    },
  };
}

export type SearchBoxState = ReturnType<typeof useSearchBox>;
