function LoadingScreen({ label }) {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f5f7f5] px-4">
      <div className="text-center">
        <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-700" />
        <p className="text-sm text-slate-600">{label}</p>
      </div>
    </main>
  );
}

export default LoadingScreen;
