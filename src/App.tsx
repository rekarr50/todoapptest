import { useState, useEffect, useRef } from "react";

interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
  category: Category;
}

type Category = "all" | "personal" | "work" | "shopping" | "other";
type Filter = "all" | "active" | "completed";
type Theme = "dark" | "light";

const categoryLabels: Record<Category, string> = {
  all: "هەموو",
  personal: "کەسی",
  work: "کار",
  shopping: "بازاڕکردن",
  other: "جۆری تر",
};

const categoryEmojis: Record<Category, string> = {
  all: "📋",
  personal: "👤",
  work: "💼",
  shopping: "🛒",
  other: "📌",
};

const filterLabels: Record<Filter, string> = {
  all: "هەموو",
  active: "چالاک",
  completed: "تەواوبوو",
};

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

// Theme-aware color helpers
function getCategoryColors(theme: Theme): Record<Category, string> {
  return {
    all: theme === "dark" ? "bg-slate-500" : "bg-slate-400",
    personal: "bg-blue-500",
    work: "bg-amber-500",
    shopping: "bg-emerald-500",
    other: "bg-purple-500",
  };
}

function SunIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-5 w-5 animate-theme-icon"
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <path
        fillRule="evenodd"
        d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-5 w-5 animate-theme-icon"
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
    </svg>
  );
}

