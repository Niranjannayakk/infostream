(() => {
  // Category + search driven rendering for the main content area.
  const mainContent = document.querySelector(".main-content");
  const categoryLinks = Array.from(
    document.querySelectorAll(".category-nav [data-category]")
  );
  const searchInput = document.getElementById("news-search-input");

  if (!mainContent || categoryLinks.length === 0 || !searchInput) {
    return;
  }

  const defaultMainContentMarkup = mainContent.innerHTML;

  // Local seed data used to render dynamic category/search views.
  // Keep category names aligned with nav `data-category` values in `home.html`.
  const stories = [
    {
      id: "pol-1",
      category: "Politics",
      title: "Senate panel advances bipartisan election security package",
      summary:
        "Lawmakers agreed on a funding track for local systems and incident-response drills ahead of state primaries.",
      source: "Capitol Desk",
      date: "2026-02-08",
      image:
        "https://images.unsplash.com/photo-1529101091764-c3526daf38fe?auto=format&fit=crop&w=1200&q=80",
      tag: "Policy"
    },
    {
      id: "pol-2",
      category: "Politics",
      title: "Governors debate transit funding as urban ridership rebounds",
      summary:
        "State leaders are weighing fare relief and infrastructure upgrades while balancing budget targets.",
      source: "State Watch",
      date: "2026-02-05",
      image:
        "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=1200&q=80",
      tag: "Government"
    },
    {
      id: "bus-1",
      category: "Business",
      title: "Retail earnings beat estimates on holiday demand recovery",
      summary:
        "Large chains reported stronger in-store conversion rates and better inventory discipline than expected.",
      source: "Market Desk",
      date: "2026-02-07",
      image:
        "https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&w=1200&q=80",
      tag: "Earnings"
    },
    {
      id: "bus-2",
      category: "Business",
      title: "Freight carriers cut costs as shipping routes normalize",
      summary:
        "Operators are renegotiating contracts and shifting capacity to higher-margin regional lanes.",
      source: "LogiWire",
      date: "2026-02-03",
      image:
        "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1200&q=80",
      tag: "Supply Chain"
    },
    {
      id: "tech-1",
      category: "Technology",
      title: "AI copilots move into newsroom workflows for faster publishing",
      summary:
        "Editorial teams are adopting assisted drafting and fact-check queues while preserving human review.",
      source: "TechWire",
      date: "2026-02-09",
      image:
        "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=80",
      tag: "AI"
    },
    {
      id: "tech-2",
      category: "Technology",
      title: "Cloud providers launch lower-latency edge regions for gaming",
      summary:
        "New points of presence are expected to reduce packet delay in competitive multiplayer titles.",
      source: "Compute Weekly",
      date: "2026-02-04",
      image:
        "https://images.unsplash.com/photo-1535223289827-42f1e9919769?auto=format&fit=crop&w=1200&q=80",
      tag: "Cloud"
    },
    {
      id: "ent-1",
      category: "Entertainment",
      title: "Streaming platforms greenlight regional originals for 2026",
      summary:
        "Studios are investing in multilingual series to expand subscriber growth in new markets.",
      source: "Screen Beat",
      date: "2026-02-02",
      image:
        "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80",
      tag: "Streaming"
    },
    {
      id: "ent-2",
      category: "Entertainment",
      title: "Major music tour adds dates after record pre-sale demand",
      summary:
        "Promoters opened additional weekend shows as several cities sold out within minutes.",
      source: "Culture Line",
      date: "2026-01-30",
      image:
        "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80",
      tag: "Music"
    },
    {
      id: "spo-1",
      category: "Sports",
      title: "City Hawks clinch playoff seed with dramatic overtime win",
      summary:
        "A late defensive stand sealed the game and secured home-court advantage for the first round.",
      source: "Today Sports",
      date: "2026-02-08",
      image:
        "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80",
      tag: "Basketball"
    },
    {
      id: "spo-2",
      category: "Sports",
      title: "National team announces youth-heavy squad for spring series",
      summary:
        "Coaches emphasized pace, transition play, and long-term development during roster selection.",
      source: "Matchday",
      date: "2026-02-01",
      image:
        "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=1200&q=80",
      tag: "Football"
    },
    {
      id: "hea-1",
      category: "Health",
      title: "Hospitals expand telehealth triage to reduce ER wait times",
      summary:
        "Network pilots show improved queue management for non-critical patients during peak windows.",
      source: "Health Monitor",
      date: "2026-02-06",
      image:
        "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80",
      tag: "Care"
    },
    {
      id: "hea-2",
      category: "Health",
      title: "Public health teams launch winter respiratory awareness campaign",
      summary:
        "Clinics are publishing local guidance for prevention, testing access, and updated treatment options.",
      source: "Med Journal",
      date: "2026-01-29",
      image:
        "https://images.unsplash.com/photo-1581595219315-a187dd40c322?auto=format&fit=crop&w=1200&q=80",
      tag: "Public Health"
    }
  ];

  const allowedLayouts = new Set(["feature", "compact"]);
  const selectedLayout = allowedLayouts.has(mainContent.dataset.layout)
    ? mainContent.dataset.layout
    : "feature";

  const state = {
    category: "All",
    query: ""
  };

  // Escape dynamic strings before injecting into templates.
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function formatDate(isoDate) {
    const date = new Date(`${isoDate}T00:00:00`);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  }

  function normalize(value) {
    return value.trim().toLowerCase();
  }

  function getBadgeClass(category) {
    const normalized = normalize(category);
    switch (normalized) {
      case "world":
        return "badge--world";
      case "politics":
        return "badge--politics";
      case "business":
        return "badge--business";
      case "technology":
        return "badge--technology";
      case "entertainment":
        return "badge--entertainment";
      case "sports":
        return "badge--sports";
      case "health":
        return "badge--health";
      default:
        return "badge--world";
    }
  }

  function applyNewsTypeBadgeClasses() {
    const badges = document.querySelectorAll(".news-type-badge");
    badges.forEach((badge) => {
      const label = normalize(badge.textContent || "");
      const badgeClass = getBadgeClass(label);
      Array.from(badge.classList)
        .filter((name) => name.startsWith("badge--"))
        .forEach((name) => badge.classList.remove(name));
      badge.classList.add(badgeClass);
    });
  }

  function getStoryHref(story) {
    if (typeof story.url === "string" && story.url.trim()) {
      return story.url;
    }
    return "#";
  }

  function syncHeroSlider() {
    // Re-initialize slider when the DOM inside main content is replaced.
    if (typeof window.InfoStreamInitHeroSlider === "function") {
      window.InfoStreamInitHeroSlider();
    }
  }

  function shouldRenderOriginalAllView() {
    return state.category === "All" && !state.query;
  }

  function getFilteredStories() {
    return stories
      .filter((story) => {
        if (state.category === "All") {
          return true;
        }
        return story.category === state.category;
      })
      .filter((story) => {
        if (!state.query) {
          return true;
        }
        const target = `${story.title} ${story.summary} ${story.source} ${story.tag} ${story.category}`.toLowerCase();
        return target.includes(normalize(state.query));
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  function renderCard(story) {
    return `
      <a class="dynamic-card-item" href="${escapeHtml(getStoryHref(story))}">
        <img src="${escapeHtml(story.image)}" alt="${escapeHtml(story.title)}" />
        <div class="dynamic-card-copy">
          <span class="dynamic-pill ${escapeHtml(getBadgeClass(story.category))}">${escapeHtml(story.tag)}</span>
          <h3>${escapeHtml(story.title)}</h3>
          <p>${escapeHtml(story.summary)}</p>
          <div class="dynamic-meta">
            <span>${escapeHtml(story.source)}</span>
            <span>${escapeHtml(formatDate(story.date))}</span>
          </div>
        </div>
      </a>
    `;
  }

  function renderListItem(story) {
    return `
      <a class="dynamic-list-item" href="${escapeHtml(getStoryHref(story))}">
        <img src="${escapeHtml(story.image)}" alt="${escapeHtml(story.title)}" />
        <div class="dynamic-list-copy">
          <h4>${escapeHtml(story.title)}</h4>
          <p>${escapeHtml(story.summary)}</p>
          <div class="dynamic-meta">
            <span>${escapeHtml(story.source)}</span>
            <span>${escapeHtml(formatDate(story.date))}</span>
          </div>
        </div>
      </a>
    `;
  }

  function renderEmptyState() {
    const emptyCopy = state.query
      ? `No stories found for \"${escapeHtml(state.query)}\".`
      : "No stories found.";

    mainContent.innerHTML = `
      <section class="dynamic-news-layout layout-${selectedLayout}">
        <header class="dynamic-layout-header">
          <p class="dynamic-layout-kicker">No Results</p>
          <p class="dynamic-layout-sub">${emptyCopy} Try another keyword or switch category.</p>
        </header>
      </section>
    `;
  }

  function renderStories() {
    // Dynamic class names below are styled in `frontend/css/dynamic.css`.
    const visibleStories = getFilteredStories();

    if (visibleStories.length === 0) {
      renderEmptyState();
      return;
    }

    const leadStory = visibleStories[0];
    const cardStories = visibleStories.slice(1, 7);
    const listStories = visibleStories.slice(7);

    const resultWord = visibleStories.length === 1 ? "story" : "stories";

    const kicker = state.query
      ? `Search in ${escapeHtml(state.category)}`
      : `${escapeHtml(state.category)} News`;

    mainContent.innerHTML = `
      <section class="dynamic-news-layout layout-${selectedLayout}">
        <header class="dynamic-layout-header">
          <p class="dynamic-layout-kicker">${kicker}</p>
          <p class="dynamic-layout-sub">${visibleStories.length} ${resultWord} shown</p>
        </header>

        <article class="dynamic-lead-card">
          <img src="${escapeHtml(leadStory.image)}" alt="${escapeHtml(leadStory.title)}" />
          <div class="dynamic-lead-copy">
            <span class="dynamic-pill ${escapeHtml(getBadgeClass(leadStory.category))}">${escapeHtml(leadStory.category)}</span>
            <h3>${escapeHtml(leadStory.title)}</h3>
            <p>${escapeHtml(leadStory.summary)}</p>
            <a class="dynamic-read-more" href="${escapeHtml(getStoryHref(leadStory))}">Read more</a>
            <div class="dynamic-meta">
              <span>${escapeHtml(leadStory.source)}</span>
              <span>${escapeHtml(formatDate(leadStory.date))}</span>
            </div>
          </div>
        </article>

        ${cardStories.length ? `
          <section class="dynamic-card-grid" aria-label="Featured stories">
            ${cardStories.map(renderCard).join("")}
          </section>
        ` : ""}

        ${listStories.length ? `
          <section class="dynamic-list" aria-label="More stories">
            ${listStories.map(renderListItem).join("")}
          </section>
        ` : ""}
      </section>
    `;
  }

  function renderCurrentView() {
    // Keep original homepage when filters are fully cleared.
    if (shouldRenderOriginalAllView()) {
      mainContent.innerHTML = defaultMainContentMarkup;
      applyNewsTypeBadgeClasses();
      syncHeroSlider();
      return;
    }

    renderStories();
    applyNewsTypeBadgeClasses();
    syncHeroSlider();
  }

  function setActiveCategory(nextCategory) {
    state.category = nextCategory;
    categoryLinks.forEach((link) => {
      link.classList.toggle("active", link.dataset.category === nextCategory);
    });
    renderCurrentView();
  }

  // UI bindings for category links and live search input.
  categoryLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const nextCategory = link.dataset.category || "All";
      setActiveCategory(nextCategory);
    });
  });

  searchInput.addEventListener("input", () => {
    state.query = searchInput.value.trim();
    renderCurrentView();
  });

  searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      state.query = searchInput.value.trim();
      renderCurrentView();
    }
  });

  const initialQuery = searchInput.value.trim();
  if (initialQuery) {
    state.query = initialQuery;
    renderCurrentView();
  } else {
    applyNewsTypeBadgeClasses();
  }
})();
