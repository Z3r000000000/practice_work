import { promises as fs } from "fs";
import path from "path";
import type { FeedbackRequest, Profile, Work } from "./types";

const DATA_PATH = path.join(process.cwd(), "src", "data");

async function readJson<T>(fileName: string): Promise<T> {
  const filePath = path.join(DATA_PATH, fileName);
  const fileContent = await fs.readFile(filePath, "utf-8");
  return JSON.parse(fileContent) as T;
}

async function writeJson<T>(fileName: string, data: T): Promise<void> {
  const filePath = path.join(DATA_PATH, fileName);
  await fs.mkdir(DATA_PATH, { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
}

export const Storage = {
  getWorks: () => readJson<Work[]>("works.json"),
  setWorks: (works: Work[]) => writeJson("works.json", works),
  getProfile: () => readJson<Profile>("profile.json"),
  setProfile: (profile: Profile) => writeJson("profile.json", profile),
  getFeedbackRequests: async () => {
    const raw = await readJson<FeedbackRequest[]>("feedback.json");
    return raw.map((r) => ({ ...r, completed: r.completed === true }));
  },
  async appendFeedbackRequest(entry: FeedbackRequest): Promise<void> {
    const raw = await readJson<FeedbackRequest[]>("feedback.json");
    const list = raw.map((r) => ({ ...r, completed: r.completed === true }));
    const normalized = { ...entry, completed: entry.completed === true };
    list.unshift(normalized);
    await writeJson("feedback.json", list);
  },
  async setFeedbackRequests(list: FeedbackRequest[]): Promise<void> {
    await writeJson(
      "feedback.json",
      list.map((r) => ({ ...r, completed: r.completed === true })),
    );
  },
};
