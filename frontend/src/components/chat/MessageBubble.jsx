export default function MessageBubble({ text, mine }) {
  return (
    <div className={`max-w-[80%] ${mine ? "self-end" : "self-start"}`}>
      <div
        className={`p-3 rounded-xl text-sm ${
          mine ? "bg-[#3498DB] text-white" : "bg-slate-200 dark:bg-slate-700 dark:text-slate-100"
        }`}
      >
        {text}
      </div>
    </div>
  );
}