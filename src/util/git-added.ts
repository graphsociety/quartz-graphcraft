import { execFileSync } from "node:child_process";
import path from "node:path";

// When each link entered the note: the author date of the first commit that added a line
// holding its URL. Read from one `git log -p` of the note, once per HEAD.

const URL_IN_LINE = /https?:\/\/[^\s<>\]]+/gi;
/** As the note's parser reads it: no trailing punctuation, no `)` it never opened. */
const trim = (u: string) => {
  let url = u.replace(/[.,;:!?'"]+$/, "");
  while (url.endsWith(")") && (url.match(/\(/g) ?? []).length < (url.match(/\)/g) ?? []).length)
    url = url.slice(0, -1);
  return url;
};

const memo = new Map<string, Map<string, string>>();

/** URL → ISO time it was first committed, from a `git log --reverse -p` of one file. */
export function parseAdded(log: string): Map<string, string> {
  const out = new Map<string, string>();
  let when: string | undefined;
  for (const line of log.split("\n")) {
    const head = line.match(/^GS-ADDED\t(\S+)$/);
    if (head) {
      when = head[1];
      continue;
    }
    if (!when || !line.startsWith("+") || line.startsWith("+++")) continue;
    for (const m of line.matchAll(URL_IN_LINE)) {
      const url = trim(m[0]);
      if (!out.has(url)) out.set(url, when);
    }
  }
  return out;
}

/** When each URL in `file` was first committed; empty outside a repository. */
export function addedTimes(file: string): Map<string, string> {
  const cwd = path.dirname(file);
  try {
    const head = execFileSync("git", ["rev-parse", "HEAD"], { cwd, encoding: "utf8" }).trim();
    const key = `${head}:${file}`;
    const hit = memo.get(key);
    if (hit) return hit;
    const log = execFileSync(
      "git",
      [
        "log",
        "--reverse",
        "--follow",
        "--no-color",
        "--unified=0",
        "--format=GS-ADDED%x09%aI",
        "-p",
        "--",
        path.basename(file),
      ],
      { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
    );
    const added = parseAdded(log);
    memo.set(key, added);
    return added;
  } catch {
    return new Map();
  }
}
