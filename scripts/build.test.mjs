import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

test("one source updates pages, project lists, filters, search, and cleanup", () => {
  const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), "portfolio-build-"));
  const file = (name) => path.join(sandbox, name);
  const read = (name) => fs.readFileSync(file(name), "utf8");
  const run = (...args) => spawnSync(process.execPath, ["scripts/build.mjs", ...args], { cwd: sandbox, encoding: "utf8" });
  const succeeds = (...args) => {
    const result = run(...args);
    assert.equal(result.status, 0, result.stderr);
  };
  try {
    for (const dir of ["scripts", "content"]) fs.cpSync(dir, file(dir), { recursive: true });
    succeeds();
    succeeds("--check");
    const sitemap = read("sitemap.xml");
    const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
    const initialIndex = JSON.parse(read("assets/case-studies.json"));
    const initialProjects = JSON.parse(read("content/projects.json"));
    // Markdown overviews use the shared layout and derive links from the project.
    const overviewSource = "content/overviews/telecom.md";
    const overview = read(overviewSource);
    fs.writeFileSync(file(overviewSource), overview.replace(/title: .*/, "title: Updated overview") + "\n## Additional context\n\nOverview body marker.\n");
    succeeds();
    assert.match(read("case-studies/telecom/index.html"), /Updated overview/);
    assert.match(read("case-studies/telecom/index.html"), /Overview body marker/);
    for (const entry of initialIndex.filter((item) => item.project === "telecom"))
      assert(read("case-studies/telecom/index.html").includes(path.basename(entry.url)));
    const beforeAmbiguousOverview = read("case-studies/telecom/index.html");
    fs.writeFileSync(file("content/overviews/telecom.html"), "Duplicate overview");
    assert.match(run().stderr, /exactly one HTML or Markdown overview/);
    assert.equal(read("case-studies/telecom/index.html"), beforeAmbiguousOverview);
    fs.unlinkSync(file("content/overviews/telecom.html"));
    fs.writeFileSync(file(overviewSource), overview.replace(/summary: .*/, ""));
    assert.match(run().stderr, /overview requires title and summary/);
    fs.writeFileSync(file(overviewSource), overview);
    succeeds();
    let initialLearningPathPages = 0;
    if (fs.existsSync(file("content/learning-paths/tracks.json"))) {
      const tracks = JSON.parse(read("content/learning-paths/tracks.json"));
      if (fs.existsSync(file("content/learning-paths/index.html"))) initialLearningPathPages += 1;
      for (const track of tracks) {
        const trackDir = file(`content/learning-paths/${track.id}`);
        if (fs.existsSync(trackDir)) {
          const trackFiles = fs.readdirSync(trackDir).filter((f) => f.endsWith(".md"));
          initialLearningPathPages += trackFiles.length;
        }
      }
    }
    // Published articles, plus the writing index once there is one.
    const articles = fs.readdirSync(file("content/writing"))
      .filter((name) => name.endsWith(".md") && !name.startsWith("_") && !/^draft:\s*true\s*$/m.test(read(`content/writing/${name}`))).length;
    // Home, library, privacy and forward-deployed pages, plus every study, overview, learning-path page, and article.
    assert.equal(locations.length, initialIndex.length + initialProjects.length + 4 + initialLearningPathPages + (articles ? articles + 1 : 0));
    assert(locations.includes("https://anupojuprudhvi.github.io/privacy.html"));
    assert(!locations.some((l) => l.endsWith("404.html")), "the 404 page must stay out of the sitemap");
    assert.match(read("404.html"), /name="robots" content="noindex"/);
    assert.equal(new Set(locations).size, locations.length);
    // Moved pages forward to where their content lives now and stay out of the sitemap.
    if (fs.existsSync(file("content/redirects.json"))) {
      const moved = JSON.parse(read("content/redirects.json"));
      for (const { from, to } of moved) {
        const stub = read(from);
        assert.match(stub, /<meta http-equiv="refresh" content="0; url=[^"]+"/, from);
        assert.match(stub, /name="robots" content="noindex"/, from);
        assert(fs.existsSync(file(to.split("#")[0])), `${from} must point at a built page`);
        assert(!locations.includes(`https://anupojuprudhvi.github.io/${from}`), `${from} must stay out of the sitemap`);
      }
      fs.writeFileSync(file("content/redirects.json"), JSON.stringify([{ from: "case-studies/telecom/old-page.html", to: "case-studies/telecom/index.html#no-such-section", title: "Old page" }]));
      assert.match(run().stderr, /has no id="no-such-section"/);
      fs.writeFileSync(file("content/redirects.json"), JSON.stringify([{ from: "case-studies/telecom/old-page.html", to: "case-studies/telecom/missing.html", title: "Old page" }]));
      assert.match(run().stderr, /"to" must be a generated page/);
      fs.writeFileSync(file("content/redirects.json"), JSON.stringify(moved));
      succeeds();
    }
    assert(locations.includes("https://anupojuprudhvi.github.io/"));
    assert(locations.includes("https://anupojuprudhvi.github.io/case-studies/"));
    if (initialLearningPathPages > 0) {
      assert(locations.includes("https://anupojuprudhvi.github.io/learning-paths/"));
      assert(locations.includes("https://anupojuprudhvi.github.io/learning-paths/terraform/index.html"));
      assert(locations.includes("https://anupojuprudhvi.github.io/learning-paths/terraform/01-enterprise-module-design.html"));
      assert.match(read("learning-paths/terraform/01-enterprise-module-design.html"), /Enterprise Repository &amp; Module Layout/);
    }
    assert.match(read("robots.txt"), /Sitemap: https:\/\/anupojuprudhvi.github.io\/sitemap.xml/);
    fs.writeFileSync(file("sitemap.xml"), "stale sitemap");
    assert.equal(run("--check").status, 1);
    assert.equal(read("sitemap.xml"), "stale sitemap", "check must not rewrite sitemap");
    succeeds();
    assert.equal(read("sitemap.xml"), sitemap, "sitemap generation must be deterministic");
    const home = read("index.html");
    fs.writeFileSync(file("index.html"), home + "<!-- stale -->");
    assert.equal(run("--check").status, 1);
    assert.equal(read("index.html"), home + "<!-- stale -->", "check must not rewrite files");
    succeeds();

    const source = "content/case-studies/telecom/second-study.md";
    // Layers come from a fixed capability taxonomy; an unknown one fails loudly.
    fs.writeFileSync(file(source), "---\ntitle: Second & new study\ndate: 2030-01-02\nproject: telecom\nsummary: A new study.\nlayer: A new layer\norder: 15\n---\n\n## Architecture\n\nA test narrative.\n");
    assert.match(run().stderr, /layer "A new layer" must be one of/);
    // Header motifs come from a fixed set too.
    fs.writeFileSync(file(source), "---\ntitle: Second & new study\ndate: 2030-01-02\nproject: telecom\nsummary: A new study.\nlayer: Operations & incidents\nmotif: fireworks\n---\n\nBody.\n");
    assert.match(run().stderr, /motif "fireworks" must be one of: network, failover/);
    // Publication dates feed the RSS feed and sitemap, so they are required and validated.
    fs.writeFileSync(file(source), "---\ntitle: Second & new study\nproject: telecom\nsummary: A new study.\nlayer: Operations & incidents\n---\n\nBody.\n");
    assert.match(run().stderr, /front matter missing "date"/);
    fs.writeFileSync(file(source), "---\ntitle: Second & new study\ndate: 2030-02-30\nproject: telecom\nsummary: A new study.\nlayer: Operations & incidents\n---\n\nBody.\n");
    assert.match(run().stderr, /date must be a YYYY-MM-DD date/);
    fs.writeFileSync(file(source), "---\ntitle: Second & new study\ndate: 2030-01-02\nupdated: 2029-12-31\nproject: telecom\nsummary: A new study.\nlayer: Operations & incidents\n---\n\nBody.\n");
    assert.match(run().stderr, /updated is earlier than date/);
    fs.writeFileSync(file(source), "---\ntitle: Second & new study\ndate: 2030-01-02\nproject: telecom\nsummary: A new study.\nlayer: Operations & incidents\norder: 15\n---\n\n## Architecture\n\n| Step | Owner |\n| --- | --- |\n| Detect | On-call |\n\nA test narrative.\n");
    succeeds();
    assert.match(read("sitemap.xml"), /\/telecom\/second-study.html<\/loc><lastmod>2030-01-02<\/lastmod>/);
    const feed = read("feed.xml");
    assert.match(feed, /<lastBuildDate>Wed, 02 Jan 2030 00:00:00 GMT<\/lastBuildDate>/);
    const firstItem = feed.match(/<item>[\s\S]*?<\/item>/)[0];
    assert.match(firstItem, /second-study.html/, "the feed lists the newest study first");
    assert.match(firstItem, /<pubDate>Wed, 02 Jan 2030 00:00:00 GMT<\/pubDate>/);
    const index = JSON.parse(read("assets/case-studies.json"));
    assert.equal(index.filter((item) => item.project === "telecom").length, initialIndex.filter((item) => item.project === "telecom").length + 1);
    assert.match(read("sitemap.xml"), /\/telecom\/second-study.html<\/loc>/);
    assert.match(read("case-studies/telecom/index.html"), /second-study.html/);
    assert.match(read("case-studies/index.html"), /data-uc-filter="layer:Operations &amp; incidents"/);
    assert.match(read("case-studies/telecom/second-study.html"), /<table class="md-table">[\s\S]*<td data-label="Owner">On-call<\/td>/);
    assert.match(read("case-studies/telecom/second-study.html"), /Second &amp; new study/);
    assert.match(read("case-studies/telecom/second-study.html"), /aurora-global-database-modernization.html/);
    const originalStudy = read("case-studies/telecom/aurora-global-database-modernization.html");
    assert.match(originalStudy, /second-study.html/, "existing stories must inherit generated next-study navigation");
    assert.match(originalStudy, /property="og:title"/);
    assert.match(originalStudy, /name="twitter:card"/);
    assert.match(read("case-studies/telecom/serverless-ha-failover-engine.html"), /assets\/failover-diagram.js/);
    const clinicalStudy = read("case-studies/healthcare/clinical-platform-modernization-and-cost-optimization.html");
    assert.match(clinicalStudy, /property="og:title"/);
    assert.match(clinicalStudy, /assets\/cache-diagram.js/);

    // A rename must replace derived links and remove only obsolete generated pages.
    fs.writeFileSync(file("case-studies/telecom/manual.html"), "A file the generator does not own.");
    fs.renameSync(file(source), file(source.replace("second-study", "renamed-study")));
    assert.equal(run("--check").status, 1);
    succeeds();
    assert.equal(fs.existsSync(file("case-studies/telecom/second-study.html")), false);
    assert.match(read("case-studies/telecom/index.html"), /renamed-study.html/);
    assert.match(read("sitemap.xml"), /\/telecom\/renamed-study.html<\/loc>/);
    assert.doesNotMatch(read("sitemap.xml"), /second-study|manual.html/);
    assert.equal(read("case-studies/telecom/manual.html"), "A file the generator does not own.");

    const projects = JSON.parse(read("content/projects.json"));
    projects[0].name = "Updated telecom name";
    fs.writeFileSync(file("content/projects.json"), JSON.stringify(projects));
    succeeds();
    for (const output of ["case-studies/index.html", "case-studies/telecom/index.html", "case-studies/telecom/renamed-study.html", "assets/case-studies.json"])
      assert.match(read(output), /Updated telecom name/);
    succeeds("--check");

    projects.reverse();
    fs.writeFileSync(file("content/projects.json"), JSON.stringify(projects));
    succeeds();
    const labels = [...read("case-studies/index.html").matchAll(/data-uc-filter="project:([^"]+)"/g)].map((match) => match[1]);
    const expectedLabels = projects.map(p => p.id);
    assert.deepEqual(labels, expectedLabels);

    // A new project needs registry metadata, its pitch, and a study, not build-code edits.
    projects.push({ id: "new-project", name: "Another project" });
    fs.writeFileSync(file("content/projects.json"), JSON.stringify(projects));
    fs.writeFileSync(file("content/engagements/new-project.html"), '<article class="case"><h3>{{projectName}}</h3><a href="{{engagementUrl}}">Explore case studies</a></article>');
    fs.mkdirSync(file("content/case-studies/new-project"));
    fs.writeFileSync(file("content/case-studies/new-project/first-study.md"), "---\ntitle: First study\ndate: 2030-01-01\nproject: new-project\nsummary: New project narrative.\n---\n\n## Architecture\n\nDetails.\n");
    succeeds();
    assert.match(read("case-studies/index.html"), /Another project/);
    assert.match(read("case-studies/new-project/index.html"), /first-study.html/);
    fs.unlinkSync(file("content/case-studies/telecom/renamed-study.md"));
    succeeds();
    assert.equal(fs.existsSync(file("case-studies/telecom/renamed-study.html")), false);
    assert.doesNotMatch(read("case-studies/telecom/index.html"), /renamed-study/);
    assert.doesNotMatch(read("sitemap.xml"), /renamed-study/);

    const testModule = "content/learning-paths/migration-journey/99-temporary-module.md";
    fs.writeFileSync(file(testModule), "---\ntitle: Temporary Module\ntrack: migration-journey\nmodule: 99\nsummary: Temporary module test.\n---\n\n## Content\n\nTemporary.\n");
    succeeds();
    assert.equal(fs.existsSync(file("learning-paths/migration-journey/99-temporary-module.html")), true);
    assert.doesNotMatch(read("learning-paths/migration-journey/99-temporary-module.html"), /quiz\.js/, "quiz.js loads only on pages with a quiz");

    // A ```quiz block renders a no-script list and loads quiz.js; a malformed one fails the build.
    const quizModule = (quiz) => `---\ntitle: Temporary Module\ntrack: migration-journey\nmodule: 99\nsummary: Temporary module test.\n---\n\n## Check yourself · Pop quiz\n\n\`\`\`quiz\n${quiz}\n\`\`\`\n`;
    fs.writeFileSync(file(testModule), quizModule("Q: Which is right?\n- Wrong\n* Right\n= Because.\nS: A situation. What now?\n* Act\n- Wait\n= Acting fixes it."));
    succeeds();
    const quizPage = read("learning-paths/migration-journey/99-temporary-module.html");
    assert.match(quizPage, /<script src="\.\.\/\.\.\/assets\/quiz\.js" defer><\/script>/);
    assert.equal((quizPage.match(/class="lp-quiz-q"/g) || []).length, 2);
    assert.match(quizPage, /data-answer="1" data-kind="Concept"/);
    assert.match(quizPage, /data-answer="0" data-kind="Scenario"/);
    fs.writeFileSync(file(testModule), quizModule("Q: Two right answers?\n* One\n* Two\n= Oops."));
    assert.match(run().stderr, /quiz: mark exactly one option correct/);
    fs.writeFileSync(file(testModule), quizModule("Q: No explanation?\n- One\n* Two"));
    assert.match(run().stderr, /quiz: add an explanation line/);
    fs.unlinkSync(file(testModule));

    // Toolbox: the library cards carry the matching tool slugs, and a tool with no case study fails.
    succeeds();
    assert.equal(fs.existsSync(file("learning-paths/migration-journey/99-temporary-module.html")), false);
    assert.match(read("case-studies/index.html"), /data-tools="[^"]*\bterraform\b/);
    const toolboxSource = read("content/toolbox.json");
    const toolboxData = JSON.parse(toolboxSource);
    toolboxData.layers[0].tools.push({ name: "A tool no case study lists" });
    fs.writeFileSync(file("content/toolbox.json"), JSON.stringify(toolboxData));
    assert.match(run().stderr, /"A tool no case study lists" matches no case study stack/);
    fs.writeFileSync(file("content/toolbox.json"), toolboxSource);

    // A featured study that doesn't exist fails the build rather than being swapped for another.
    const recentSource = read("content/recent-case-studies.json");
    const recent = JSON.parse(recentSource);
    fs.writeFileSync(file("content/recent-case-studies.json"), JSON.stringify([{ ...recent[0], slug: "no-such-study" }, ...recent.slice(1)]));
    assert.match(run().stderr, /no-such-study" not found/);
    fs.writeFileSync(file("content/recent-case-studies.json"), JSON.stringify(recent.slice(1)));
    assert.match(run().stderr, /exactly 3 case studies/);
    fs.writeFileSync(file("content/recent-case-studies.json"), recentSource);
    succeeds();

    const homeSource = read("content/home.html");
    fs.writeFileSync(file("content/home.html"), homeSource.replace('rel="canonical"', 'rel="alternate"'));
    assert.match(run().stderr, /expected exactly one canonical URL/);
    fs.writeFileSync(file("content/home.html"), homeSource.replace('href="https://anupojuprudhvi.github.io/"', 'href="https://example.com/"'));
    assert.match(run().stderr, /invalid or duplicate canonical URL/);
    fs.writeFileSync(file("content/home.html"), homeSource);

    const before = read("index.html");
    fs.writeFileSync(file("content/projects.json"), "{invalid json");
    assert.equal(run().status, 1);
    assert.equal(read("index.html"), before, "invalid metadata must fail before writing outputs");
  } finally {
    // The only recursive cleanup target is this test's newly created temp directory.
    assert.equal(path.dirname(sandbox), path.resolve(os.tmpdir()));
    assert(path.basename(sandbox).startsWith("portfolio-build-"));
    fs.rmSync(sandbox, { recursive: true, force: true });
  }
});

