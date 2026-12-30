// Interactive functionality for Dr Suminda Premarathna Multi-Page Website
// WhatsApp-only appointment & inquiry coordination via Ms. Harshi Francis (071 668 6020)

if (window.location.protocol.startsWith('http') && window.location.pathname.endsWith('.html')) {
  const cleanPath =
    window.location.pathname === '/index.html'
      ? '/'
      : window.location.pathname.slice(0, -5);
  window.history.replaceState(null, '', cleanPath + window.location.search + window.location.hash);
}

document.addEventListener('DOMContentLoaded', () => {
  const WHATSAPP_NUMBER = '94716686020';

  function trackEvent(eventName, params = {}) {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, {
        page_path: window.location.pathname,
        ...params,
      });
    }
  }

  // Track direct WhatsApp, phone call, and social clicks for GA4
  document.addEventListener('click', (e) => {
    const waLink = e.target.closest('a[href*="wa.me/"]');
    if (waLink) {
      trackEvent('whatsapp_click', {
        link_text: waLink.textContent.trim().slice(0, 80) || waLink.getAttribute('aria-label') || 'WhatsApp',
      });
      return;
    }

    const telLink = e.target.closest('a[href^="tel:"]');
    if (telLink) {
      trackEvent('phone_call_click', {
        phone_number: telLink.getAttribute('href').replace('tel:', ''),
      });
      return;
    }

    const socialLink = e.target.closest('.footer-social-link');
    if (socialLink) {
      trackEvent('social_link_click', {
        platform: socialLink.getAttribute('aria-label') || socialLink.href,
      });
    }
  });

  // 1. Mobile Navigation Drawer Toggle
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', String(isOpen));
    });

    mobileDrawer.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 2. Service & Condition Live Search Filter
  const searchInput = document.getElementById('serviceSearchInput');
  const categories = document.querySelectorAll('.service-category');
  const noResultsMsg = document.getElementById('noServiceResults');

  if (searchInput && categories.length > 0) {
    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.trim().toLowerCase();
      let anyVisibleCategory = false;

      categories.forEach((cat) => {
        const headingText = cat.querySelector('h3')?.textContent.toLowerCase() || '';
        const items = cat.querySelectorAll('li');
        let catHasMatch = false;

        if (!query || headingText.includes(query)) {
          items.forEach((li) => li.classList.remove('hidden-item'));
          catHasMatch = true;
        } else {
          items.forEach((li) => {
            const matches = li.textContent.toLowerCase().includes(query);
            li.classList.toggle('hidden-item', !matches);
            if (matches) catHasMatch = true;
          });
        }

        cat.classList.toggle('hidden-category', !catHasMatch);
        if (catHasMatch) anyVisibleCategory = true;
      });

      if (noResultsMsg) {
        noResultsMsg.style.display = anyVisibleCategory ? 'none' : 'block';
      }
    });
  }

  // 3. FAQ Accordion
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const btn = item.querySelector('.faq-question');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      faqItems.forEach((other) => {
        other.classList.remove('open');
        other.querySelector('.faq-question')?.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // 4. WhatsApp Appointment Modal
  const modal = document.getElementById('appointmentModal');
  const modalClose = document.getElementById('modalClose');
  const serviceSelect = document.getElementById('patientService');
  const hospitalSelect = document.getElementById('patientHospital');
  const openModalTriggers = document.querySelectorAll('[data-open-booking]');
  const bookingForm = document.getElementById('whatsappBookingForm');

  function openModal(preselectedService, preselectedHospital) {
    if (!modal) return;
    if (preselectedService && serviceSelect) {
      const optionMatch = Array.from(serviceSelect.options).find(
        (opt) => opt.value.toLowerCase() === preselectedService.toLowerCase()
      );
      if (optionMatch) {
        serviceSelect.value = optionMatch.value;
      }
    }
    if (preselectedHospital && hospitalSelect) {
      const hospMatch = Array.from(hospitalSelect.options).find(
        (opt) => opt.value.toLowerCase() === preselectedHospital.toLowerCase()
      );
      if (hospMatch) {
        hospitalSelect.value = hospMatch.value;
      }
    }
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.getElementById('patientName')?.focus();
    trackEvent('booking_modal_open', {
      service: preselectedService || 'general',
      hospital: preselectedHospital || 'any',
    });
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open-booking]');
    if (!trigger) return;
    e.preventDefault();
    const svc = trigger.getAttribute('data-service') || '';
    const hosp = trigger.getAttribute('data-hospital') || '';
    openModal(svc, hosp);
  });

  modalClose?.addEventListener('click', closeModal);

  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal?.classList.contains('open')) {
      closeModal();
    }
  });

  function sendToWhatsApp(lines) {
    const encoded = encodeURIComponent(lines.join('\n'));
    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  }

  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('patientName').value.trim();
      const phone = document.getElementById('patientPhone').value.trim();
      const service = document.getElementById('patientService').value;
      const hospital = hospitalSelect ? hospitalSelect.value : 'Any Colombo Private Hospital';
      const notes = document.getElementById('patientNotes').value.trim();

      const lines = [
        'Hello Ms Harshi Francis,',
        'I would like to request an appointment with Dr Suminda Premarathna.',
        '',
        `*Patient Name:* ${name}`,
        `*Contact Number:* ${phone}`,
        `*Service / Concern:* ${service}`,
        `*Preferred Hospital:* ${hospital}`,
      ];
      if (notes) lines.push(`*Preferred Day / Notes:* ${notes}`);

      trackEvent('booking_form_submit', { service, hospital });
      sendToWhatsApp(lines);
      closeModal();
    });
  }

  // 5. Inline WhatsApp Enquiry Form (Homepage & Contact Page — Zero Email)
  document.querySelectorAll('.js-whatsapp-enquiry').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.querySelector('[name="name"]')?.value.trim() || '';
      const phone = form.querySelector('[name="phone"]')?.value.trim() || '';
      const hospital = form.querySelector('[name="hospital"]')?.value.trim() || '';
      const subject = form.querySelector('[name="subject"]')?.value.trim() || 'General Enquiry';
      const message = form.querySelector('[name="message"]')?.value.trim() || '';

      const lines = [
        'Hello Ms Harshi Francis,',
        'I have an enquiry regarding Dr Suminda Premarathna’s practice.',
        '',
        `*Name:* ${name}`,
        `*Phone:* ${phone}`,
      ];
      if (hospital) lines.push(`*Preferred Hospital:* ${hospital}`);
      lines.push(`*Subject:* ${subject}`, `*Message:* ${message}`);

      trackEvent('whatsapp_enquiry_submit', {
        subject,
        hospital: hospital || 'unspecified',
      });
      sendToWhatsApp(lines);
    });
  });

  // 6. Auto-Synced YouTube Video Carousel & Click-to-Play Theater Modal (about.html)
  const videoTrack = document.getElementById('videoCarouselTrack');
  if (videoTrack) {
    const CHANNEL_ID = 'UCCKds-xekAXkRuDcV70aTJA';
    const prevBtn = document.getElementById('videoPrevBtn');
    const nextBtn = document.getElementById('videoNextBtn');
    const dotsWrap = document.getElementById('videoDots');
    const videoModal = document.getElementById('videoPlayerModal');
    const videoFrame = document.getElementById('videoPlayerIframe');
    const videoModalTitle = document.getElementById('videoModalTitle');
    const videoExternalLink = document.getElementById('videoExternalLink');
    const videoModalClose = document.getElementById('videoModalClose');

    let currentIndex = 0;
    let videosList = [];
    let touchStartX = 0;

    function parseInitialVideos() {
      return Array.from(videoTrack.querySelectorAll('.video-card')).map((card) => ({
        id: card.getAttribute('data-video-id') || '',
        title: card.getAttribute('data-video-title') || '',
        published: card.getAttribute('data-video-date') || '',
        thumb: card.querySelector('img')?.getAttribute('src') || '',
      })).filter((v) => v.id);
    }

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function formatDisplayDate(isoDate) {
      if (!isoDate) return 'YouTube Talk';
      const parsed = new Date(isoDate);
      if (Number.isNaN(parsed.getTime())) return isoDate;
      return parsed.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    }

    function perViewCount() {
      if (window.innerWidth <= 640) return 1;
      if (window.innerWidth <= 980) return 2;
      return 3;
    }

    function maxStartIndex() {
      return Math.max(0, videosList.length - perViewCount());
    }

    function renderDots() {
      if (!dotsWrap) return;
      const pages = Math.max(1, maxStartIndex() + 1);
      dotsWrap.innerHTML = '';
      for (let i = 0; i < pages; i += 1) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'video-dot' + (i === currentIndex ? ' active' : '');
        dot.setAttribute('aria-label', `Show video group ${i + 1}`);
        dot.addEventListener('click', () => {
          currentIndex = i;
          updateCarouselPosition();
        });
        dotsWrap.appendChild(dot);
      }
    }

    function updateCarouselPosition() {
      const cards = videoTrack.querySelectorAll('.video-card');
      const maxIdx = maxStartIndex();
      if (currentIndex > maxIdx) currentIndex = maxIdx;
      if (currentIndex < 0) currentIndex = 0;

      if (cards.length > 0) {
        const cardWidth = cards[0].getBoundingClientRect().width;
        const style = window.getComputedStyle(videoTrack);
        const gap = parseFloat(style.columnGap || style.gap || '22') || 22;
        const offset = currentIndex * (cardWidth + gap);
        videoTrack.style.transform = `translate3d(-${offset}px, 0, 0)`;
      }

      if (prevBtn) prevBtn.disabled = currentIndex <= 0;
      if (nextBtn) nextBtn.disabled = currentIndex >= maxIdx;

      if (dotsWrap) {
        dotsWrap.querySelectorAll('.video-dot').forEach((d, idx) => {
          d.classList.toggle('active', idx === currentIndex);
        });
      }
    }

    function renderCards(items) {
      videosList = items.slice(0, 12);
      videoTrack.innerHTML = videosList
        .map((v) => {
          const thumb = v.thumb || `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`;
          const dateLabel = formatDisplayDate(v.published);
          const safeTitle = escapeHtml(v.title);
          return `
            <button type="button" class="video-card" data-video-id="${escapeHtml(v.id)}" data-video-title="${safeTitle}" data-video-date="${escapeHtml(v.published || '')}" aria-label="Play video: ${safeTitle}">
              <div class="video-thumb-wrap">
                <img src="${escapeHtml(thumb)}" alt="${safeTitle}" width="480" height="360" loading="lazy" decoding="async" />
                <div class="video-thumb-scrim" aria-hidden="true"></div>
                <span class="video-play-btn" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20" /></svg>
                </span>
              </div>
              <div class="video-card-body">
                <span class="video-date-pill">${escapeHtml(dateLabel)}</span>
                <h3 class="video-card-title">${safeTitle}</h3>
                <span class="video-card-cta">Watch Video &rarr;</span>
              </div>
            </button>`;
        })
        .join('');
      currentIndex = 0;
      renderDots();
      updateCarouselPosition();
    }

    function openVideoModal(id, title) {
      if (!videoModal || !videoFrame || !id) return;
      videoFrame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
      if (videoModalTitle) videoModalTitle.textContent = title || 'Health Education Talk';
      if (videoExternalLink) videoExternalLink.href = `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`;
      videoModal.classList.add('open');
      videoModal.setAttribute('aria-hidden', 'false');
      videoModalClose?.focus();
    }

    function closeVideoModal() {
      if (!videoModal) return;
      videoModal.classList.remove('open');
      videoModal.setAttribute('aria-hidden', 'true');
      if (videoFrame) videoFrame.src = '';
    }

    videoTrack.addEventListener('click', (e) => {
      const card = e.target.closest('.video-card');
      if (!card) return;
      openVideoModal(card.getAttribute('data-video-id'), card.getAttribute('data-video-title'));
    });

    videoModalClose?.addEventListener('click', closeVideoModal);
    videoModal?.addEventListener('click', (e) => {
      if (e.target === videoModal) closeVideoModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && videoModal?.classList.contains('open')) {
        closeVideoModal();
      }
    });

    prevBtn?.addEventListener('click', () => {
      if (currentIndex > 0) {
        currentIndex -= 1;
        updateCarouselPosition();
      }
    });
    nextBtn?.addEventListener('click', () => {
      if (currentIndex < maxStartIndex()) {
        currentIndex += 1;
        updateCarouselPosition();
      }
    });

    videoTrack.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    videoTrack.addEventListener('touchend', (e) => {
      const diff = touchStartX - e.changedTouches[0].screenX;
      if (Math.abs(diff) > 42) {
        if (diff > 0 && currentIndex < maxStartIndex()) {
          currentIndex += 1;
          updateCarouselPosition();
        } else if (diff < 0 && currentIndex > 0) {
          currentIndex -= 1;
          updateCarouselPosition();
        }
      }
    }, { passive: true });

    window.addEventListener('resize', () => {
      renderDots();
      updateCarouselPosition();
    });

    videosList = parseInitialVideos();
    renderDots();
    updateCarouselPosition();

    // Auto-sync live with YouTube RSS via same-origin videos.json + rss2json fallback
    if (window.location.protocol.startsWith('http')) {
      const applyFeedIfNewer = (incoming) => {
        if (!Array.isArray(incoming) || incoming.length === 0) return;
        const merged = [];
        const seen = new Set();
        incoming.concat(videosList).forEach((v) => {
          if (v && v.id && !seen.has(v.id)) {
            seen.add(v.id);
            merged.push(v);
          }
        });
        const nextList = merged.slice(0, 12);
        const currentIds = videosList.map((v) => v.id).join(',');
        const nextIds = nextList.map((v) => v.id).join(',');
        if (nextIds && nextIds !== currentIds) {
          renderCards(nextList);
        }
      };

      fetch('videos.json', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data && Array.isArray(data.videos)) applyFeedIfNewer(data.videos);
        })
        .catch(() => {});

      const rssFeed = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
      fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssFeed)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!data || data.status !== 'ok' || !Array.isArray(data.items)) return;
          const liveItems = data.items
            .map((item) => {
              const guid = item.guid || '';
              const link = item.link || '';
              const gm = guid.match(/yt:video:([a-zA-Z0-9_-]+)/);
              const lm =
                link.match(/[?&]v=([^&#]+)/) ||
                link.match(/\/shorts\/([^/?#]+)/) ||
                link.match(/youtu\.be\/([^/?#]+)/);
              const id = (gm && gm[1]) || (lm && lm[1]) || '';
              if (!id) return null;
              return {
                id,
                title: item.title || '',
                published: (item.pubDate || '').slice(0, 10),
                thumb: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
              };
            })
            .filter(Boolean);
          applyFeedIfNewer(liveItems);
        })
        .catch(() => {});
    }
  }
});
