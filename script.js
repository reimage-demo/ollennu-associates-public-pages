const slides = [...document.querySelectorAll(".slide")];
slides.forEach((slide, index) => {
  const quote = slide.querySelector("blockquote");
  const paragraphs = [...quote.querySelectorAll("p")];
  if (paragraphs.length <= 2) return;

  const continuation = document.createElement("div");
  continuation.id = "review-continuation-" + (index + 1);
  continuation.className = "review-continuation";
  continuation.hidden = true;
  continuation.append(...paragraphs.slice(2));
  quote.append(continuation);

  const ellipsis = document.createElement("span");
  ellipsis.textContent = " …";
  ellipsis.setAttribute("aria-hidden", "true");
  paragraphs[1].append(ellipsis);

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "review-toggle";
  toggle.textContent = "Read full review";
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-controls", continuation.id);
  quote.after(toggle);
  toggle.addEventListener("click", () => {
    const expanding = continuation.hidden;
    continuation.hidden = !expanding;
    ellipsis.hidden = expanding;
    toggle.setAttribute("aria-expanded", String(expanding));
    toggle.textContent = expanding ? "Show less" : "Read full review";
  });
});

let current = 0;
for (const control of document.querySelectorAll("[data-step]")) {
  control.onclick = () => {
    slides[current].hidden = true;
    current =
      (current + Number(control.dataset.step) + slides.length) % slides.length;
    slides[current].hidden = false;
    document.querySelector("#counter").textContent =
      current + 1 + " of " + slides.length;
  };
}
const banner = document.querySelector("#cookie-settings");
try {
  banner.hidden = !!localStorage.getItem("ollennu-cookie-choice");
} catch {
  banner.hidden = false;
}
let returnTo;
for (const link of document.querySelectorAll('a[href="#cookie-settings"]')) {
  link.onclick = (event) => {
    event.preventDefault();
    returnTo = link;
    banner.hidden = false;
    banner.querySelector("button").focus();
  };
}
for (const button of banner.querySelectorAll("button"))
  button.onclick = () => {
    try {
      localStorage.setItem("ollennu-cookie-choice", button.dataset.choice);
    } catch {}
    banner.hidden = true;
    returnTo?.focus();
  };
if (
  "IntersectionObserver" in window &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const e of entries)
        if (e.isIntersecting) {
          e.target.classList.add("shown");
          observer.unobserve(e.target);
        }
    },
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
  );
  for (const el of document.querySelectorAll(".reveal"))
    if (el.getBoundingClientRect().top > innerHeight) {
      el.classList.add("pending-reveal");
      observer.observe(el);
    }
}
const legacy = {
  ".new4792091": "about.html",
  ".new5478210": "services.html",
  ".new10834329": "index.html#reviews",
  ".new2693100": "faq.html",
  ".new5373141": "contact.html",
  ".new2394587": "consultation.html",
  ".new2153808": "about.html#interviews",
};
function followLegacy() {
  const target = legacy[location.hash.slice(1)];
  if (target) location.replace(target);
}
followLegacy();
addEventListener("hashchange", followLegacy);
function setupTopicPicker(intake) {
  const select = intake.elements.topic;
  const dialog = document.querySelector("#topic-dialog");
  if (!dialog || typeof dialog.showModal !== "function") return;
  const trigger = document.querySelector("#topic-trigger");
  const list = document.querySelector("#topic-options");
  const error = document.querySelector("#topic-error");
  const label = document.querySelector("#topic-label");
  const buttons = [...select.options].filter(option => option.value).map(option => {
    const button = document.createElement("button");
    button.type = "button";
    button.role = "option";
    button.textContent = option.text;
    button.value = option.value;
    button.addEventListener("click", () => {
      select.value = option.value;
      select.dispatchEvent(new Event("change", { bubbles: true }));
      dialog.close();
    });
    list.append(button);
    return button;
  });
  function sync() {
    document.querySelector("#topic-value").textContent = select.selectedOptions[0].text;
    for (const button of buttons) button.setAttribute("aria-selected", String(button.value === select.value));
    if (select.value) {
      error.hidden = true;
      trigger.removeAttribute("aria-invalid");
    }
  }
  function position() {
    const rect = trigger.getBoundingClientRect();
    const height = window.visualViewport?.height || innerHeight;
    const below = height - rect.bottom - 12;
    const above = rect.top - 12;
    const sheet = matchMedia("(max-width: 700px)").matches || Math.max(above, below) < 165;
    dialog.classList.toggle("sheet", sheet);
    dialog.removeAttribute("style");
    if (sheet) return;
    dialog.style.width = rect.width + "px";
    dialog.style.left = Math.max(8,Math.min(rect.left,innerWidth - rect.width - 8)) + "px";
    const flip = below < Math.min(list.scrollHeight + 12, 400) && above > below;
    dialog.style.maxHeight = Math.min(400,flip ? above : below) + "px";
    if (flip) dialog.style.bottom = innerHeight - rect.top + 4 + "px";
    else dialog.style.top = rect.bottom + 4 + "px";
  }
  trigger.addEventListener("click", () => {
    dialog.showModal();
    position();
    trigger.setAttribute("aria-expanded","true");
    (buttons.find(button => button.value === select.value) || buttons[0]).focus();
  });
  dialog.addEventListener("close", () => {
    trigger.setAttribute("aria-expanded","false");
    trigger.focus({preventScroll:true});
  });
  document.querySelector("#topic-close").onclick = () => dialog.close();
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  list.addEventListener("keydown", event => {
    const i = buttons.indexOf(document.activeElement);
    let next;
    if (event.key === "ArrowDown") next = (i + 1) % buttons.length;
    else if (event.key === "ArrowUp") next = (i + buttons.length - 1) % buttons.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = buttons.length - 1;
    else if (/^[a-z]$/i.test(event.key)) next = buttons.findIndex(b => b.value.toLowerCase().startsWith(event.key.toLowerCase()));
    else return;
    event.preventDefault();
    buttons[next]?.focus();
  });
  const reposition = () => { if (dialog.open) position(); };
  window.addEventListener("resize", reposition);
  window.visualViewport?.addEventListener("resize", reposition);
  select.addEventListener("change", sync);
  select.addEventListener("invalid", event => {
    event.preventDefault();
    error.hidden = false;
    trigger.setAttribute("aria-invalid","true");
    trigger.focus();
  });
  label.htmlFor = trigger.id;
  trigger.setAttribute("aria-describedby",error.id);
  select.hidden = true;
  trigger.hidden = false;
  sync();
}

