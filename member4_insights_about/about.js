// MEMBER 4 — about page contact & feedback form handler
document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("contactForm");
  const feedback = document.getElementById("formFeedback");
  if (!form || !feedback) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const name = document.getElementById("senderName").value.trim();
    const email = document.getElementById("senderEmail").value.trim();
    const message = document.getElementById("senderMessage").value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    feedback.style.display = "block";

    if (!name || !email || !message) {
      feedback.style.color = "#f87171";
      feedback.textContent = "Please fill in all required fields (*).";
      return;
    }

    if (!emailPattern.test(email)) {
      feedback.style.color = "#f87171";
      feedback.textContent = "Please enter a valid email address.";
      return;
    }

    feedback.style.color = "#4ade80";
    feedback.textContent = `Thank you, ${name}! Your feedback has been recorded.`;
    form.reset();
  });
});
