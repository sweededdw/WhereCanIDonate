import Link from "next/link";
import { SearchForm } from "@/components/SearchForm";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-4xl px-5 pt-20">
      <h1 className="page-title">We couldn&rsquo;t find that page</h1>
      <p className="mt-4 max-w-xl text-lg text-ink-2">
        The listing may have moved, or we merged it with the organization&rsquo;s other locations. Search for what
        you&rsquo;re giving and you&rsquo;ll find it.
      </p>
      <div className="mt-10">
        <SearchForm size="sm" />
      </div>
      <p className="mt-10 text-ink-2">
        Or go to the <Link href="/" className="text-harbor underline decoration-line-strong">home page</Link>,
        browse <Link href="/categories" className="text-harbor underline decoration-line-strong">all categories</Link>, or see{" "}
        <Link href="/drives" className="text-harbor underline decoration-line-strong">seasonal drives</Link>.
      </p>
    </div>
  );
}
