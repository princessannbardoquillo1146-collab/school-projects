// Home page icon injection and interactions
(function () {
  function init() {
    var badge = document.getElementById("icon-sparkles-badge");
    var btnLibrary = document.getElementById("icon-btn-library");
    var btnVisit = document.getElementById("icon-btn-visit");
    var featureSparkles = document.getElementById("icon-feature-sparkles");
    var featureGrad = document.getElementById("icon-feature-grad");
    var featureHeart = document.getElementById("icon-feature-heart");

    if (badge) badge.innerHTML = ICONS.sparkles + " Free \u2022 Educational \u2022 For Kids";
    if (btnLibrary) btnLibrary.innerHTML = ICONS.bookOpen + " Explore Free Books";
    if (btnVisit) btnVisit.innerHTML = ICONS.bookOpen + " Visit the Library";
    if (featureSparkles) featureSparkles.innerHTML = ICONS.sparkles;
    if (featureGrad) featureGrad.innerHTML = ICONS.graduationCap;
    if (featureHeart) featureHeart.innerHTML = ICONS.heart;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
