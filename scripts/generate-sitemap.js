import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

async function generateSitemap() {
  const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const outputPath = resolve(projectRoot, "dist/sitemap.xml");
  const siteUrl = "https://boky-fivavahana.netlify.app";

  const readJson = async (path) =>
    JSON.parse(await readFile(resolve(projectRoot, path), "utf8"));

  const [books, hira, haa, psalms, provincial, liturgy, stations] =
    await Promise.all([
      readJson("public/data/books.json"),
      readJson("public/data/HIRA.json"),
      readJson("public/data/HAA.json"),
      readJson("public/data/SALAMO.json"),
      readJson("public/data/LitP.json"),
      readJson("public/data/LitBF.json"),
      readJson("public/data/LHF.json"),
    ]);

  const bookIds = new Map(books.map((book) => [book.name, book.id]));
  const locations = new Set(["/books", "/about"]);

  const addBookPath = (bookName, childPath = "") => {
    const bookId = bookIds.get(bookName);
    if (!bookId) {
      throw new Error(
        `Missing book ID for "${bookName}" in public/data/books.json`,
      );
    }
    locations.add(`/books/${bookId}${childPath}`);
  };

  for (const book of books) {
    addBookPath(book.name);
  }

  for (const [bookName, songs] of [
    ["Fihirana", hira.songs],
    ["Hanandratra Anao Aho", haa.songs],
    ["Salamo", psalms.psalms],
  ]) {
    for (const song of songs) {
      addBookPath(bookName, `/song/${song.id}`);
    }
  }

  for (const [bookName, songs] of [
    ["Fihirana", hira.songs],
    ["Hanandratra Anao Aho", haa.songs],
  ]) {
    const groups = new Set(songs.map((song) => song.section || "Other"));
    for (const group of groups) {
      addBookPath(bookName, `/group/${encodeURIComponent(group)}`);
    }
  }

  for (const [bookName, sections] of [
    ["Litorjia Provinsialy", provincial.contents],
    ["Litorjia Boky Fivavahana", liturgy.sections],
    ["Lalan'ny Hazo Fijaliana", stations.sections],
  ]) {
    for (const section of sections) {
      const sectionPath = `/section/${encodeURIComponent(section.section)}`;
      addBookPath(bookName, sectionPath);

      for (const [index] of (section.subsections || []).entries()) {
        addBookPath(bookName, `${sectionPath}/subsection/${index}`);
      }
    }
  }

  const xmlEscape = (value) =>
    value
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&apos;");

  const urls = [...locations]
    .sort()
    .map(
      (location) =>
        `  <url><loc>${xmlEscape(`${siteUrl}${location}`)}</loc></url>`,
    );
  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    "</urlset>",
    "",
  ].join("\n");

  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, sitemap);
  console.log(`Generated sitemap.xml with ${locations.size} URLs`);
}

generateSitemap().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
