document.addEventListener("DOMContentLoaded", () => {
  const passwordInput = document.getElementById("loginPassword");
  const passwordToggle = document.getElementById("passwordToggle");
  const loginForm = document.getElementById("loginForm");
  const feedback = document.getElementById("loginFeedback");
  const menuButton = document.getElementById("loginMenuBtn");
  const navigation = document.getElementById("loginNavigation");
  const newsletterForm = document.getElementById("loginNewsletterForm");
  const forgotPassword = document.getElementById("forgotPassword");

  // Show / hide password
  if (passwordInput && passwordToggle) {
    passwordToggle.addEventListener("click", () => {
      const isPassword = passwordInput.type === "password";
      passwordInput.type = isPassword ? "text" : "password";
      passwordToggle.innerHTML = isPassword
        ? '<i class="bi bi-eye-slash"></i>'
        : '<i class="bi bi-eye"></i>';
      passwordToggle.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
      passwordToggle.setAttribute("aria-pressed", String(isPassword));
    });
  }

  // Mobile navigation
  if (menuButton && navigation) {
    menuButton.addEventListener("click", () => {
      const isOpen = navigation.classList.toggle("mobile-nav-open");
      menuButton.setAttribute("aria-expanded", String(isOpen));
      menuButton.innerHTML = isOpen
        ? '<i class="bi bi-x-lg"></i>'
        : '<i class="bi bi-list"></i>';
    });

    navigation.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        navigation.classList.remove("mobile-nav-open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.innerHTML = '<i class="bi bi-list"></i>';
      });
    });
  }

  // Front-end form validation only.
  // Connect this submit handler to your backend/API for real authentication.
  if (loginForm) {
    loginForm.addEventListener("submit", event => {
      event.preventDefault();

      if (!loginForm.checkValidity()) {
        loginForm.reportValidity();
        return;
      }

      if (feedback) {
        feedback.textContent = "Form validated. Connect your authentication backend to sign in.";
      }
    });
  }

  if (forgotPassword) {
    forgotPassword.addEventListener("click", event => {
      event.preventDefault();
      if (feedback) {
        feedback.textContent = "Password reset needs to be connected to your authentication system.";
      }
    });
  }

  if (newsletterForm) {
    newsletterForm.addEventListener("submit", event => {
      event.preventDefault();
      if (newsletterForm.checkValidity()) {
        alert("Thank you for subscribing!");
        newsletterForm.reset();
      }
    });
  }
});
