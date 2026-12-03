// 站点级配置（公开值）统一从 site.config.json 读取，
// 前端、构建脚本与 GitHub Actions 共用同一份来源。
import config from "@/site.config.json";

export const SITE_URL = config.siteUrl;
export const REPO_OWNER = config.repo.owner;
export const REPO_NAME = config.repo.name;
export const REPO_FULL = `${REPO_OWNER}/${REPO_NAME}`;
export const REPO_ID = config.repo.id;

export const ANNOUNCE_CATEGORY_NAME = config.discussions.announceCategoryName;
export const ANNOUNCE_CATEGORY_ID = config.discussions.announceCategoryId;
export const COMMUNITY_CATEGORY_NAME = config.discussions.communityCategoryName;
export const COMMUNITY_CATEGORY_ID: string = config.discussions.communityCategoryId;

// 社区动态分类（讨论帖），由岛主在仓库 Discussions 里创建后填入
export const communityReady = () => COMMUNITY_CATEGORY_ID !== "PENDING";

// 在线人数 / 献星 Worker（Cloudflare Workers + D1）
export const ONLINE_WORKER_URL =
  process.env.NEXT_PUBLIC_ONLINE_WORKER_URL || config.onlineWorkerUrl;
