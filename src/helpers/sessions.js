const fs = require("fs");
const matter = require("gray-matter");
const markdown = require("markdown-it")();

function seconds(stamp) {
  const [h, m, s] = stamp.split(":").map(Number);
  return h * 3600 + m * 60 + s;
}

function readRecording(path) {
  const { data, content } = matter(fs.readFileSync(path, "utf8"));
  const date = new Date(data.recorded);
  const chapters = [];
  const intro = [];
  let previous = -1;
  for (const line of content.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const heading = line.match(/^##\s+(\d+:[0-5]\d:[0-5]\d)\s+[·–-]\s+(.+)$/);
    const segment = line.match(/^\*\*(\d+:[0-5]\d:[0-5]\d(?:\.\d+)?)\*\*\s+(.+)$/);
    if (heading) {
      const [, stamp, title] = heading;
      chapters.push({ start: seconds(stamp), stamp, title, rows: [] });
    } else if (segment && chapters.length) {
      const [, stamp, text] = segment;
      const time = seconds(stamp);
      if (time < previous) throw new Error(path + " has an out-of-order timestamp at " + stamp);
      previous = time;
      chapters[chapters.length - 1].rows.push({ time, stamp: stamp.split(".")[0], text });
    } else if (!chapters.length && !segment && !line.startsWith("## ")) {
      intro.push(line);
    } else {
      throw new Error(path + " needs a chapter or timestamp at " + line.slice(0, 60));
    }
  }
  if (!chapters.length) throw new Error("Missing chapters in " + path);
  return {
    ...data, chapters, intro: markdown.render(intro.join("\n\n")),
    dateISO: date.toISOString().slice(0, 10),
    date: date.toLocaleDateString("en-GB", { timeZone: "UTC", dateStyle: "long" })
  };
}

module.exports = config => {
  config.addPassthroughCopy("src/site/media");
  config.addFilter("stripVaultQuery", html => html.replace(/<pre><code class="language-query">[\s\S]*?<\/code><\/pre>/g, ""));
  config.addFilter("readRecording", readRecording);
  config.addFilter("sessionIntro", path => readRecording(path).intro);
  config.addCollection("archiveCampaigns", api => {
    const groups = new Map();
    for (const page of api.getAll()) {
      if (!page.data.sessionNumber || !page.data["dg-publish"]) continue;
      const entry = readRecording(page.inputPath);
      const key = entry.campaignLabel;
      if (!groups.has(key)) groups.set(key, { label: key, name: entry.campaignName, sessions: [] });
      groups.get(key).sessions.push({ ...entry, url: page.url });
    }
    return [...groups.values()].map(group => {
      group.sessions.sort((a, b) => a.sessionNumber - b.sessionNumber);
      return group;
    });
  });
};
