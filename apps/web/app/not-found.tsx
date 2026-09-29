import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <section className="container flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary text-primary">
        <Search size={24} />
      </span>
      <h1 className="mt-6 font-display text-3xl font-extrabold sm:text-4xl">
        We could not find that page
      </h1>
      <p className="mt-4 max-w-lg text-muted-foreground">
        The role may have been filled or the link may be outdated. Here is where most visitors go
        next.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/jobs" className="btn-cta">
          Browse live jobs
          <ArrowRight size={17} />
        </Link>
        <Link href="/employers" className="btn-outline">
          Hire talent
        </Link>
        <Link href="/candidates" className="btn-outline">
          Submit resume
        </Link>
      </div>
    </section>
  );
}
