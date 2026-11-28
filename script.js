/* =========================================================
   Mubin Al-Manaf — portfolio interactions
   Vanilla JS, no dependencies. Respects reduced-motion.
   ========================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- footer year ---- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---- nav: scrolled state ---- */
  var nav = document.getElementById("nav");
  var onScroll = function () {
    if (window.scrollY > 24) nav.classList.add("is-scrolled");
    else nav.classList.remove("is-scrolled");
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---- mobile menu toggle ---- */
  var toggle = document.getElementById("navToggle");
  var mobileMenu = document.getElementById("mobileMenu");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    mobileMenu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
      });
    });
  }

  /* ---- scroll reveals ---- */
  var revealEls = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach(function (el) { revealObs.observe(el); });
  }

  /* ---- ledger line-item sequence (the signature reveal) ---- */
  var ledger = document.querySelector(".ledger");
  var lines = document.querySelectorAll("[data-line]");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    lines.forEach(function (el) { el.classList.add("is-visible"); });
  } else if (ledger) {
    var ledgerObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          lines.forEach(function (el, i) {
            setTimeout(function () { el.classList.add("is-visible"); }, 220 + i * 150);
          });
          ledgerObs.disconnect();
        }
      });
    }, { threshold: 0.4 });
    ledgerObs.observe(ledger);
  }

  /* ---- active nav link ---- */
  var sections = document.querySelectorAll("main section[id]");
  var navLinks = document.querySelectorAll(".nav__links a");
  if ("IntersectionObserver" in window && navLinks.length) {
    var linkFor = {};
    navLinks.forEach(function (a) {
      var id = a.getAttribute("href").replace("#", "");
      linkFor[id] = a;
    });
    var activeObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          navLinks.forEach(function (a) { a.classList.remove("is-active"); });
          var link = linkFor[entry.target.id];
          if (link) link.classList.add("is-active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { activeObs.observe(s); });
  }

  /* ---- nav photo: enlarged photo with a "Nice to meet you" greeting ----
     Plain clicks open the overlay; cmd/ctrl/shift/middle clicks still follow
     the link to the image, which is also the no-JS fallback. */
  var photoLinks = Array.prototype.slice.call(document.querySelectorAll(".nav__photo-link, .hero__photo-link"));
  var photoLink = photoLinks[0];
  if (photoLink) {
    var meet, meetClose, meetContact, lastFocus;
    var words = ["Hello,", "I\u2019m", "Mubin."];
    // contact section lives on the home page; reuse the photo link's path prefix
    var contactHref = photoLink.getAttribute("href").replace("Photo.jpeg", "") + "#contact";
    var seenKey = "mubin-photo-opened";
    var seen = false;
    try { seen = localStorage.getItem(seenKey) === "1"; } catch (err) {}
    var inviteLink = document.querySelector(".hero__photo-link") || photoLink;
    if (!seen) inviteLink.classList.add("is-inviting");
    var buildMeet = function () {
      meet = document.createElement("div");
      meet.className = "meet";
      meet.setAttribute("role", "dialog");
      meet.setAttribute("aria-modal", "true");
      meet.setAttribute("aria-label", "Photo of Mubin Al-Manaf");
      meet.innerHTML =
        '<figure class="meet__frame">' +
          '<img class="meet__photo" alt="Mubin Al-Manaf" src="' + photoLink.getAttribute("href") + '" />' +
          '<figcaption class="meet__hello">' +
            '<span class="meet__line">' +
              words.map(function (w, i) { return '<span class="meet__w" style="--i:' + i + '">' + w + '</span>'; }).join(" ") +
            '</span>' +
            '<span class="meet__sub">Have a look around.</span>' +
            '<span class="meet__sub meet__sub--last">If there\u2019s anything we could work on together, ' +
              '<a class="meet__contact" href="' + contactHref + '">I\u2019d love to hear from you</a>.</span>' +
          '</figcaption>' +
        '</figure>' +
        '<button class="meet__close" type="button" aria-label="Close photo">&times;</button>';
      document.body.appendChild(meet);
      meetClose = meet.querySelector(".meet__close");
      meetContact = meet.querySelector(".meet__contact");
      meet.addEventListener("click", function (e) {
        if (e.target === meet || e.target === meetClose) closeMeet(true);
      });
      // close, then let the link scroll to (or load) the contact section
      meetContact.addEventListener("click", function () { closeMeet(false); });
    };
    var openMeet = function () {
      if (!meet) buildMeet();
      inviteLink.classList.remove("is-inviting");
      try { localStorage.setItem(seenKey, "1"); } catch (err) {}
      lastFocus = document.activeElement;
      meet.classList.remove("is-open");
      void meet.offsetWidth; // restart the animation on every open
      meet.classList.add("is-open");
      document.documentElement.classList.add("meet-lock");
      meetClose.focus();
    };
    var closeMeet = function (restoreFocus) {
      meet.classList.remove("is-open");
      document.documentElement.classList.remove("meet-lock");
      if (restoreFocus && lastFocus) lastFocus.focus();
    };
    photoLinks.forEach(function (link) {
      link.addEventListener("click", function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        openMeet();
      });
    });
    document.addEventListener("keydown", function (e) {
      if (!meet || !meet.classList.contains("is-open")) return;
      if (e.key === "Escape") closeMeet(true);
      else if (e.key === "Tab") {
        // keep focus inside the overlay: alternate between close and contact link
        e.preventDefault();
        (document.activeElement === meetClose ? meetContact : meetClose).focus();
      }
    });
  }
})();