test("articles in content/writing publish pages, navigation, previews, and feed items", () => {
  const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), "portfolio-build-"));
  const file = (name) => path.join(sandbox, name);
  const read = (name) => fs.readFileSync(file(name), "utf8");
  const run = () => spawnSync(process.execPath, ["scripts/build.mjs"], { cwd: sandbox, encoding: "utf8" });
  const succeeds = () => {
    const result = run();
    assert.equal(result.status, 0, result.stderr);
  };
  const article = (fields, body = "Opening paragraph.\n\n## First point\n\nDetail.\n") =>
    `---\n${Object.entries(fields).map(([k, v]) => `${k}: ${v}`).join("\n")}\n---\n\n${body}`;
  try {
    for (const dir of ["scripts", "content"]) fs.cpSync(dir, file(dir), { recursive: true });
    for (const name of fs.readdirSync(file("content/writing")))
      if (!name.startsWith("_")) fs.unlinkSync(file(`content/writing/${name}`));
    // Nothing may point at the removed articles: no forwarding pages, and no
    // learning-path `related:` entries naming writing/<slug>.
    fs.writeFileSync(file("content/redirects.json"), "[]\n");
    for (const md of fs.readdirSync(file("content/learning-paths"), { recursive: true }).filter((p) => p.endsWith(".md"))) {
      const source = read(`content/learning-paths/${md}`);
      const stripped = source.replace(/^related: \[(.*)\]$/m, (_, list) => {
        const kept = list.split(",").map((ref) => ref.trim()).filter((ref) => ref && !ref.startsWith("writing/"));
        return kept.length ? `related: [${kept.join(", ")}]` : "";
      });
      if (stripped !== source) fs.writeFileSync(file(`content/learning-paths/${md}`), stripped);
    }

    // No articles: no Writing link, no section, no pages.
    succeeds();
    assert.doesNotMatch(read("index.html"), /writing\/index\.html/);
    assert(!fs.existsSync(file("writing/index.html")));

    fs.writeFileSync(file("content/writing/test-article.md"), article({
      title: "Test article title",
      summary: "Test article summary.",
      date: "2026-03-04",
      tags: "[Cloud migration, AWS]",
      related: "[telecom/serverless-ha-failover-engine]",
      linkedin: "https://www.linkedin.com/posts/test",
    }));
    fs.writeFileSync(file("content/writing/unfinished.md"), article({ title: "Unfinished", summary: "Not yet.", date: "2026-03-05", draft: "true" }));
    succeeds();
    const post = read("writing/test-article.html");
    assert.match(post, /<h1>Test article title<\/h1>/);
    assert.match(post, /<h2 id="first-point">First point<\/h2>/);
    assert.match(post, /<link rel="canonical" href="https:\/\/anupojuprudhvi.github.io\/writing\/test-article.html" \/>/);
    assert.match(post, /<meta property="og:type" content="article" \/>/);
    assert.match(post, /"@type":"BlogPosting"/);
    assert.match(post, /linkedin\.com\/sharing\/share-offsite\/\?url=https%3A%2F%2Fanupojuprudhvi.github.io%2Fwriting%2Ftest-article.html/);
    assert.match(post, /href="https:\/\/www.linkedin.com\/posts\/test"/);
    assert.match(post, /href="\.\.\/case-studies\/telecom\/serverless-ha-failover-engine.html"/);
    assert(!fs.existsSync(file("writing/unfinished.html")), "drafts must not publish");
    assert.match(read("writing/index.html"), /Test article title/);
    assert.match(read("index.html"), /<section id="writing">[\s\S]*Test article title/);
    assert.match(read("case-studies/index.html"), /<a href="\.\.\/writing\/index.html">Writing<\/a>/);
    assert.match(read("feed.xml"), /<link>https:\/\/anupojuprudhvi.github.io\/writing\/test-article.html<\/link>/);
    assert.match(read("sitemap.xml"), /<loc>https:\/\/anupojuprudhvi.github.io\/writing\/test-article.html<\/loc><lastmod>2026-03-04<\/lastmod>/);
    assert.match(read("sitemap.xml"), /<loc>https:\/\/anupojuprudhvi.github.io\/writing\/<\/loc>/);

    // A learning-path module can point at an article under `related:`.
    const moduleSource = "content/learning-paths/terraform/01-enterprise-module-design.md";
    const moduleOriginal = read(moduleSource);
    fs.writeFileSync(file(moduleSource), moduleOriginal.replace(/^---\n/, "---\nrelated: [writing/test-article]\n"));
    succeeds();
    assert.match(read("learning-paths/terraform/01-enterprise-module-design.html"), /href="\.\.\/\.\.\/writing\/test-article.html"><span class="related-eyebrow">Writing<\/span>/);
    fs.writeFileSync(file(moduleSource), moduleOriginal.replace(/^---\n/, "---\nrelated: [writing/missing]\n"));
    assert.match(run().stderr, /related case study or article "writing\/missing" not found/);
    fs.writeFileSync(file(moduleSource), moduleOriginal);

    fs.writeFileSync(file("content/writing/test-article.md"), article({ title: "T", summary: "S", date: "2026-03-04", related: "[telecom/missing]" }));
    assert.match(run().stderr, /related case study "telecom\/missing" not found/);
    fs.writeFileSync(file("content/writing/test-article.md"), article({ title: "T", summary: "S", date: "2026-03-04", linkedin: "https://example.com/post" }));
    assert.match(run().stderr, /linkedin must be/);
    fs.writeFileSync(file("content/writing/test-article.md"), article({ title: "T", summary: "S", date: "2026-03-04" }, "![x](https://example.com/a.png)\n"));
    assert.match(run().stderr, /keep images in the repository/);

    // Removing the last article removes its pages and the Writing link again.
    fs.unlinkSync(file("content/writing/test-article.md"));
    succeeds();
    assert(!fs.existsSync(file("writing/test-article.html")));
    assert(!fs.existsSync(file("writing/index.html")));
    assert.doesNotMatch(read("index.html"), /writing\/index\.html/);
  } finally {
    assert.equal(path.dirname(sandbox), path.resolve(os.tmpdir()));
    assert(path.basename(sandbox).startsWith("portfolio-build-"));
    fs.rmSync(sandbox, { recursive: true, force: true });
  }
});

