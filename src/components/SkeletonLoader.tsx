function Shimmer() {
  return (
    <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/60 to-transparent" />
  );
}

function SkeletonBox({ className }: { className: string }) {
  return (
    <div className={`relative overflow-hidden bg-gray-200 rounded ${className}`}>
      <Shimmer />
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-xl overflow-hidden luxury-shadow">
      <div className="relative aspect-square bg-gray-100 overflow-hidden">
        <SkeletonBox className="w-full h-full rounded-none" />
        <div className="absolute top-3 right-3">
          <SkeletonBox className="w-8 h-8 rounded-full" />
        </div>
      </div>
      <div className="p-4 space-y-3">
        <SkeletonBox className="h-5 w-16 rounded-full" />
        <SkeletonBox className="h-5 w-full" />
        <SkeletonBox className="h-4 w-3/4" />
        <div className="flex items-center gap-2 pt-1">
          <SkeletonBox className="w-4 h-4 rounded" />
          <SkeletonBox className="h-3 w-16" />
        </div>
        <div className="flex items-center justify-between pt-2">
          <div className="space-y-1">
            <SkeletonBox className="h-6 w-20" />
          </div>
          <SkeletonBox className="h-10 w-10 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 mb-6">
          <SkeletonBox className="h-4 w-16" />
          <div className="text-gray-300">/</div>
          <SkeletonBox className="h-4 w-24" />
          <div className="text-gray-300">/</div>
          <SkeletonBox className="h-4 w-32" />
        </div>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8">
            <div className="space-y-4">
              <div className="relative aspect-square bg-gray-100 rounded-xl overflow-hidden">
                <SkeletonBox className="w-full h-full rounded-xl" />
              </div>
              <div className="grid grid-cols-4 gap-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="aspect-square bg-gray-100 rounded-xl overflow-hidden">
                    <SkeletonBox className="w-full h-full rounded-xl" />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <div className="space-y-4">
                <SkeletonBox className="h-8 w-32 rounded-full" />
                <SkeletonBox className="h-10 w-full" />
                <SkeletonBox className="h-8 w-3/4" />
              </div>

              <div className="space-y-2">
                <SkeletonBox className="h-4 w-full" />
                <SkeletonBox className="h-4 w-full" />
                <SkeletonBox className="h-4 w-5/6" />
              </div>

              <div className="bg-gray-50 rounded-2xl p-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                    <SkeletonBox className="w-5 h-5 rounded" />
                    <div className="space-y-1">
                      <SkeletonBox className="h-3 w-12" />
                      <SkeletonBox className="h-4 w-16" />
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <SkeletonBox className="w-5 h-5 rounded" />
                    <div className="space-y-1">
                      <SkeletonBox className="h-3 w-16" />
                      <SkeletonBox className="h-4 w-20" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-baseline gap-3">
                <SkeletonBox className="h-12 w-32" />
              </div>

              <div className="flex items-center gap-4">
                <SkeletonBox className="h-12 w-32 rounded-xl" />
                <SkeletonBox className="h-14 flex-1 rounded-xl" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CartItemSkeleton() {
  return (
    <div className="flex gap-4 p-4 border-b border-gray-100">
      <SkeletonBox className="w-24 h-24 rounded-xl flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <SkeletonBox className="h-5 w-3/4" />
        <SkeletonBox className="h-4 w-1/2" />
        <div className="flex items-center justify-between pt-2">
          <SkeletonBox className="h-8 w-24 rounded-lg" />
          <SkeletonBox className="h-6 w-16" />
        </div>
      </div>
    </div>
  );
}

export function CartSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SkeletonBox className="h-10 w-48 mb-8" />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              {[1, 2, 3].map((i) => (
                <CartItemSkeleton key={i} />
              ))}
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 space-y-4">
              <SkeletonBox className="h-6 w-32" />
              <div className="space-y-3 py-4 border-b border-gray-100">
                <div className="flex justify-between">
                  <SkeletonBox className="h-4 w-24" />
                  <SkeletonBox className="h-4 w-16" />
                </div>
                <div className="flex justify-between">
                  <SkeletonBox className="h-4 w-20" />
                  <SkeletonBox className="h-4 w-12" />
                </div>
              </div>
              <div className="flex justify-between pt-2">
                <SkeletonBox className="h-6 w-16" />
                <SkeletonBox className="h-6 w-20" />
              </div>
              <SkeletonBox className="h-12 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CheckoutSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SkeletonBox className="h-10 w-48 mb-8" />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg p-8 space-y-6">
              <SkeletonBox className="h-7 w-48" />
              <div className="space-y-4">
                <div>
                  <SkeletonBox className="h-4 w-24 mb-2" />
                  <SkeletonBox className="h-12 w-full rounded-xl" />
                </div>
                <div>
                  <SkeletonBox className="h-4 w-16 mb-2" />
                  <SkeletonBox className="h-12 w-full rounded-xl" />
                </div>
                <div>
                  <SkeletonBox className="h-4 w-20 mb-2" />
                  <SkeletonBox className="h-12 w-full rounded-xl" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <SkeletonBox className="h-4 w-12 mb-2" />
                    <SkeletonBox className="h-12 w-full rounded-xl" />
                  </div>
                  <div>
                    <SkeletonBox className="h-4 w-24 mb-2" />
                    <SkeletonBox className="h-12 w-full rounded-xl" />
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-gray-100">
                <SkeletonBox className="h-6 w-36 mb-4" />
                <SkeletonBox className="h-20 w-full rounded-xl" />
              </div>

              <SkeletonBox className="h-14 w-full rounded-xl" />
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 space-y-4">
              <SkeletonBox className="h-6 w-32" />
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex justify-between py-2">
                    <SkeletonBox className="h-4 w-32" />
                    <SkeletonBox className="h-4 w-16" />
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-100 pt-4">
                <div className="flex justify-between">
                  <SkeletonBox className="h-6 w-16" />
                  <SkeletonBox className="h-6 w-20" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ReviewsSkeleton() {
  return (
    <div className="space-y-6">
      {[1, 2, 3].map((i) => (
        <div key={i} className="bg-white rounded-2xl p-6 luxury-shadow">
          <div className="flex items-start gap-4">
            <SkeletonBox className="w-12 h-12 rounded-full flex-shrink-0" />
            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-2">
                <SkeletonBox className="h-5 w-24" />
                <SkeletonBox className="h-4 w-20" />
              </div>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <SkeletonBox key={s} className="w-4 h-4 rounded" />
                ))}
              </div>
              <SkeletonBox className="h-5 w-2/3" />
              <div className="space-y-2">
                <SkeletonBox className="h-4 w-full" />
                <SkeletonBox className="h-4 w-full" />
                <SkeletonBox className="h-4 w-4/5" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <div className="bg-white">
      <div className="bg-[#D01012] py-8 md:py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <SkeletonBox className="aspect-video rounded-2xl bg-red-800/30" />
            <SkeletonBox className="h-64 rounded-2xl bg-red-800/30" />
          </div>
        </div>
      </div>

      <div className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <SkeletonBox className="h-10 w-64 mx-auto mb-4" />
            <SkeletonBox className="h-5 w-96 mx-auto" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <SkeletonBox key={i} className="aspect-[4/3] rounded-2xl" />
            ))}
          </div>
        </div>
      </div>

      <div className="py-12 md:py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <SkeletonBox className="h-10 w-48 mx-auto mb-4" />
            <SkeletonBox className="h-5 w-80 mx-auto" />
          </div>
          <ProductGridSkeleton count={6} />
        </div>
      </div>
    </div>
  );
}

