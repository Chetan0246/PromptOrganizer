"use client";

import { useEffect, useMemo, useState } from "react";

type Prompt = {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: number;
};

const STORAGE_KEY = "prompt-organizer.prompts";

export default function HomePage() {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [search, setSearch] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [hasLoaded, setHasLoaded] = useState(false);

  useEffect(() => {
    // Load prompts from localStorage on first client render.
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as Prompt[];
        setPrompts(parsed);
      } catch {
        setPrompts([]);
      }
    }
    setHasLoaded(true);
  }, []);

  useEffect(() => {
    // Persist prompts to localStorage on every change.
    if (hasLoaded) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prompts));
    }
  }, [prompts, hasLoaded]);

  const availableTags = useMemo(() => {
    const allTags = prompts.flatMap((prompt) => prompt.tags);
    return Array.from(new Set(allTags)).sort((a, b) => a.localeCompare(b));
  }, [prompts]);

  const filteredPrompts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return prompts.filter((prompt) => {
      const matchesSearch =
        normalizedSearch.length === 0 ||
        prompt.title.toLowerCase().includes(normalizedSearch) ||
        prompt.content.toLowerCase().includes(normalizedSearch);

      const matchesTags =
        selectedTags.length === 0 ||
        selectedTags.every((tag) => prompt.tags.includes(tag));

      // Filter prompts by search + tag selections in real time.
      return matchesSearch && matchesTags;
    });
  }, [prompts, search, selectedTags]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();
    if (!trimmedTitle || !trimmedContent) {
      return;
    }

    const tagList = tagsInput
      .split(",")
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean);

    const uniqueTags = Array.from(new Set(tagList));

    const newPrompt: Prompt = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      title: trimmedTitle,
      content: trimmedContent,
      tags: uniqueTags,
      createdAt: Date.now()
    };

    setPrompts((prev) => [newPrompt, ...prev]);
    setTitle("");
    setContent("");
    setTagsInput("");
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const handleCopy = async (prompt: Prompt) => {
    await navigator.clipboard.writeText(prompt.content);
    setCopiedId(prompt.id);
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-10">
      <header className="space-y-3">
        <p className="text-sm uppercase tracking-[0.2em] text-neutral-500">
          Prompt Organizer
        </p>
        <h1 className="text-3xl font-semibold text-neutral-900">
          Save, tag, and reuse your best prompts.
        </h1>
        <p className="max-w-2xl text-sm text-neutral-600">
          A lightweight local tool for vibe coding. Everything stays in your
          browser.
        </p>
      </header>

      <section className="space-y-4 rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <h2 className="text-lg font-medium text-neutral-900">Search</h2>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search prompts by title or content..."
            className="w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm text-neutral-800 outline-none ring-neutral-300 focus:ring-2 md:max-w-sm"
          />
        </div>

        {availableTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {availableTags.map((tag) => {
              const isActive = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    isActive
                      ? "border-neutral-800 bg-neutral-800 text-white"
                      : "border-neutral-200 bg-white text-neutral-600"
                  }`}
                >
                  {tag}
                </button>
              );
            })}
            {selectedTags.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedTags([])}
                className="text-xs font-medium text-neutral-500 underline"
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </section>

      <section className="space-y-4 rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-medium text-neutral-900">Add Prompt</h2>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2 text-sm font-medium text-neutral-700">
              Title
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Debug a flaky test"
                className="w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm text-neutral-800 outline-none ring-neutral-300 focus:ring-2"
              />
            </label>
            <label className="space-y-2 text-sm font-medium text-neutral-700">
              Tags (comma-separated)
              <input
                value={tagsInput}
                onChange={(event) => setTagsInput(event.target.value)}
                placeholder="debug, tests"
                className="w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm text-neutral-800 outline-none ring-neutral-300 focus:ring-2"
              />
            </label>
          </div>
          <label className="space-y-2 text-sm font-medium text-neutral-700">
            Prompt
            <textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Ask the model to explain failing test output and suggest fixes..."
              rows={5}
              className="w-full resize-none rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm text-neutral-800 outline-none ring-neutral-300 focus:ring-2"
            />
          </label>
          <button
            type="submit"
            className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
          >
            Save prompt
          </button>
        </form>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium text-neutral-900">
            Saved Prompts
          </h2>
          <span className="text-sm text-neutral-500">
            {filteredPrompts.length} prompt{filteredPrompts.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="grid gap-4">
          {filteredPrompts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-neutral-200 bg-white p-6 text-sm text-neutral-500">
              No prompts yet. Add your first prompt or adjust the filters.
            </div>
          ) : (
            filteredPrompts.map((prompt) => (
              <article
                key={prompt.id}
                className="space-y-4 rounded-xl border border-neutral-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold text-neutral-900">
                      {prompt.title}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {prompt.tags.length === 0 ? (
                        <span className="text-xs text-neutral-400">No tags</span>
                      ) : (
                        prompt.tags.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => toggleTag(tag)}
                            className={`rounded-full border px-3 py-1 text-xs font-medium ${
                              selectedTags.includes(tag)
                                ? "border-neutral-800 bg-neutral-800 text-white"
                                : "border-neutral-200 bg-neutral-50 text-neutral-600"
                            }`}
                          >
                            {tag}
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(prompt)}
                    className="self-start rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs font-medium text-neutral-700 hover:border-neutral-300"
                  >
                    {copiedId === prompt.id ? "Copied!" : "Copy"}
                  </button>
                </div>
                <pre className="whitespace-pre-wrap rounded-lg border border-neutral-200 bg-neutral-50 p-4 text-sm text-neutral-800">
                  {prompt.content}
                </pre>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
