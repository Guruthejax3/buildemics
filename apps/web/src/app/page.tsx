import { ApiStatus } from "@/components/api-status";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-6 py-8 sm:px-10 sm:py-12">
      <header className="flex items-center gap-3">
        <span aria-hidden="true" className="grid size-10 place-items-center rounded-xl bg-spark text-lg font-semibold text-white">
          b
        </span>
        <span className="text-lg font-semibold tracking-tight text-ink">buildemics</span>
      </header>

      <section className="my-auto grid gap-8 py-16 md:grid-cols-[1fr_0.8fr] md:items-end">
        <div className="max-w-2xl">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.16em] text-spark">Engineering foundation</p>
          <h1 className="text-4xl font-semibold leading-tight tracking-[-0.04em] text-ink sm:text-5xl">
            Student directory, built on a solid foundation.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-ink/70">
            The web app and API are connected. Product screens will follow after the visual references are reviewed.
          </p>
        </div>

        <ApiStatus />
      </section>

      <footer className="border-t border-ink/10 pt-4 text-sm text-ink/55">
        Buildemics · Foundation stage
      </footer>
    </main>
  );
}
