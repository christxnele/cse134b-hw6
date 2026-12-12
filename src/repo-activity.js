const API_BASE = "https://api.github.com/repos";
const MY_GITHUB = "christxnele";

class RepoActivity extends HTMLElement {
  static observedAttributes = ["filter"];

  connectedCallback() {
    // runs when the element appears on the page
    this.replaceChildren();

    // table: header row is fixed, this.list (<tbody>) gets one <tr> per commit
    this.table = document.createElement("table");
    this.table.hidden = true; // shown once there are rows
    const headRow = this.table.createTHead().insertRow();
    for (const label of ["Commit", "Author", "Date"]) {
      const th = document.createElement("th");
      th.scope = "col";
      th.textContent = label;
      headRow.append(th);
    }
    this.list = this.table.createTBody();

    this.statusText = document.createElement("p");
    this.retryButton = document.createElement("button");
    this.statusText.setAttribute("role", "status");
    this.retryButton.type = "button";
    this.retryButton.textContent = "Try again";
    this.retryButton.hidden = true;
    this.appendChild(this.statusText);
    this.appendChild(this.table);
    this.appendChild(this.retryButton);
    this.retryButton.addEventListener("click", () => this.loadCommits());
    this.loadCommits();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (!this.list) return;
    if (oldValue === newValue) return;
    this.loadCommits();
  }

  buildUrl() {
    const repo = this.getAttribute("repo");
    let url = `${API_BASE}/${repo}/commits?per_page=5`;
    if (this.getAttribute("filter") === "mine") {
      url = url + `&author=${MY_GITHUB}`;
    }
    return url;
  }

  async loadCommits() {
    if (this.loading) {
      return;
    }
    this.retryButton.hidden = true;
    this.loading = true;
    this.statusText.textContent = "Loading recent commits...";
    try {
      const response = await fetch(this.buildUrl());

      if (!response.ok) {
        throw new Error(`HTTP status ${response.status}`);
      }
      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("Expected a list of commits.");
      }
      this.showCommits(data);
    } catch (error) {
      console.error("Couldn't load commits:", error);                        // developer sees the real reason
      this.statusText.textContent = "Couldn't load commits from GitHub.";    // visitor sees a plain message
      this.retryButton.hidden = false;
      this.list.replaceChildren();
      this.table.hidden = true;
    }
    this.loading = false;
  }

  showCommits(commits) {
    this.list.replaceChildren();
    if (commits.length === 0) {
      this.table.hidden = true;
      this.statusText.textContent = "No commits found.";
      return;
    }
    for (const item of commits) {
      const url = item.html_url;
      const message = item.commit.message.split("\n")[0]; // first line only
      const author = item.commit.author.name;
      const date = item.commit.author.date;

      const row = document.createElement("tr");

      // column 1: commit message, linking to the commit on GitHub
      const messageCell = document.createElement("td");
      const link = document.createElement("a");
      link.href = url;
      link.textContent = message;
      messageCell.append(link);

      // column 2: author
      const authorCell = document.createElement("td");
      authorCell.className = "commit-author";
      authorCell.textContent = author;

      // column 3: date
      const dateCell = document.createElement("td");
      dateCell.className = "commit-date";
      const time = document.createElement("time");
      time.dateTime = date;
      time.textContent = new Date(date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
      dateCell.append(time);

      // put the finished row into the <tbody>
      row.append(messageCell, authorCell, dateCell);
      this.list.append(row);
    }
    this.table.hidden = false;
    this.statusText.textContent = `Showing ${commits.length} recent commits.`;
  }
}

const FILTER_KEY = "repo-activity-filter";

function setupFilter() {
  const panel = document.querySelector("repo-activity");
  const group = document.querySelector(".activity-filter");
  if (!panel || !group) return;

  const buttons = group.querySelectorAll("button");

  function applyFilter(value) {
    panel.setAttribute("filter", value);
    for (const button of buttons) {
      const isSelected = button.dataset.filter === value;
      button.setAttribute("aria-pressed", String(isSelected));
    }
  }
  let saved = "mine";
  try {
    if (localStorage.getItem(FILTER_KEY) === "all") {
      saved = "all";
    }
  } catch (error) {
    saved = "mine";
  }
  applyFilter(saved);
  for (const button of buttons) {
  button.addEventListener('click', () => {
    applyFilter(button.dataset.filter);
    try {
      localStorage.setItem(FILTER_KEY, button.dataset.filter);
    } catch (error) {
      console.error('Could not save the filter.', error);
    }
  });
}
  group.hidden = false;
}

setupFilter();                                     
customElements.define("repo-activity", RepoActivity);