const intake = document.querySelector("#intake");
if (intake) {
  const token = crypto.randomUUID();
  const story = document.querySelector("#story-step");
  const contact = document.querySelector("#contact-step");
  const back = document.querySelector("#story-back");
  const status = intake.querySelector("output");
  const { summary, email, phone, preferredContact } = intake.elements;
  setupTopicPicker(intake);
  intake.noValidate = true;
  intake.hidden = false;

  function updateContactFields() {
    const byEmail = preferredContact.value === "email";
    const byPhone = ["text", "phone"].includes(preferredContact.value);
    email.required = byEmail;
    phone.required = byPhone;
    document.querySelector("#email-label").textContent =
      byEmail ? "Email address (required)" : "Email address";
    document.querySelector("#phone-label").textContent =
      preferredContact.value === "text" ? "Mobile number (required)" : byPhone ? "Phone number (required)" : "Phone number";
    phone.setCustomValidity(
      (phone.value && !/^[+0-9().\s-]+$/.test(phone.value)) ||
        (phone.value && phone.value.replace(/\D/g, "").length < 7)
        ? "Enter a phone number with its area code."
        : "",
    );
  }
  contact.addEventListener("input", updateContactFields);
  updateContactFields();

  function showContact(open) {
    story.hidden = open;
    contact.hidden = !open;
    status.textContent = "";
    (open ? contact : story).querySelector("h2").focus();
  }
  back.addEventListener("click", () => showContact(false));
  intake.addEventListener("submit", async (event) => {
    event.preventDefault();
    summary.setCustomValidity(
      summary.value.trim() ? "" : "Describe your situation in a few words.",
    );
    const active = contact.hidden ? story : contact;
    if (active.querySelector('[type="submit"]').disabled) return;
    if (active === contact) updateContactFields();
    for (const control of active.querySelectorAll("input,select,textarea")) {
      if (!control.reportValidity()) return;
    }
    if (active === story) {
      showContact(true);
      return;
    }
    const submit = contact.querySelector('[type="submit"]');
    if (submit.disabled) return;
    submit.disabled = back.disabled = true;
    status.textContent = "Sending your request…";
    try {
      const response = await fetch(window.OLLENNU_API + "/consultations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...Object.fromEntries(new FormData(intake)),
          token,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.receipt) throw new Error();
      location.assign("thank-you/#" + encodeURIComponent(result.receipt));
    } catch {
      status.textContent =
        "Your request could not be confirmed. Please try again.";
      submit.disabled = back.disabled = false;
    }
  });
}
const receipt = document.querySelector("#receipt");
if (receipt && /^[a-z0-9]{20,50}$/.test(location.hash.slice(1)))
  receipt.textContent =
    "Request received. Your reference is " + location.hash.slice(1) + ".";
