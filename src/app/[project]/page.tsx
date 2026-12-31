import { notFound, redirect } from "next/navigation";
import { getRepos } from "@/lib/github";

/** simpsonresearch.ca/hermes opens the Hermes repo on GitHub. */
export default async function ProjectRedirect({
  params,
}: PageProps<"/[project]">) {
  const { project } = await params;
  if (!/^[\w.-]+$/.test(project)) notFound();

  const repos = await getRepos().catch(() => null);
  // Without the list, the main account is the best guess
  if (!repos) redirect(`https://github.com/realTristan/${project}`);

  const repo = repos.find(
    ({ name }) => name.toLowerCase() === project.toLowerCase(),
  );
  if (!repo) notFound();
  redirect(repo.html_url);
}
