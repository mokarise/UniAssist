export default function Loading() {
  return (
    <div className="flex h-full items-center justify-center min-h-[60vh]">
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Loading UniAssist...</p>
      </div>
    </div>
  )
}
