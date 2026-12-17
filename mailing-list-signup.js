(function () {
  function initialize() {
    var email = document.getElementById("typhoons-mailing-email");
    if (!email || email.dataset.mailingListBound === "true") return;

    var container = email.closest("#typhoons-mailing-list") || email.closest(".snippet_main");
    if (!container) {
      console.error("Mailing list signup container not found.");
      return;
    }

    var consent = container.querySelector('input[name="consent"]');
    var button = container.querySelector('button[type="submit"], button[type="button"]');
    var message = container.querySelector('[role="status"]');
    if (!consent || !button || !message) {
      console.error("Mailing list signup controls are missing.");
      return;
    }

    var endpoint;
    try {
      endpoint = new URL(container.dataset.endpoint || "https://bridge.cedarparktyphoons.org/");
      if (endpoint.protocol !== "https:") throw new Error("HTTPS required");
    } catch (error) {
      message.textContent = "The signup form is not configured. Please contact the team.";
      console.error("Invalid mailing list endpoint.");
      return;
    }
    email.dataset.mailingListBound = "true";
    button.type = "button";

    async function submit(event) {
      event.preventDefault();
      if (button.disabled) return;
      if (!email.reportValidity() || !consent.reportValidity()) return;

      button.disabled = true;
      message.textContent = "Submitting...";
      try {
        var response = await fetch(endpoint.href, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.value, consent: consent.checked })
        });
        var result = await response.json();
        if (!response.ok || result.ok !== true) {
          message.textContent = "Signup could not be completed. Please try again or contact the team.";
          return;
        }
        message.textContent = "Thank you! Your email is on the mailing list.";
        email.value = "";
        consent.checked = false;
      } catch (error) {
        message.textContent = "Could not confirm your signup. Please try again or contact the team.";
      } finally {
        button.disabled = false;
      }
    }

    button.addEventListener("click", submit);
    email.addEventListener("keydown", function (event) {
      if (event.key === "Enter" && !event.isComposing) {
        event.preventDefault();
        button.click();
      }
    });
    if (container.tagName === "FORM") container.addEventListener("submit", submit);

    var privacyLink = container.querySelector("#typhoons-privacy-link");
    var privacyModal = container.querySelector("#typhoons-privacy-notice");
    if (privacyLink || privacyModal) {
      var closeButton = privacyModal && privacyModal.querySelector("#typhoons-privacy-close");
      if (!privacyLink || !privacyModal || !closeButton) {
        console.error("Mailing list privacy notice controls are missing.");
        return;
      }

      function closePrivacy() {
        privacyModal.hidden = true;
        privacyLink.focus();
      }

      privacyLink.addEventListener("click", function (event) {
        event.preventDefault();
        privacyModal.hidden = false;
        closeButton.focus();
      });
      closeButton.addEventListener("click", closePrivacy);
      privacyModal.addEventListener("click", function (event) {
        if (event.target === privacyModal) closePrivacy();
      });
      privacyModal.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
          event.preventDefault();
          closePrivacy();
        } else if (event.key === "Tab") {
          var focusable = privacyModal.querySelectorAll('a[href], button:not([disabled])');
          var first = focusable[0];
          var last = focusable[focusable.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize, { once: true });
  } else {
    initialize();
  }
}());
