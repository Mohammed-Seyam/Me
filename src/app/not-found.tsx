import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-page flex min-h-[70dvh] flex-col justify-center py-32">
      <p className="label-mono text-muted">404 · ROUTE NOT FOUND</p>
      <h1 className="mt-4 font-display text-4xl font-medium tracking-tight sm:text-5xl">
        This path doesn&apos;t resolve.
      </h1>
      <p className="mt-4 max-w-md text-muted">The page you requested does not exist.</p>
      <Link href="/" className="mt-8 w-fit text-sm font-medium text-accent underline underline-offset-4">
        Return to the homepage
      </Link>
    </section>
  );
}
