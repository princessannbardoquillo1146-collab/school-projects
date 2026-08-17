// Renders the shared site header/footer into any page that includes
// <div id="site-header"></div> and <div id="site-footer"></div>.
// Includes responsive hamburger menu for mobile.
(function () {
  var NAV_LINKS = [
    { href: "index.html", label: "Home" },
    { href: "library.html", label: "Library" },
    { href: "videos.html", label: "Videos" },
    { href: "about.html", label: "About" },
    { href: "reader.html", label: "Reader" },
  ];

  function currentPage() {
    var path = window.location.pathname.split("/").pop();
    return path === "" ? "index.html" : path;
  }

  function renderHeader() {
    var el = document.getElementById("site-header");
    if (!el) return;
    var current = currentPage();
    var links = NAV_LINKS.map(function (l) {
      var isActive = l.href === current;
      return '<li><a href="' + l.href + '" class="' + (isActive ? "active" : "") + '">' + l.label + "</a></li>";
    }).join("");

    el.innerHTML =
      '<header class="site-header">' +
      '<nav class="site-nav" aria-label="Main navigation">' +
      '<a href="index.html" class="brand" aria-label="E-Aklatan Home">' +
      '<span class="brand-mark">' + ICONS.bookOpen + "</span>" +
      '<span>E-<span class="brand-accent">Aklatan</span></span>' +
      "</a>" +
      '<button class="nav-toggle" id="nav-toggle" aria-label="Toggle navigation menu" aria-expanded="false" aria-controls="nav-menu">' +
      '<span class="nav-toggle-bar"></span>' +
      '<span class="nav-toggle-bar"></span>' +
      '<span class="nav-toggle-bar"></span>' +
      "</button>" +
      '<ul class="nav-links" id="nav-menu" role="menubar">' + links + "</ul>" +
      "</nav>" +
      "</header>";

    // Hamburger toggle
    var toggle = document.getElementById("nav-toggle");
    var menu = document.getElementById("nav-menu");
    if (toggle && menu) {
      toggle.addEventListener("click", function () {
        var expanded = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", String(!expanded));
        menu.classList.toggle("open");
        toggle.classList.toggle("active");
      });

      // Close menu when a link is clicked
      menu.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
          toggle.setAttribute("aria-expanded", "false");
          menu.classList.remove("open");
          toggle.classList.remove("active");
        });
      });

      // Close menu on Escape
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && menu.classList.contains("open")) {
          toggle.setAttribute("aria-expanded", "false");
          menu.classList.remove("open");
          toggle.classList.remove("active");
          toggle.focus();
        }
      });
    }
  }

  function renderFooter() {
    var el = document.getElementById("site-footer");
    if (!el) return;
    el.innerHTML =
      '<footer class="site-footer">' +
      '<div class="container">' +
      "<p>E-Aklatan \u2014 Free Books for Kids \uD83D\uDCDA</p>" +
      "<p>\u00A9 " + new Date().getFullYear() + " E-Aklatan. Made with love for young readers.</p>" +
      "</div>" +
      "</footer>";
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderHeader();
    renderFooter();
  });
})();
