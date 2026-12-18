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

    var widgetContainer = container.querySelector("#typhoons-turnstile");
    var widgetId;
    var turnstileToken = "";

    function renderTurnstile() {
      try {
        widgetContainer.style.textAlign = "center";
        widgetId = window.turnstile.render(widgetContainer, {
          sitekey: "0x4AAAAAAG1ANKYY0FLdO9i2",
          action: "signup",
          size: "compact",
          theme: "light",
          callback: function (token) { turnstileToken = token; },
          "expired-callback": function () { turnstileToken = ""; },
          "error-callback": function () {
            turnstileToken = "";
            message.textContent = "Verification could not be completed. Please try again.";
          }
        });
      } catch (error) {
        console.error("Could not initialize Turnstile:", error);
        message.textContent = "Verification could not be loaded. Please reload the page.";
      }
    }

    if (!widgetContainer) {
      message.textContent = "Verification is not configured. Please contact the team.";
      console.error("Mailing list verification container is missing.");
    } else if (window.turnstile) {
      renderTurnstile();
    } else {
      var turnstileScript = document.createElement("script");
      turnstileScript.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      turnstileScript.onload = renderTurnstile;
      turnstileScript.onerror = function () {
        message.textContent = "Verification could not be loaded. Please reload the page.";
        console.error("Could not load Turnstile.");
      };
      document.head.appendChild(turnstileScript);
    }

    async function submit(event) {
      event.preventDefault();
      if (button.disabled) return;
      if (!email.reportValidity() || !consent.reportValidity()) return;
      if (!turnstileToken) {
        message.textContent = "Please complete the verification before signing up.";
        return;
      }

      button.disabled = true;
      message.textContent = "Submitting...";
      try {
        var response = await fetch(endpoint.href, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.value, consent: consent.checked, turnstileToken: turnstileToken })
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
        turnstileToken = "";
        if (widgetId !== undefined) {
          try {
            window.turnstile.reset(widgetId);
          } catch (error) {
            console.error("Could not reset Turnstile:", error);
            message.textContent += " Please reload the page before trying again.";
          }
        }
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

      var privacyParent = privacyModal.parentNode;
      var privacyNextSibling = privacyModal.nextSibling;

      function closePrivacy() {
        privacyModal.hidden = true;
        if (privacyModal.hasAttribute("data-center-on-form")) {
          window.removeEventListener("resize", centerPrivacy);
          window.removeEventListener("scroll", centerPrivacy, true);
          privacyParent.insertBefore(privacyModal, privacyNextSibling);
        }
        privacyLink.focus();
      }

      function centerPrivacy() {
        var card = privacyModal.firstElementChild;
        var formRect = container.getBoundingClientRect();
        var modalRect = privacyModal.getBoundingClientRect();
        var cardWidth = card.getBoundingClientRect().width;
        var modalStyle = window.getComputedStyle(privacyModal);
        var paddingLeft = parseFloat(modalStyle.paddingLeft);
        var paddingRight = parseFloat(modalStyle.paddingRight);
        var left = formRect.left + formRect.width / 2 - modalRect.left - cardWidth / 2;
        left = Math.max(paddingLeft, Math.min(left, modalRect.width - paddingRight - cardWidth));
        card.style.marginLeft = (left - paddingLeft) + "px";
      }

      privacyLink.addEventListener("click", function (event) {
        event.preventDefault();
        if (privacyModal.hasAttribute("data-center-on-form")) {
          var formStyle = window.getComputedStyle(container);
          privacyModal.style.fontFamily = formStyle.fontFamily;
          privacyModal.style.fontSize = formStyle.fontSize;
          document.body.appendChild(privacyModal);
        }
        privacyModal.hidden = false;
        if (privacyModal.hasAttribute("data-center-on-form")) {
          centerPrivacy();
          window.addEventListener("resize", centerPrivacy);
          window.addEventListener("scroll", centerPrivacy, true);
        }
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
