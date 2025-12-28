export function Logo({ size = 40 }: { size?: number }) {
  return (
    <div
      className="relative flex items-center justify-center group/logo"
      style={{ width: size, height: size }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-red-600 via-yellow-500 to-blue-600 rounded-xl shadow-lg transition-luxury group-hover/logo:shadow-2xl group-hover/logo:scale-105">
        <div className="absolute inset-[2px] bg-white rounded-[10px] flex items-center justify-center">
          <div className="relative">
            <div className="grid grid-cols-2 gap-[2px]">
              <div className="w-[10px] h-[10px] bg-red-600 rounded-sm transform group-hover/logo:rotate-12 transition-luxury"></div>
              <div className="w-[10px] h-[10px] bg-blue-600 rounded-sm transform group-hover/logo:-rotate-12 transition-luxury"></div>
              <div className="w-[10px] h-[10px] bg-yellow-500 rounded-sm transform group-hover/logo:-rotate-12 transition-luxury"></div>
              <div className="w-[10px] h-[10px] bg-red-600 rounded-sm transform group-hover/logo:rotate-12 transition-luxury"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
