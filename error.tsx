"use client";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="flex min-h-[70vh] items-center bg-ink pt-24 text-center text-white">
      <div className="container">
        <h1 className="text-3xl font-bold">حدث خطأ غير متوقع</h1>
        <p className="mt-3 text-navy-200">Something went wrong. Please try again.</p>
        <button onClick={reset} className="btn-gold mt-8">إعادة المحاولة / Retry</button>
      </div>
    </section>
  );
}
