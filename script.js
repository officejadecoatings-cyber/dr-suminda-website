// Interactive functionality for Dr Suminda Premarathna Multi-Page Website
// WhatsApp-only appointment & inquiry coordination via Ms. Harshi Francis (071 668 6020)

document.addEventListener('DOMContentLoaded', () => {
  const WHATSAPP_NUMBER = '94716686020';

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
      if (notes) lines.push(`*Preferred Day (After 4.00 pm) / Notes:* ${notes}`);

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

      sendToWhatsApp(lines);
    });
  });
});
