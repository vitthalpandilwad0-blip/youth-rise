(() => {
  const ORDERS_KEY = "zerox_orders";
  const MAX_FILE_SIZE = 25 * 1024 * 1024;
  const allowedExtensions = new Set(["pdf", "doc", "docx", "ppt", "pptx", "jpg", "jpeg", "png"]);
  const getOrders = () => {
    const stored = localStorage.getItem(ORDERS_KEY);
    return stored ? JSON.parse(stored) : [];
  };
  const formatBytes = (bytes) => {
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const accountLink = document.getElementById("accountLink");
  const logoutButton = document.getElementById("logoutButton");
  const accountName = document.getElementById("accountName");
  if (logoutButton) {
    logoutButton.addEventListener("click", async () => {
      logoutButton.disabled = true;
      try {
        const response = await fetch("/api/logout", {
          method: "POST",
          credentials: "same-origin",
          cache: "no-store"
        });
        if (!response.ok) throw new Error(`Logout failed with status ${response.status}.`);
        window.location.reload();
      } catch (error) {
        console.error("Could not end the Zerox session.", error);
        accountName.textContent = "Could not log out. Please try again.";
        logoutButton.disabled = false;
      }
    });
  }
  const year = document.getElementById("currentYear");
  if (year) year.textContent = String(new Date().getFullYear());

  const orderForm = document.getElementById("printOrderForm");
  if (orderForm) {
    const fileInput = document.getElementById("documentFile");
    const uploadZone = document.getElementById("uploadZone");
    const fileCard = document.getElementById("fileCard");
    const fileError = document.getElementById("fileError");
    const orderError = document.getElementById("orderError");
    const successPanel = document.getElementById("orderSuccess");
    let selectedFile = null;

    const showError = (element, message) => {
      element.textContent = message;
      element.classList.remove("hidden");
    };
    const clearFile = () => {
      selectedFile = null;
      fileInput.value = "";
      fileCard.classList.add("hidden");
      uploadZone.classList.remove("hidden");
      fileError.classList.add("hidden");
    };
    const selectFile = (file) => {
      fileError.classList.add("hidden");
      if (!file) return;
      const extension = file.name.split(".").pop().toLowerCase();
      if (!allowedExtensions.has(extension)) {
        clearFile();
        showError(fileError, "Choose a PDF, Word, PowerPoint, JPG, or PNG file.");
        return;
      }
      if (file.size > MAX_FILE_SIZE) {
        clearFile();
        showError(fileError, "This file is over 25 MB. Choose a smaller file.");
        return;
      }
      selectedFile = file;
      document.getElementById("fileName").textContent = file.name;
      document.getElementById("fileSize").textContent = formatBytes(file.size);
      document.getElementById("fileType").textContent = extension.toUpperCase().slice(0, 4);
      uploadZone.classList.add("hidden");
      fileCard.classList.remove("hidden");
    };

    fileInput.addEventListener("change", () => selectFile(fileInput.files[0]));
    document.getElementById("removeFile").addEventListener("click", clearFile);
    ["dragenter", "dragover"].forEach((eventName) => {
      uploadZone.addEventListener(eventName, (event) => {
        event.preventDefault();
        uploadZone.classList.add("is-dragging");
      });
    });
    ["dragleave", "drop"].forEach((eventName) => {
      uploadZone.addEventListener(eventName, (event) => {
        event.preventDefault();
        uploadZone.classList.remove("is-dragging");
      });
    });
    uploadZone.addEventListener("drop", (event) => selectFile(event.dataTransfer.files[0]));

    orderForm.addEventListener("submit", (event) => {
      event.preventDefault();
      orderError.classList.add("hidden");
      successPanel.classList.add("hidden");
      if (!selectedFile) {
        showError(fileError, "Choose a document before sending your request.");
        fileInput.focus();
        return;
      }
      if (!orderForm.reportValidity()) return;

      const data = new FormData(orderForm);
      const request = {
        id: `ZX-${Date.now().toString(36).toUpperCase()}`,
        fileName: selectedFile.name,
        fileSize: selectedFile.size,
        paperSize: data.get("paperSize"),
        color: data.get("color"),
        sides: data.get("sides"),
        copies: Number(data.get("copies")),
        pages: data.get("pages").trim() || "All pages",
        customerName: data.get("customerName").trim(),
        email: data.get("email").trim(),
        notes: data.get("notes").trim(),
        createdAt: new Date().toISOString(),
        status: "Request saved"
      };

      try {
        const orders = getOrders();
        orders.unshift(request);
        localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
      } catch (error) {
        console.error("Could not save the Zerox request in this browser.", error);
        showError(orderError, "We couldn’t save this request in your browser. Check your browser storage settings and try again.");
        return;
      }

      const successTitle = document.createElement("strong");
      successTitle.textContent = `Request ${request.id} saved on this device.`;
      successPanel.replaceChildren(
        successTitle,
        document.createTextNode(`We’ve recorded the details for ${request.fileName}. In this prototype, the file itself wasn’t sent to a print shop.`)
      );
      successPanel.classList.remove("hidden");
      orderForm.reset();
      clearFile();
      renderRequests(request.email);
      successPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  const renderRequests = (email) => {
    const section = document.getElementById("requestsSection");
    const list = document.getElementById("requestList");
    if (!section || !list || !email) return;
    const requests = getOrders().filter((request) => request.email.toLowerCase() === email.toLowerCase()).slice(0, 5);
    if (!requests.length) {
      section.classList.add("hidden");
      return;
    }
    list.replaceChildren();
    requests.forEach((request) => {
      const item = document.createElement("article");
      item.className = "request-item";
      const icon = document.createElement("span");
      icon.className = "request-doc";
      icon.textContent = request.fileName.split(".").pop().toUpperCase().slice(0, 4);
      const details = document.createElement("div");
      details.className = "request-details";
      const title = document.createElement("strong");
      title.textContent = request.fileName;
      const description = document.createElement("span");
      description.textContent = `${request.id} · ${request.copies} ${request.copies === 1 ? "copy" : "copies"} · ${new Date(request.createdAt).toLocaleDateString()}`;
      details.append(title, description);
      const status = document.createElement("span");
      status.className = "request-status";
      status.textContent = request.status;
      item.append(icon, details, status);
      list.append(item);
    });
    section.classList.remove("hidden");
  };

  const hydrateAccount = async () => {
    try {
      const response = await fetch("/api/session", { credentials: "same-origin", cache: "no-store" });
      if (!response.ok) throw new Error(`Session lookup failed with status ${response.status}.`);
      const result = await response.json();
      if (!result.user) return;

      const user = result.user;
      if (accountLink) {
        accountName.textContent = `Hi, ${user.name || user.email.split("@")[0]}`;
        accountLink.textContent = "My requests";
        accountLink.href = "#requestsSection";
        logoutButton.classList.remove("hidden");
        if (user.emailVerified && user.phoneVerified) {
          document.getElementById("verifiedBadge").classList.remove("hidden");
        }
      }
      const nameInput = document.getElementById("customerName");
      const emailInput = document.getElementById("customerEmail");
      const signedInNote = document.getElementById("signedInNote");
      if (nameInput && emailInput && signedInNote) {
        nameInput.value = user.name || "";
        emailInput.value = user.email || "";
        signedInNote.textContent = `Requesting as ${user.email}.`;
        signedInNote.classList.remove("hidden");
      }
      renderRequests(user.email);
    } catch (error) {
      console.error("Could not check the Zerox sign-in session.", error);
    }
  };
  void hydrateAccount();

  const googleLoginButton = document.getElementById("googleLoginButton");
  if (googleLoginButton) {
    const loginStatus = document.getElementById("loginStatus");
    const error = document.getElementById("authError");
    const googlePanel = document.getElementById("authFormPanel");
    const phonePanel = document.getElementById("phoneAuthPanel");
    const queryError = new URLSearchParams(window.location.search).get("error");
    if (queryError) {
      error.textContent = "We couldn’t verify your Google sign-in. Please try again.";
      error.classList.remove("hidden");
    }
    googleLoginButton.addEventListener("click", () => {
      window.location.assign("/auth/google/start");
    });

    fetch("/api/config", { credentials: "same-origin", cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error(`Sign-in configuration request failed with status ${response.status}.`);
        return response.json();
      })
      .then((config) => {
      if (config.signInEnabled) {
          googleLoginButton.disabled = false;
          loginStatus.textContent = "Continue with Google to sign in or create an account.";
        } else {
        const missing = [];
        if (!config.googleSignInEnabled) missing.push("Google sign-in");
        if (!config.phoneVerificationEnabled) missing.push("SMS verification");
        loginStatus.textContent = `${missing.join(" and ")} must be configured by the site administrator.`;
        }
      })
      .catch((fetchError) => {
        console.error("Could not load Google sign-in configuration.", fetchError);
        loginStatus.textContent = "Sign-in is unavailable right now. Please try again later.";
      });

  if (new URLSearchParams(window.location.search).get("step") === "phone") {
    googlePanel.classList.add("hidden");
    phonePanel.classList.remove("hidden");
    const phoneStatus = document.getElementById("phoneStatus");
    const phoneError = document.getElementById("phoneError");
    const phoneField = document.getElementById("phoneField");
    const phoneInput = document.getElementById("phoneNumber");
    const destination = document.getElementById("phoneDestination");
    const verifiedAccount = document.getElementById("verifiedGoogleEmail");
    const verifiedEmail = document.getElementById("verifiedEmail");
    const sendButton = document.getElementById("sendOtpButton");
    const otpEntry = document.getElementById("otpEntry");
    const codeInput = document.getElementById("otpCode");
    const verifyButton = document.getElementById("verifyOtpButton");
    let existingPhone = false;

    const showPhoneError = (message) => {
      phoneError.textContent = message;
      phoneError.classList.remove("hidden");
    };
    const sendCode = async () => {
      phoneError.classList.add("hidden");
      sendButton.disabled = true;
      phoneStatus.textContent = "Sending your verification code…";
      try {
        const response = await fetch("/api/phone/send", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(existingPhone ? {} : { phoneNumber: phoneInput.value.trim() })
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Could not send the SMS code.");
        phoneStatus.textContent = `A one-time code was sent to ${result.maskedPhone}.`;
        otpEntry.classList.remove("hidden");
        sendButton.innerHTML = "Send another code <span aria-hidden=\"true\">→</span>";
        codeInput.focus();
      } catch (sendError) {
        showPhoneError(sendError.message);
        phoneStatus.textContent = "";
      } finally {
        sendButton.disabled = false;
      }
    };
    sendButton.addEventListener("click", sendCode);
    verifyButton.addEventListener("click", async () => {
      phoneError.classList.add("hidden");
      verifyButton.disabled = true;
      phoneStatus.textContent = "Checking your code…";
      try {
        const response = await fetch("/api/phone/verify", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            code: codeInput.value.trim(),
            ...(existingPhone ? {} : { phoneNumber: phoneInput.value.trim() })
          })
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "That code could not be verified.");
        window.location.assign("/index.html");
      } catch (verifyError) {
        showPhoneError(verifyError.message);
        phoneStatus.textContent = "";
      } finally {
        verifyButton.disabled = false;
      }
    });

    fetch("/api/phone/status", { credentials: "same-origin", cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Your sign-in has expired.");
        verifiedEmail.textContent = result.email;
        verifiedAccount.classList.remove("hidden");
        existingPhone = result.hasPhoneNumber;
        if (existingPhone) {
          phoneField.classList.add("hidden");
          destination.textContent = `We’ll send a sign-in code to ${result.maskedPhone}.`;
          destination.classList.remove("hidden");
        } else {
          phoneInput.required = true;
        }
        sendButton.disabled = false;
        phoneStatus.textContent = existingPhone
          ? "Enter the code sent to your verified phone."
          : "Add a phone number to secure your account with SMS verification.";
      })
      .catch((statusError) => {
        phoneStatus.textContent = "";
        showPhoneError(statusError.message);
      });
  }
  }
})();
