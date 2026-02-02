export function BofordLogo() {
  return (
    <div className="flex items-center gap-3">
      <div className="relative">
        <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center">
          <div className="w-8 h-8 bg-black rounded-md flex items-center justify-center">
            <span className="text-white font-bold text-xl">B</span>
          </div>
        </div>
        <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full"></div>
      </div>
      <div>
        <h1 className="text-3xl font-bold tracking-tighter">BOFORD</h1>
        <p className="text-gray-400 text-sm tracking-widest">CASINO</p>
      </div>
    </div>
  );
}