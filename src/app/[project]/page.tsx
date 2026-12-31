import { notFound, redirect } from "next/navigation";
import { findRepo, getRepos } from "@/lib/github";

const REPO_NAME = /^[\w.-]+$/;
const MAIN_ACCOUNT = "https://github.com/realTristan";

/** simpsonresearch.ca/hermes opens the Hermes repo on GitHub. */
export default async function ProjectRedirect({
  params,
}: PageProps<"/[project]">) {
  const { project } = await params;

  if (!REPO_NAME.test(project)) {
    notFound();
  }

  const repos = await getRepos().catch(() => null);

  // Without the list, the main account is the best guess
  if (!repos) {
    redirect(`${MAIN_ACCOUNT}/${project}`);
  }

  const repo = findRepo(repos, project);

  if (!repo) {
    notFound();
  }

  redirect(repo.html_url);
}