export function CollectionSkeleton() {
  return (
    <div className="flex md:grid md:grid-cols-3 gap-4 md:gap-8 overflow-x-auto md:overflow-visible px-4 pb-4 md:pb-0">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex-shrink-0 w-[280px] md:w-auto">
          <SkeletonBox className="aspect-[4/3] rounded-2xl" />
        </div>
      ))}
    </div>
  );
}

export function OrdersSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SkeletonBox className="h-10 w-48 mb-8" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-2xl shadow-sm p-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="space-y-2">
                  <SkeletonBox className="h-5 w-32" />
                  <SkeletonBox className="h-4 w-24" />
                </div>
                <div className="flex items-center gap-4">
                  <SkeletonBox className="h-8 w-24 rounded-full" />
                  <SkeletonBox className="h-6 w-20" />
                  <SkeletonBox className="h-5 w-5 rounded" />
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100 flex gap-4">
                {[1, 2, 3].map((j) => (
                  <SkeletonBox key={j} className="w-16 h-16 rounded-lg flex-shrink-0" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AccountSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SkeletonBox className="h-10 w-48 mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <SkeletonBox className="h-6 w-48 mb-6" />
              <div className="space-y-4">
                <div>
                  <SkeletonBox className="h-4 w-24 mb-2" />
                  <SkeletonBox className="h-12 w-full rounded-xl" />
                </div>
                <div>
                  <SkeletonBox className="h-4 w-16 mb-2" />
                  <SkeletonBox className="h-12 w-full rounded-xl" />
                </div>
                <SkeletonBox className="h-12 w-32 rounded-xl" />
              </div>
            </div>
          </div>
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <SkeletonBox className="h-6 w-36 mb-4" />
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex justify-between py-2">
                    <SkeletonBox className="h-4 w-24" />
                    <SkeletonBox className="h-4 w-16" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
