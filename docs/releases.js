const repository = "https://github.com/vavaren/inventering-releases";
const releasesEndpoint = "https://api.github.com/repos/vavaren/inventering-releases/releases";
const versions = document.querySelector("#versions");
const latestButton = versions.querySelector("button");
const heading = document.querySelector("#selected-version");
const date = document.querySelector("#release-date");
const installer = document.querySelector("#installer");
const notes = document.querySelector("#release-notes");
const status = document.querySelector("#versions-status");
let latestRelease;

function showVersion(button, latestRelease, release) {
  versions.querySelector('[aria-pressed="true"]').setAttribute("aria-pressed", "false");
  button.setAttribute("aria-pressed", "true");
  heading.textContent = release?.tag_name || (latest ? `Senaste versionen · ${latest.tag_name}` : "Senaste versionen");
  installer.hidden = Boolean(release);
  notes.hidden = !release;
  date.hidden = !release?.published_at;
  if (!release) return;

  if (release.published_at) {
    date.textContent = new Intl.DateTimeFormat("sv-SE", {
      dateStyle: "long", timeZone: "Europe/Stockholm",
    }).format(new Date(release.published_at));
  }
  const lines = (release.body || "").trim().split(/\r?\n/);
  const end = lines.findIndex((line) => /Ladda ner installeraren/i.test(line));
  // The release template appends download instructions after any version notes.
  const text = lines.slice(0, end === -1 ? lines.length : end).join("\n").trim();
  const summary = document.createElement("p");
  summary.textContent = text || "Inga versionsanteckningar för den här releasen.";
  const link = document.createElement("a");
  link.href = `${repository}/releases/tag/${encodeURIComponent(release.tag_name)}`;
  link.textContent = "Visa den här releasen på GitHub";
  notes.replaceChildren(summary, link);
}

async function getReleases() {
  const request = await fetch(`${releasesEndpoint}?per_page=100`);
  if (!request.ok) throw new Error("Release list unavailable");
  return (await request.json()).filter((release) => !release.draft && !release.prerelease);
}

latestButton.addEventListener("click", () => showVersion(latestButton, latestRelease));
getReleases().then(async (releases) => {
  const response = await fetch(`${releasesEndpoint}/latest`).catch(() => null);
  latestRelease = response?.ok ? await response.json() : releases[0];
  for (const release of releases) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = release.tag_name;
    button.setAttribute("aria-pressed", "false");
    button.setAttribute("aria-controls", "version");
    button.addEventListener("click", () => showVersion(button, latestRelease, release));
    versions.append(button);
  }
  showVersion(latestButton, latestRelease);
}).catch(() => {
  status.textContent = "Versionslistan kunde inte hämtas. Länken till installeraren fungerar fortfarande.";
  status.hidden = false;
});
