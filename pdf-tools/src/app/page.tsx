import Link from "next/link";

export default function Home() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">PDF Tools</h1>
        <p className="text-sm text-black/70 dark:text-white/70 mt-1">
          Merge, split, rotate, and extract text from PDF files locally in your browser.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <ToolCard title="Merge" href="/merge" description="Combine multiple PDFs into one." />
        <ToolCard title="Split" href="/split" description="Extract pages or ranges from a PDF." />
        <ToolCard title="Rotate" href="/rotate" description="Rotate pages clockwise or counter-clockwise." />
        <ToolCard title="Extract Text" href="/extract-text" description="Extract plain text from a PDF." />
      </div>
    </div>
  );
}

function ToolCard({ title, description, href }: { title: string; description: string; href: string }) {
  return (
    <Link
      href={href}
      className="block rounded-lg border border-black/10 dark:border-white/10 p-4 hover:bg-black/[.03] dark:hover:bg-white/[.03] transition-colors"
    >
      <div className="font-medium">{title}</div>
      <div className="text-sm text-black/70 dark:text-white/70 mt-1">{description}</div>
    </Link>
  );
}