function App() {
  const [todos, setTodos] = useState<Todo[]>(() => {
    const saved = localStorage.getItem("kurdish-todos");
    return saved ? JSON.parse(saved) : [];
  });
  const [inputValue, setInputValue] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<Category>("personal");
  const [filter, setFilter] = useState<Filter>("all");
  const [categoryFilter, setCategoryFilter] = useState<Category>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem("kurdish-todo-theme");
    return (saved as Theme) || "dark";
  });
  const inputRef = useRef<HTMLInputElement>(null);
  const editRef = useRef<HTMLInputElement>(null);

  const categoryColors = getCategoryColors(theme);
  const isDark = theme === "dark";

  useEffect(() => {
    localStorage.setItem("kurdish-todos", JSON.stringify(todos));
  }, [todos]);

  useEffect(() => {
    if (editingId && editRef.current) {
      editRef.current.focus();
    }
  }, [editingId]);

  // Apply theme to body
  useEffect(() => {
    localStorage.setItem("kurdish-todo-theme", theme);
    if (theme === "light") {
      document.body.classList.add("light-mode");
    } else {
      document.body.classList.remove("light-mode");
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const addTodo = () => {
    const text = inputValue.trim();
    if (!text) return;

    const newTodo: Todo = {
      id: generateId(),
      text,
      completed: false,
      createdAt: Date.now(),
      category: selectedCategory,
    };

    setTodos((prev) => [newTodo, ...prev]);
    setInputValue("");
    inputRef.current?.focus();
  };

  const toggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const deleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  };

  const startEditing = (todo: Todo) => {
    setEditingId(todo.id);
    setEditValue(todo.text);
  };

  const saveEdit = () => {
    if (!editingId) return;
    const text = editValue.trim();
    if (text) {
      setTodos((prev) =>
        prev.map((todo) =>
          todo.id === editingId ? { ...todo, text } : todo
        )
      );
    }
    setEditingId(null);
    setEditValue("");
  };

  const clearCompleted = () => {
    setTodos((prev) => prev.filter((todo) => !todo.completed));
  };

  const filteredTodos = todos.filter((todo) => {
    const matchesFilter =
      filter === "all" ||
      (filter === "active" && !todo.completed) ||
      (filter === "completed" && todo.completed);
    const matchesCategory =
      categoryFilter === "all" || todo.category === categoryFilter;
    return matchesFilter && matchesCategory;
  });

  const totalCount = todos.length;
  const completedCount = todos.filter((t) => t.completed).length;
  const activeCount = totalCount - completedCount;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    return `${hours}:${minutes}`;
  };

  // Dynamic theme classes
  const tc = {
    // Text colors
    heading: isDark ? "text-white" : "text-slate-800",
    subtext: isDark ? "text-slate-400" : "text-slate-500",
    mutedText: isDark ? "text-slate-500" : "text-slate-400",
    dimText: isDark ? "text-slate-600" : "text-slate-400",
    bodyText: isDark ? "text-slate-200" : "text-slate-700",
    completedText: isDark ? "text-slate-500" : "text-slate-400",
    footerText: isDark ? "text-slate-600" : "text-slate-400",
    // Stats
    statWhite: isDark ? "text-white" : "text-slate-800",
    statBlue: isDark ? "text-blue-400" : "text-blue-600",
    statGreen: isDark ? "text-emerald-400" : "text-emerald-600",
    progressLabel: isDark ? "text-slate-300" : "text-slate-600",
    progressTrack: isDark ? "bg-slate-700" : "bg-slate-200",
    // Inputs
    inputBg: isDark
      ? "bg-slate-800/80 text-white placeholder-slate-500 border-slate-600/30 focus:border-blue-500/50 focus:ring-blue-500/20"
      : "bg-white text-slate-800 placeholder-slate-400 border-slate-300 focus:border-blue-500 focus:ring-blue-500/20",
    editInputBg: isDark
      ? "bg-slate-700/50 text-white border-blue-500/30"
      : "bg-white text-slate-800 border-blue-400/50",
    // Borders
    borderColor: isDark ? "border-slate-700/50" : "border-slate-200",
    // Buttons
    catInactive: isDark
      ? "bg-slate-700/50 text-slate-400 hover:bg-slate-600/50 hover:text-slate-300"
      : "bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700",
    filterBg: isDark ? "bg-slate-800/50" : "bg-slate-100",
    filterActive: isDark
      ? "bg-blue-500/20 text-blue-400"
      : "bg-blue-100 text-blue-600",
    filterInactive: isDark
      ? "text-slate-400 hover:text-slate-300"
      : "text-slate-500 hover:text-slate-700",
    catFilterActive: isDark ? "bg-slate-700 text-white" : "bg-white text-slate-800 shadow-sm",
    catFilterInactive: isDark
      ? "text-slate-500 hover:text-slate-300"
      : "text-slate-400 hover:text-slate-700",
    // Todo item
    checkbox: isDark
      ? "border-slate-500 hover:border-blue-400"
      : "border-slate-300 hover:border-blue-500",
    actionBtn: isDark ? "text-slate-400" : "text-slate-400",
    actionEditHover: "hover:text-blue-400 hover:bg-blue-500/10",
    actionDeleteHover: "hover:text-red-400 hover:bg-red-500/10",
    timeColor: isDark ? "text-slate-600" : "text-slate-400",
    clearBtn: isDark
      ? "text-red-400/70 hover:text-red-400"
      : "text-red-400 hover:text-red-500",
    divider: isDark ? "bg-slate-700" : "bg-slate-300",
    // Theme toggle
    toggleBg: isDark
      ? "bg-slate-800/80 border-slate-600/40 hover:border-blue-500/50 text-yellow-400"
      : "bg-white border-slate-300 hover:border-blue-400 text-indigo-600 shadow-md",
  };

  return (
    <div
      className={`${isDark ? "" : "light"} min-h-screen py-8 px-4 flex items-start justify-center transition-colors duration-500`}
      dir="rtl"
    >
      <div className="w-full max-w-2xl animate-fade-in">
        {/* Header */}
        <div className="text-center mb-8 relative">
          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className={`theme-toggle-btn absolute top-0 left-0 w-11 h-11 rounded-2xl border flex items-center justify-center transition-all duration-300 ${tc.toggleBg}`}
            title={isDark ? "دۆخی ڕووناکی" : "دۆخی تاریکی"}
          >
            {isDark ? <SunIcon /> : <MoonIcon />}
          </button>

          <div className="inline-flex items-center gap-3 mb-3">
            <span className="text-4xl">✅</span>
            <h1
              className={`text-4xl font-bold tracking-tight transition-colors duration-300 ${tc.heading}`}
            >
              لیستی ئەرکەکان
            </h1>
          </div>
          <p
            className={`text-lg transition-colors duration-300 ${tc.subtext}`}
          >
            ئەرکەکانت بەڕێکوپێکی ئەنجام بدە
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="glass-card rounded-2xl p-4 text-center">
            <div
              className={`text-3xl font-bold transition-colors duration-300 ${tc.statWhite}`}
            >
              {totalCount}
            </div>
            <div
              className={`text-sm mt-1 transition-colors duration-300 ${tc.subtext}`}
            >
              کۆی گشتی
            </div>
          </div>
          <div className="glass-card rounded-2xl p-4 text-center">
            <div
              className={`text-3xl font-bold transition-colors duration-300 ${tc.statBlue}`}
            >
              {activeCount}
            </div>
            <div
              className={`text-sm mt-1 transition-colors duration-300 ${tc.subtext}`}
            >
              چالاک
            </div>
          </div>
          <div className="glass-card rounded-2xl p-4 text-center">
            <div
              className={`text-3xl font-bold transition-colors duration-300 ${tc.statGreen}`}
            >
              {completedCount}
            </div>
            <div
              className={`text-sm mt-1 transition-colors duration-300 ${tc.subtext}`}
            >
              تەواوبوو
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        {totalCount > 0 && (
          <div className="glass-card rounded-2xl p-4 mb-6 animate-fade-in">
            <div className="flex justify-between items-center mb-2">
              <span
                className={`text-sm transition-colors duration-300 ${tc.progressLabel}`}
              >
                پێشکەوتن
              </span>
              <span
                className={`text-sm font-bold transition-colors duration-300 ${tc.progressLabel}`}
              >
                {Math.round(progress)}%
              </span>
            </div>
            <div
              className={`w-full h-2.5 rounded-full overflow-hidden transition-colors duration-300 ${tc.progressTrack}`}
            >
              <div
                className="h-full bg-gradient-to-l from-blue-500 to-emerald-400 rounded-full transition-all duration-700 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Main Card */}
        <div className="glass-card rounded-3xl overflow-hidden shadow-2xl shadow-black/20">
          {/* Input Section */}
          <div className={`p-5 border-b ${tc.borderColor}`}>
            {/* Category Selector */}
            <div className="flex gap-2 mb-4 flex-wrap">
              {(Object.keys(categoryLabels) as Category[])
                .filter((c) => c !== "all")
                .map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 flex items-center gap-1.5 ${
                      selectedCategory === cat
                        ? `${categoryColors[cat]} text-white shadow-lg`
                        : tc.catInactive
                    }`}
                  >
                    <span>{categoryEmojis[cat]}</span>
                    <span>{categoryLabels[cat]}</span>
                  </button>
                ))}
            </div>

            {/* Input */}
            <div className="flex gap-3">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addTodo()}
                placeholder="ئەرکێکی نوێ زیاد بکە..."
                className={`flex-1 px-5 py-3.5 rounded-2xl border focus:ring-2 transition-all duration-200 text-base ${tc.inputBg}`}
                dir="rtl"
              />
              <button
                onClick={addTodo}
                disabled={!inputValue.trim()}
                className="bg-gradient-to-l from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white px-6 py-3.5 rounded-2xl font-semibold transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 shadow-lg shadow-blue-500/20 flex items-center gap-2"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>زیادکردن</span>
              </button>
            </div>
          </div>

          {/* Filters */}
          <div
            className={`px-5 py-3 border-b ${tc.borderColor} flex flex-wrap items-center gap-3`}
          >
            <div
              className={`flex items-center gap-1 rounded-xl p-1 ${tc.filterBg}`}
            >
              {(Object.keys(filterLabels) as Filter[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                    filter === f ? tc.filterActive : tc.filterInactive
                  }`}
                >
                  {filterLabels[f]}
                </button>
              ))}
            </div>

            <div
              className={`h-5 w-px hidden sm:block transition-colors duration-300 ${tc.divider}`}
            />

            <div
              className={`flex items-center gap-1 rounded-xl p-1 ${tc.filterBg}`}
            >
              {(Object.keys(categoryLabels) as Category[]).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2.5 py-1.5 rounded-lg text-sm transition-all duration-200 ${
                    categoryFilter === cat
                      ? tc.catFilterActive
                      : tc.catFilterInactive
                  }`}
                  title={categoryLabels[cat]}
                >
                  {categoryEmojis[cat]}
                </button>
              ))}
            </div>

            {completedCount > 0 && (
              <button
                onClick={clearCompleted}
                className={`mr-auto text-sm transition-colors duration-200 flex items-center gap-1 ${tc.clearBtn}`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
                سڕینەوەی تەواوبووەکان
              </button>
            )}
          </div>

          {/* Todo List */}
          <div className="custom-scrollbar max-h-[28rem] overflow-y-auto">
            {filteredTodos.length === 0 ? (
              <div className="py-16 text-center animate-fade-in">
                <div className="text-5xl mb-4">
                  {filter === "completed"
                    ? "🎯"
                    : filter === "active"
                    ? "🎉"
                    : "📝"}
                </div>
                <p
                  className={`text-lg transition-colors duration-300 ${tc.subtext}`}
                >
                  {filter === "completed"
                    ? "هیچ ئەرکێکی تەواوبوو نییە"
                    : filter === "active"
                    ? "هیچ ئەرکێکی چالاک نییە"
                    : "هیچ ئەرکێک نییە، یەکێک زیاد بکە!"}
                </p>
              </div>
            ) : (
              <div className="p-2">
                {filteredTodos.map((todo, index) => (
                  <div
                    key={todo.id}
                    className="todo-item group rounded-2xl px-4 py-3.5 mb-1.5 flex items-center gap-3 animate-slide-in"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    {/* Checkbox */}
                    <button
                      onClick={() => toggleTodo(todo.id)}
                      className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                        todo.completed
                          ? "bg-emerald-500 border-emerald-500"
                          : tc.checkbox
                      }`}
                    >
                      {todo.completed && (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-3.5 w-3.5 text-white animate-checkmark"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      )}
                    </button>

                    {/* Category Badge */}
                    <span
                      className={`flex-shrink-0 w-2 h-2 rounded-full ${categoryColors[todo.category]}`}
                      title={categoryLabels[todo.category]}
                    />

                    {/* Text */}
                    {editingId === todo.id ? (
                      <input
                        ref={editRef}
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") saveEdit();
                          if (e.key === "Escape") {
                            setEditingId(null);
                            setEditValue("");
                          }
                        }}
                        onBlur={saveEdit}
                        className={`flex-1 px-3 py-1.5 rounded-xl border text-base ${tc.editInputBg}`}
                        dir="rtl"
                      />
                    ) : (
                      <span
                        onDoubleClick={() => startEditing(todo)}
                        className={`flex-1 text-base leading-relaxed cursor-pointer transition-all duration-300 ${
                          todo.completed
                            ? `${tc.completedText} line-through`
                            : tc.bodyText
                        }`}
                      >
                        {todo.text}
                      </span>
                    )}

                    {/* Time */}
                    <span
                      className={`text-xs flex-shrink-0 transition-colors duration-300 ${tc.timeColor}`}
                    >
                      {formatTime(todo.createdAt)}
                    </span>

                    {/* Actions */}
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <button
                        onClick={() => startEditing(todo)}
                        className={`p-1.5 rounded-lg transition-all duration-200 ${tc.actionBtn} ${tc.actionEditHover}`}
                        title="دەستکاری"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-4 w-4"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => deleteTodo(todo.id)}
                        className={`p-1.5 rounded-lg transition-all duration-200 ${tc.actionBtn} ${tc.actionDeleteHover}`}
                        title="سڕینەوە"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-4 w-4"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          {totalCount > 0 && (
            <div
              className={`px-5 py-3 border-t ${tc.borderColor} flex items-center justify-between`}
            >
              <span
                className={`text-sm transition-colors duration-300 ${tc.mutedText}`}
              >
                {filteredTodos.length} ئەرک نیشاندراوە
              </span>
              <span
                className={`text-xs transition-colors duration-300 ${tc.dimText}`}
              >
                دووکلیک بۆ دەستکاری
              </span>
            </div>
          )}
        </div>

        {/* Footer text */}
        <div
          className={`text-center mt-6 text-sm transition-colors duration-300 ${tc.footerText}`}
        >
          <p>لیستی ئەرکەکان © ٢٠٢٦ — دروستکراوە بە ❤️</p>
        </div>
      </div>
    </div>
  );
}

export default App;
