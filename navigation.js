const assetRoot = new URL(".", document.currentScript.src);
const mobileMenu = window.matchMedia("(max-width: 760px)");

function createProfiles() {
  const profiles = document.createElement("nav");
  profiles.className = "profile-links";
  profiles.setAttribute("aria-label", "Practice profiles");
  const profilesByPlatform = [
    ["Facebook", "facebook-f", "https://www.facebook.com/ollennuandassociates"],
    [
      "LinkedIn",
      "linkedin",
      "https://www.linkedin.com/company/law-prime-the-ollennu-law-firm-llc/about/",
    ],
  ];
  for (const [name, file, url] of profilesByPlatform) {
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("aria-label", name);
    link.title = name;
    link.dataset.mobileHeader = "true";
    const icon = document.createElement("span");
    icon.style.maskImage = `url("${new URL("assets/social-" + file + ".svg", assetRoot)}")`;
    link.append(icon);
    profiles.append(link);
  }
  return profiles;
}

function initializeHeader(header) {
  const toggle = header.querySelector(".nav-toggle");
  const menu = header.querySelector(".primary-nav");
  const brand = header.querySelector(".brand");
  brand.setAttribute("aria-label", "Ollennu & Associates homepage");
  const profiles = createProfiles();
  header.insertBefore(profiles, header.querySelector(".phone"));

  const dialog = document.createElement("dialog");
  // Row-top coordinates in CSS pixels, measured from the visible viewport.
  const rowPositions = [
    [667, 60],
    [750, 99],
    [812, 140],
    [844, 163],
    [932, 230],
  ];
  function alignFirstMenuRow() {
    if (!dialog.open) return;
    const area = dialog.querySelector(".menu-scroll");
    const height = dialog.getBoundingClientRect().height;
    let top = rowPositions[0][1];
    for (let i = 1; i < rowPositions.length; i++) {
      const [low, start] = rowPositions[i - 1];
      const [high, end] = rowPositions[i];
      const fraction = Math.max(0, Math.min(1, (height - low) / (high - low)));
      top += fraction * (end - start);
    }
    const space = Math.max(0, top - area.getBoundingClientRect().top);
    area.style.setProperty("--menu-leading-space", space + "px");
  }
  const rowObserver = new ResizeObserver(alignFirstMenuRow);
  rowObserver.observe(dialog);
  dialog.id = "mobile-navigation";
  dialog.className = "navigation-dialog";
  dialog.setAttribute("aria-label", "Site navigation");
  toggle.setAttribute("aria-controls", dialog.id);
  dialog.innerHTML = `<div class="menu-heading">
    <button type="button" class="menu-close" aria-label="Close navigation" autofocus></button>
  </div><div class="menu-scroll"><div class="menu-content"></div></div>`;
  document.body.append(dialog);
  const heading = dialog.querySelector(".menu-heading");
  const close = heading.querySelector(".menu-close");
  const logo = brand.cloneNode(true);
  heading.prepend(logo);
  const content = dialog.querySelector(".menu-content");
  content.append(profiles.cloneNode(true));
  dialog.insertAdjacentHTML(
    "beforeend",
    '<p class="menu-credit"><span>POWERED BY</span> <a href="https://reimagebs.com" target="_blank" rel="noopener noreferrer">REIMAGE</a></p>',
  );
  header.classList.add("has-menu");

  function alignControls() {
    const rect = toggle.getBoundingClientRect();
    close.style.left = rect.left + rect.width / 2 + "px";
    close.style.top = rect.top + rect.height / 2 + "px";
    const height = header.getBoundingClientRect().height;
    document.documentElement.style.setProperty(
      "--mobile-header-height",
      height + "px",
    );
  }
  const observer = new ResizeObserver(() => {
    if (mobileMenu.matches) alignControls();
  });
  observer.observe(header);

  let scrollX, scrollY;
  function dismiss() {
    if (!dialog.open) return;
    dialog.close();
    toggle.after(menu);
    toggle.setAttribute("aria-expanded", "false");
    document.documentElement.classList.remove("navigation-locked");
    if (mobileMenu.matches) toggle.focus({ preventScroll: true });
    window.scrollTo({ left: scrollX, top: scrollY, behavior: "instant" });
  }

  toggle.addEventListener("click", () => {
    scrollX = window.scrollX;
    scrollY = window.scrollY;
    alignControls();
    content.prepend(menu);
    toggle.setAttribute("aria-expanded", "true");
    document.documentElement.classList.add("navigation-locked");
    dialog.showModal();
    alignFirstMenuRow();
    rowObserver.observe(dialog.querySelector(".menu-scroll"), {
      box: "border-box",
    });
    dialog.querySelector(".menu-scroll").scrollTop = 0;
    close.focus({ preventScroll: true });
  });
  close.addEventListener("click", dismiss);
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    dismiss();
  });
  dialog.addEventListener("click", (event) => {
    if (event.target.closest("a") && !event.target.closest(".menu-credit"))
      dismiss();
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key !== "Tab") return;
    const controls = dialog.querySelectorAll("a[href], button");
    const current = Array.from(controls).indexOf(document.activeElement);
    const next =
      (current + (event.shiftKey ? -1 : 1) + controls.length) % controls.length;
    event.preventDefault();
    controls[next].focus();
  });
  mobileMenu.addEventListener("change", () => {
    if (!mobileMenu.matches) dismiss();
  });
}

initializeHeader(document.querySelector(".site-header"));

function initializeFooter() {
  const mobile = matchMedia("(max-width: 640px)");
  const sections = document.querySelectorAll(".footer-grid section");
  function adaptGroups() {
    sections.forEach((section, index) => {
      const heading = section.querySelector("h2");
      const list = section.querySelector("ul");
      const label = heading.textContent;
      if (!mobile.matches) {
        heading.textContent = label;
        list.hidden = false;
        return;
      }
      const button = document.createElement("button");
      list.id = "footer-group-" + index;
      list.hidden = true;
      button.type = "button";
      button.textContent = label;
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-controls", list.id);
      button.addEventListener("click", () => {
        list.hidden = !list.hidden;
        button.setAttribute("aria-expanded", String(!list.hidden));
      });
      heading.replaceChildren(button);
    });
  }
  adaptGroups();
  mobile.addEventListener("change", adaptGroups);
}

initializeFooter();