// The Docker test image ships its own browser, pinned through an ARG that Dependabot
// can't see. If it drifts from the installed playwright package, the container job
// fails only after merge, so catch the mismatch here in the normal build job.
test("Docker Playwright image matches the installed playwright package", () => {
  const dockerfile = fs.readFileSync("Dockerfile", "utf8");
  const pinned = dockerfile.match(/^ARG PLAYWRIGHT_VERSION=(\S+)$/m)?.[1];
  const lock = JSON.parse(fs.readFileSync("package-lock.json", "utf8"));
  const installed = lock.packages?.["node_modules/playwright"]?.version;
  assert(pinned, "Dockerfile must set ARG PLAYWRIGHT_VERSION");
  assert(installed, "package-lock.json must list playwright");
  assert.equal(pinned, installed, `Dockerfile pins Playwright ${pinned} but package-lock.json installs ${installed}; update ARG PLAYWRIGHT_VERSION`);
});

test("commit-message check flags agent attribution and nothing else", async () => {
  const { findAttribution } = await import("./check-commit-messages.mjs");
  for (const bad of [
    "feat: x\n\nCo-Authored-By: Some Agent <noreply@anthropic.com>",
    "feat: x\n\nClaude-Session: https://claude.ai/code/session_abc",
    "feat: x\n\n🤖 Generated with Claude Code",
    "fix: y\n\nco-authored-by: someone <a@b.c>",
  ]) assert(findAttribution(bad), `should flag: ${JSON.stringify(bad)}`);
  for (const ok of [
    "feat(home): restore selected work and remove unsupported claims",
    "docs: explain why we avoid Claude-style prompts",
    "fix: handle co-author names in the byline component",
  ]) assert(!findAttribution(ok), `should allow: ${JSON.stringify(ok)}`);
});

test("case-study summaries take the first sentence across wrapped lines", async () => {
  const { firstSentence } = await import("./lib/render.mjs");
  assert.equal(firstSentence("Billing records stopped\n  arriving. The consumers looked healthy."), "Billing records stopped arriving.");
  assert.equal(firstSentence("Keys moved (e.g. to KMS) safely. Then more."), "Keys moved (e.g. to KMS) safely.");
  assert.equal(firstSentence("No full stop here"), "No full stop here");
  assert.equal(firstSentence(undefined), "");
});
