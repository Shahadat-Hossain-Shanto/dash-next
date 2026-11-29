export default function Footer() {
  return (
    <footer id="help" className="flex flex-col gap-2 py-7 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
      <span>© 2025 Mosaic Workspace</span>
      <div className="flex items-center gap-4">
        <a href="#help" className="hover:text-slate-600">
          Help center
        </a>
        <a href="/roles#permissions" className="hover:text-slate-600">
          Privacy
        </a>
        <a href="/roles#permissions" className="hover:text-slate-600">
          Terms
        </a>
      </div>
    </footer>
  );
}
