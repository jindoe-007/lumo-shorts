import type { CharacterSpec, CustomCharacterRecord } from "../../shared/characterSpec";
import type { Episode } from "../../engine/project";

export interface ProjectSummary {
  id: string;
  title: string;
  count: number;
  frames: number;
  cast: string[];
  firstSet: string;
}

async function reqJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      ...(init?.body ? { "content-type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Anfrage fehlgeschlagen (${res.status})`);
  }
  return data as T;
}

export const studioApi = {
  async listCharacters(): Promise<CustomCharacterRecord[]> {
    const res = await reqJson<{ characters: CustomCharacterRecord[] }>("/api/characters");
    return res.characters;
  },

  async saveCharacter(spec: Partial<CharacterSpec>): Promise<CustomCharacterRecord> {
    const res = await reqJson<{ character: CustomCharacterRecord }>("/api/characters", {
      method: "POST",
      body: JSON.stringify(spec),
    });
    return res.character;
  },

  async deleteCharacter(id: string): Promise<void> {
    await reqJson<{ ok: boolean }>(`/api/characters/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },

  async listProjects(): Promise<ProjectSummary[]> {
    const res = await reqJson<{ projects: ProjectSummary[] }>("/api/projects");
    return res.projects;
  },

  async getProject(id: string): Promise<Episode> {
    return reqJson<Episode>(`/api/projects/${encodeURIComponent(id)}`);
  },

  async saveProject(episode: Episode): Promise<{ ok: boolean; id: string }> {
    return reqJson<{ ok: boolean; id: string }>("/api/projects", {
      method: "POST",
      body: JSON.stringify(episode),
    });
  },

  async archiveProject(id: string): Promise<void> {
    await reqJson<{ ok: boolean }>(`/api/projects/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },
};
