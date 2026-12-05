export interface GithubProject {
  title: string;
  category: string;
  desc: string;
  tech: string[];
  images: string[];
  liveUrl: string | null;
  repoUrl: string;
  pushedAt?: string;
  stars?: number;
  forks?: number;
  language?: string | null;
}

interface GithubRepository {
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  topics: string[];
  fork: boolean;
  archived: boolean;
  pushed_at: string;
  stargazers_count: number;
  forks_count: number;
}

const PLACEHOLDER_IMAGES = [
  "/placeholders/project-placeholder.svg",
  "/placeholders/project-placeholder-dark.svg",
  "/placeholders/project-placeholder-charcoal.svg",
];

export async function getGithubProjects(limit?: number): Promise<GithubProject[]> {
  try {
    const repositories: GithubRepository[] = [];
    for (let page = 1; ; page += 1) {
      const response = await fetch(
        `https://api.github.com/users/Riskypr/repos?per_page=100&sort=pushed&direction=desc&page=${page}`,
        {
          headers: { Accept: "application/vnd.github+json" },
          next: { revalidate: 300 },
        },
      );

      if (!response.ok) return [];

      const currentPage = (await response.json()) as GithubRepository[];
      repositories.push(...currentPage);
      if (currentPage.length < 100 || (limit !== undefined && repositories.length >= limit)) break;
    }

    const sorted = repositories.sort(
      (a, b) => new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime(),
    );

    const sliced = limit !== undefined ? sorted.slice(0, limit) : sorted;

    return sliced.map((repo, index) => ({
      title: repo.name.replace(/[-_]/g, " "),
      category: [repo.fork ? "Fork" : "Repository", repo.archived ? "Archived" : ""]
        .filter(Boolean)
        .join(" / "),
      desc: repo.description || "Repository GitHub ini belum memiliki deskripsi.",
      tech: [repo.language, ...repo.topics].filter(
        (value): value is string => Boolean(value),
      ),
      images: [PLACEHOLDER_IMAGES[index % PLACEHOLDER_IMAGES.length]],
      liveUrl: repo.homepage?.trim() || null,
      repoUrl: repo.html_url,
      pushedAt: repo.pushed_at,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      language: repo.language,
    }));
  } catch {
    return [];
  }
}
