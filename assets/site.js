const galleryLink = document.querySelector('#gallery-open');
const galleryImage = document.querySelector('#gallery-image');
const galleryLabel = document.querySelector('#gallery-label');
const galleryDescription = document.querySelector('#gallery-description');
const thumbnails = [...document.querySelectorAll('.gallery-thumb')];
const lightbox = document.querySelector('#lightbox');
const lightboxTitle = document.querySelector('#lightbox-title');
const lightboxImage = document.querySelector('#lightbox-image');

function isRegularClick(event) {
  return event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
}

function selectScreenshot(thumbnail) {
  const { title, description, alt } = thumbnail.dataset;
  galleryImage.src = thumbnail.href;
  galleryImage.alt = alt;
  galleryLabel.textContent = title;
  galleryDescription.textContent = description;
  galleryLink.href = thumbnail.href;
  const enlarge = window.packetPatrolTranslate?.('Enlarge') ?? 'Enlarge';
  galleryLink.setAttribute('aria-label', `${enlarge}: ${title}`);
  for (const option of thumbnails) {
    if (option === thumbnail) option.setAttribute('aria-current', 'true');
    else option.removeAttribute('aria-current');
  }
}

for (const thumbnail of thumbnails) {
  thumbnail.addEventListener('click', (event) => {
    if (!isRegularClick(event)) return;
    event.preventDefault();
    selectScreenshot(thumbnail);
  });
}

document.addEventListener('packet-patrol-language', () => {
  const selected = thumbnails.find((thumbnail) => thumbnail.hasAttribute('aria-current'));
  if (selected) selectScreenshot(selected);
  if (lightbox.open) {
    lightboxTitle.textContent = galleryLabel.textContent;
    lightboxImage.alt = galleryImage.alt;
  }
});

galleryLink.addEventListener('click', (event) => {
  if (!isRegularClick(event) || typeof lightbox.showModal !== 'function') return;
  event.preventDefault();
  lightboxTitle.textContent = galleryLabel.textContent;
  lightboxImage.src = galleryImage.src;
  lightboxImage.alt = galleryImage.alt;
  lightbox.showModal();
});

lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) lightbox.close();
});
