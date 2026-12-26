// Add an accessible, focused detail view to the existing portfolio content.
document.addEventListener('sectionsLoaded', () => {
  const dialog = document.getElementById('detailDialog');
  const title = document.getElementById('detailTitle');
  const body = document.getElementById('detailBody');
  const close = document.getElementById('detailClose');
  let opener;
  document.querySelectorAll('.project-card, .timeline-content, .research-card, .about-card, .leadership-card, .volunteering-card').forEach(card => {
    const heading = card.querySelector('h3');
    if (!heading) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'detail-trigger';
    button.textContent = 'Explore details  +';
    button.setAttribute('aria-label', `Explore details: ${heading.textContent.trim()}`);
    button.addEventListener('click', () => {
      opener = button;
      title.textContent = heading.textContent.trim();
      body.replaceChildren();
      const content = card.cloneNode(true);
      content.querySelectorAll('.btn-preview-pdf').forEach(pdf => {
        const link = document.createElement('a');
        link.href = pdf.dataset.pdf;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'View PDF proof';
        pdf.replaceWith(link);
      });
      content.querySelectorAll('h3, .detail-trigger, .project-accent, .project-icon-area, .research-icon, .about-card-icon, .leadership-icon, .volunteering-icon').forEach(node => node.remove());
      body.append(...content.childNodes);
      dialog.showModal();
    });
    card.appendChild(button);
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { if (opener) opener.focus(); });
});
