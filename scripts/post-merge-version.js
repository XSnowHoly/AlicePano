import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const packageJsonPath = path.join(projectRoot, "package.json");
const changelogPath = path.join(projectRoot, "CHANGELOG.md");

function runGit(args, allowFailure = false) {
  try { return execFileSync("git", args, { cwd: projectRoot, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim(); }
  catch (error) { if (allowFailure) return ""; throw error; }
}

export function classifyCommit(subject) {
  const normalized = subject.toLowerCase();
  if (/^feat(?:\(.+\))?!?:/.test(normalized) || normalized.includes("新增")) return "新增";
  if (/^(?:fix|bugfix|hotfix)(?:\(.+\))?!?:/.test(normalized) || normalized.includes("修复")) return "修复";
  if (/^(?:perf|refactor|optimize|style)(?:\(.+\))?!?:/.test(normalized) || normalized.includes("优化")) return "优化";
  if (/^(?:docs?|readme)(?:\(.+\))?!?:/.test(normalized) || normalized.includes("文档")) return "文档";
  return "其他";
}

function hasBreakingMarker(text) { return /BREAKING CHANGE|BREAKING CHANGES|重大变更|不兼容变更/i.test(text || ""); }

export function detectReleaseType(branchName, headMessage = "", commits = []) {
  const normalized = String(branchName || "").toLowerCase().replace(/^origin\//, "");
  const allCommits = commits.join("\n");
  if (normalized.startsWith("breaking/") || normalized.startsWith("major/") || hasBreakingMarker(headMessage) || hasBreakingMarker(allCommits) || commits.some((item) => /(^|\s)[a-z]+(?:\(.+\))?!:/i.test(item))) return "major";
  if (normalized.startsWith("feature/") || normalized.startsWith("feat/")) return "minor";
  if (normalized.startsWith("fix/") || normalized.startsWith("bugfix/") || normalized.startsWith("hotfix/")) return "patch";
  return "";
}

function getCommitSubjects(range) { return runGit(["log", "--reverse", "--pretty=format:%s", range], true).split(/\r?\n/).map((item) => item.trim()).filter(Boolean); }
function releaseLabel(type) { return type === "major" ? "major" : type === "minor" ? "minor" : "patch"; }
function updateChangelog(oldVersion, newVersion, releaseType, branchName, commits) {
  const title = "# 更新日志";
  const current = fs.existsSync(changelogPath) ? fs.readFileSync(changelogPath, "utf8") : `${title}\n\n`;
  const rest = current.startsWith(title) ? current.slice(title.length).replace(/^\s*/, "") : current;
  const groups = { 新增: [], 修复: [], 优化: [], 文档: [], 其他: [] };
  commits.forEach((subject) => groups[classifyCommit(subject)].push(subject));
  const lines = [`## v${newVersion} - ${new Date().toISOString().slice(0, 10)}`, "", `- 版本升级：${oldVersion} -> ${newVersion} (${releaseLabel(releaseType)})`, `- 合并分支：${branchName || "未知分支"}`];
  for (const section of Object.keys(groups)) if (groups[section].length) lines.push("", `### ${section}`, ...groups[section].map((item) => `- ${item}`));
  fs.writeFileSync(changelogPath, `${title}\n\n${lines.join("\n")}\n\n${rest}`, "utf8");
}

function main() {
  const origHead = runGit(["rev-parse", "--verify", "ORIG_HEAD"], true), head = runGit(["rev-parse", "HEAD"], true);
  if (!origHead || !head || origHead === head) return console.log("未检测到需要处理的合并结果，跳过版本更新。");
  const currentBranch = runGit(["branch", "--show-current"], true).toLowerCase();
  if (!["main", "master", "release"].includes(currentBranch)) return console.log(`当前分支 "${currentBranch || "未知分支"}" 不属于自动升级分支，跳过版本更新。`);
  const headMessage = runGit(["show", "-s", "--format=%B", "HEAD"], true);
  const reflog = runGit(["reflog", "-1", "--format=%gs", "HEAD"], true);
  const branchName = reflog.match(/^merge\s+(.+?)(?::|$)/i)?.[1]?.trim() || headMessage.match(/Merge (?:branch|remote-tracking branch) ['"]([^'"]+)['"]/i)?.[1] || "";
  const commits = getCommitSubjects(`${origHead}..${head}`), releaseType = detectReleaseType(branchName, headMessage, commits);
  if (!releaseType) return console.log(`本次合并分支 "${branchName || "未知分支"}" 不在自动升级规则内，跳过。`);
  const oldVersion = JSON.parse(fs.readFileSync(packageJsonPath, "utf8")).version;
  if (process.platform === "win32") {
    execFileSync("cmd.exe", ["/d", "/s", "/c", `npm.cmd version ${releaseType} --no-git-tag-version`], { cwd: projectRoot, stdio: "inherit" });
  } else {
    execFileSync("npm", ["version", releaseType, "--no-git-tag-version"], { cwd: projectRoot, stdio: "inherit" });
  }
  const newVersion = JSON.parse(fs.readFileSync(packageJsonPath, "utf8")).version;
  updateChangelog(oldVersion, newVersion, releaseType, branchName, commits);
  console.log(`已自动升级版本：${oldVersion} -> ${newVersion}`);
  console.log("已更新 CHANGELOG.md");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
