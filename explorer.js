const API_URL = "https://api.oq-134b.site/validate-inputs";
let projects = [];

const form = document.getElementById("search-form");
const input = document.getElementById("tech");
const button = form.querySelector("button");
const status = document.getElementById("status");
const results = document.getElementById("results");
const listView = document.getElementById("list-view");
const detailView = document.getElementById("detail-view");

// load project list then show whatever view the URL asks for
fetch("../projects-data.json")
  .then((res) => res.json())
  .then((data) => {
    projects = data;
    fillTechSuggestions();
    showView();
  });

// form submit: send the search to the course endpoint
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const tech = input.value.trim();

  status.textContent = "Searching...";
  button.disabled = true;

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inputs: { tech: tech } }),
    });
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error);
    }

    // use the tech value the endpoint sent back
    goTo("?tech=" + encodeURIComponent(data.inputs.tech));
  } catch (err) {
    console.error(err);
    status.textContent = "Couldn't search right now. Please try again.";
  }

  button.disabled = false;
});

// back & Forward buttons
window.addEventListener("popstate", showView);

// change the URL without reloading then show the matching view
function goTo(url) {
  history.pushState(null, "", url);
  showView();
}

// read the URL and show the right view
function showView() {
  const params = new URLSearchParams(location.search);
  const slug = params.get("project");
  const tech = params.get("tech") || "";

  if (slug) {
    showDetail(slug, tech);
  } else {
    showList(tech);
  }
}

function showList(tech) {
  listView.hidden = false;
  detailView.hidden = true;
  input.value = tech; // restore the filter
  results.innerHTML = "";

  let matches = projects;
  if (tech) {
    matches = projects.filter((p) =>
      p.tech.some((t) => t.toLowerCase().includes(tech.toLowerCase()))
    );
  }

  if (matches.length === 0) {
    status.textContent = `No projects use "${tech}". Try another tech.`;
    return;
  }

  status.textContent = tech
    ? `${matches.length} project(s) use "${tech}".`
    : `Showing all ${matches.length} projects.`;

  for (const p of matches) {
    const card = document.createElement("article");
    card.className = "proj-card";

    const title = document.createElement("h2");
    title.textContent = p.title;

    const summary = document.createElement("p");
    summary.textContent = p.summary;

    const link = document.createElement("a");
    link.textContent = "View details →";
    link.href = "?project=" + p.slug + (tech ? "&tech=" + encodeURIComponent(tech) : "");
    link.addEventListener("click", (event) => {
      event.preventDefault();
      goTo(link.href);
    });

    card.append(title, summary, link);
    results.append(card);
  }
}

function showDetail(slug, tech) {
  const p = projects.find((proj) => proj.slug === slug);
  if (!p) {
    showList(tech);
    status.textContent = "That project wasn't found.";
    return;
  }

  listView.hidden = true;
  detailView.hidden = false;

  document.getElementById("detail-title").textContent = p.title;
  document.getElementById("detail-meta").textContent = p.event + " · " + p.role;
  document.getElementById("detail-summary").textContent = p.summary;
  document.getElementById("detail-link").href = p.url;

  const techList = document.getElementById("detail-tech");
  techList.innerHTML = "";
  for (const t of p.tech) {
    const li = document.createElement("li");
    li.textContent = t;
    techList.append(li);
  }

  // back link returns to the list with the same filter
  const back = document.getElementById("back-link");
  back.href = tech ? "?tech=" + encodeURIComponent(tech) : "./";
  back.onclick = (event) => {
    event.preventDefault();
    goTo(back.href);
  };
}

// suggest every tech name in the search box
function fillTechSuggestions() {
  const list = document.getElementById("tech-list");
  const allTech = new Set(projects.flatMap((p) => p.tech));
  for (const t of allTech) {
    const option = document.createElement("option");
    option.value = t;
    list.append(option);
  }
}
