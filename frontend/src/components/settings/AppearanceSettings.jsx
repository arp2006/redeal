import { useTheme } from "../../ThemeContext";

const themes = [
  {
    id: "light",
    label: "Light",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1.5M12 19.5V21M4.219 4.219l1.061 1.061M17.72 17.72l1.06 1.06M3 12h1.5M19.5 12H21M4.219 19.781l1.061-1.061M17.72 6.28l1.06-1.061M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
      </svg>
    ),
    preview: "bg-white border-slate-200",
    textPreview: "text-slate-800",
    cardPreview: "bg-slate-100",
  },
  {
    id: "dark",
    label: "Dark",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.72 9.72 0 0118 15.75 9.75 9.75 0 018.25 6a9.72 9.72 0 01.248-2.253 9.75 9.75 0 1013.254 11.254z" />
      </svg>
    ),
    preview: "bg-slate-900 border-slate-700",
    textPreview: "text-slate-100",
    cardPreview: "bg-slate-700",
  },
];

function AppearanceSettings() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex-1 flex flex-col gap-8 min-w-0">
      {/* Section header */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Appearance</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Choose how ReDeal looks for you. Your preference is saved locally.
        </p>
      </div>

      {/* Theme cards */}
      <div>
        <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">Theme</p>
        <div className="flex flex-wrap gap-4">
          {themes.map((t) => {
            const active = theme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTheme(t.id)}
                className={`group relative w-40 rounded-xl border-2 p-3 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand
                  ${active
                    ? "border-[#3498db] shadow-md"
                    : "border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
                  }`}
              >
                {/* Mini preview */}
                <div className={`rounded-lg border p-2 mb-3 ${t.preview}`}>
                  <div className={`h-2 w-16 rounded mb-2 ${t.cardPreview}`} />
                  <div className={`h-2 w-10 rounded mb-2 ${t.cardPreview}`} />
                  <div className={`h-2 w-14 rounded ${t.cardPreview}`} />
                </div>

                {/* Label row */}
                <div className="flex items-center gap-2">
                  <span className={`${active ? "text-[#3498db]" : "text-slate-500 dark:text-slate-400"}`}>
                    {t.icon}
                  </span>
                  <span className={`text-sm font-medium ${active ? "text-[#3498db]" : "text-slate-700 dark:text-slate-300"}`}>
                    {t.label}
                  </span>
                </div>

                {/* Active checkmark */}
                {active && (
                  <span className="absolute top-2 right-2 flex items-center justify-center w-5 h-5 rounded-full bg-[#3498db]">
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default AppearanceSettings;