import { defineConfig } from "tinacms";
import { customPages, navigation } from "./custom-pages";
import { communityCoordinators } from "./community-coordinators";
import { corePages } from "./core-pages";

export default defineConfig({
  branch:
    process.env.TINA_BRANCH ||
    process.env.GITHUB_HEAD_REF ||
    process.env.VERCEL_GIT_COMMIT_REF ||
    "main",
  clientId: process.env.PUBLIC_TINA_CLIENT_ID,
  token: process.env.TINA_TOKEN,
  build: { outputFolder: "admin", publicFolder: "public" },
  media: { tina: { mediaRoot: "uploads", publicFolder: "public" } },
  schema: { collections: [corePages, customPages, navigation, communityCoordinators] },
});
