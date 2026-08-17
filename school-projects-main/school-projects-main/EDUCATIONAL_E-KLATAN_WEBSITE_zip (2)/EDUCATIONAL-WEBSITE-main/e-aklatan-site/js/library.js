// Library page: search, filter, and render book cards
(function () {
  var query = "";
  var category = "All";

  var filtersEl, listEl, emptyEl, searchInput;

  function renderFilters() {
    filtersEl.innerHTML = CATEGORIES.map(function (c) {
      return '<button class="pill' + (c === category ? " active" : "") + '" data-cat="' + c + '">' + c + "</button>";
    }).join("");
    filtersEl.querySelectorAll("button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        category = btn.dataset.cat;
        renderFilters();
        renderBooks();
      });
    });
  }

  function renderBooks() {
    var filtered = BOOKS.filter(function (b) {
      var matchesCat = category === "All" || b.category === category;
      var matchesQuery = b.title.toLowerCase().indexOf(query.toLowerCase()) !== -1;
      return matchesCat && matchesQuery;
    });

    emptyEl.hidden = filtered.length !== 0;
    listEl.hidden = filtered.length === 0;

    listEl.innerHTML = filtered
      .map(function (book) {
        return (
          '<li>' +
          '<article class="book-card">' +
          '<div class="book-cover" style="background-image:' + book.cover + '">' +
          "<span>" + book.emoji + "</span>" +
          "</div>" +
          '<div class="book-body">' +
          '<div class="book-meta">' +
          '<span class="book-tag">' + book.category + "</span>" +
          '<span class="book-level">' + book.level + "</span>" +
          "</div>" +
          "<h2>" + book.title + "</h2>" +
          '<p class="desc">' + book.description + "</p>" +
          '<a href="reader.html?book=' + book.id + '" class="btn btn-primary">' + ICONS.bookOpen + " Read Book</a>" +
          "</div>" +
          "</article>" +
          "</li>"
        );
      })
      .join("");
  }

  function init() {
    var iconSearch = document.getElementById("icon-search");
    if (iconSearch) {
      iconSearch.innerHTML = ICONS.search;
      iconSearch.style.cssText =
        "position:absolute;left:0.75rem;top:50%;transform:translateY(-50%);color:var(--muted-foreground);";
    }

    filtersEl = document.getElementById("category-filters");
    listEl = document.getElementById("book-list");
    emptyEl = document.getElementById("empty-state");
    searchInput = document.getElementById("search-input");

    if (!filtersEl || !listEl) return;

    searchInput.addEventListener("input", function (e) {
      query = e.target.value;
      renderBooks();
    });

    renderFilters();
    renderBooks();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
