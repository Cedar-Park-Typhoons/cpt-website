(function () {
  "use strict";

  document.addEventListener("click", function (event) {
    var target = event.target;
    if (!(target instanceof Element)) return;

    var trigger = target.closest("#mobile-admin-trigger, #mobile-nav-trigger");
    var wrapper = document.getElementById("wrapper");
    if (!trigger || !wrapper || !wrapper.contains(trigger)) return;
    var admin = trigger.id === "mobile-admin-trigger";
    if (admin && !wrapper.querySelector("#sm-admin-menu")) return;

    var closing = wrapper.classList.contains(admin ? "admin-is-open" : "nav-is-open");
    wrapper.classList.remove("nav-is-open", "admin-is-open");
    wrapper.querySelectorAll("#mobile-menu-overlay").forEach(function (overlay) {
      overlay.remove();
    });

    if (closing) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
}());
