(function () {
var form = document.getElementById("typhoons-mailing-list");
var message = form.querySelector('[role="status"]');
var button = form.querySelector('button[type="submit"]');

form.addEventListener("submit", async function (event) {
  event.preventDefault();
  var endpoint;
  try {
    endpoint = new URL(form.dataset.endpoint);
    if (endpoint.protocol !== "https:") throw new Error("HTTPS required");
  } catch (error) {
    message.textContent = "The signup form is not configured. Please contact the team.";
    return;
  }

  button.disabled = true;
  message.textContent = "Submitting...";
  try {
    var response = await fetch(endpoint.href, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: form.elements.email.value,
        consent: form.elements.consent.checked
      })
    });
    var result = await response.json();
    if (!response.ok || result.ok !== true) {
      message.textContent = "Signup could not be completed. Please try again or contact the team.";
      return;
    }
    message.textContent = "Thank you! Your email is on the mailing list.";
    form.reset();
  } catch (error) {
    message.textContent = "Could not confirm your signup. Please try again or contact the team.";
  } finally {
    button.disabled = false;
  }
});
}());
