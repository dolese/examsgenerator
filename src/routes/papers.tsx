import { createFileRoute, Link, redirect, useRouter } from "@tanstack/react-router";
import { FileText, Trash2 } from "lucide-react";
import { deletePaper, listPapers } from "@/lib/papers.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/papers")({
  beforeLoad: ({ context }) => {
    // Guarded on the server, before any of the page is sent.
    if (!context.user) {
      throw redirect({ to: "/sign-in", search: { next: "/papers" } });
    }
  },
  loader: () => listPapers(),
  head: () => ({
    meta: [
      { title: "My papers — ExamsTZ" },
      { name: "description", content: "Exam papers saved to your school's library." },
    ],
  }),
  component: PapersPage,
});

function PapersPage() {
  const papers = Route.useLoaderData();
  const router = useRouter();

  async function remove(id: string, title: string) {
    const result = await deletePaper({ data: { id } });
    if (!result.ok) {
      toast.error(result.error ?? "Could not delete that paper.");
      return;
    }
    toast.success(`Deleted “${title}”.`);
    router.invalidate();
  }

  return (
    <div className="page-shell py-12 nav:py-16">
      <h1 className="text-3xl sm:text-4xl nav:text-5xl">My papers</h1>
      <p className="mt-3 max-w-3xl text-muted-foreground">
        Papers saved by anyone at your school. Opening one restores the exact configuration,
        including any AI-written questions.
      </p>

      {papers.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-border p-10 text-center">
          <p className="text-muted-foreground">Nothing saved yet.</p>
          <Link
            to="/generate"
            search={{}}
            className="mt-4 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"
          >
            Build a paper
          </Link>
        </div>
      ) : (
        <ul className="mt-8 grid gap-4 md:grid-cols-2 nav:grid-cols-3">
          {papers.map((p) => (
            <li
              key={p.id}
              className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-soft"
            >
              <div className="flex items-start justify-between gap-3">
                <FileText className="size-5 shrink-0 text-primary" />
                <button
                  type="button"
                  onClick={() => remove(p.id, p.title)}
                  aria-label={`Delete ${p.title}`}
                  className="text-muted-foreground transition-colors hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
              <h2 className="mt-3 font-semibold leading-snug">{p.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {p.paperCode} · {p.className} · {p.totalMarks} marks
              </p>
              <p className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">
                {p.examName}
              </p>
              <p className="mt-3 text-xs text-muted-foreground">
                Saved by {p.authorName} on {new Date(p.createdAt).toLocaleDateString()}
              </p>
              <Link
                to="/generate"
                search={{ saved: p.id }}
                className="mt-4 inline-flex justify-center rounded-full border border-border px-4 py-2 text-sm transition-colors hover:bg-secondary"
              >
                Open
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
