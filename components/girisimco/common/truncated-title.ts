import type React from 'react';

/**
 * Yalnızca metin gerçekten yatayda veya dikeyde taşarak kesildiğinde (...)
 * tarayıcının doğal `title` açıklamasını ekler; metnin tamamı görünüyorsa `title` göstermez.
 */
export function setTitleIfTruncated(
  event: React.MouseEvent<HTMLElement>,
  fullText?: string | null,
) {
  const el = event.currentTarget;
  const text = (fullText ?? el.textContent ?? '').trim();
  if (!text) {
    el.removeAttribute('title');
    return;
  }

  const isOverflowing =
    el.scrollHeight > el.clientHeight + 1 ||
    el.scrollWidth > el.clientWidth + 1;

  if (isOverflowing) {
    el.setAttribute('title', text);
  } else {
    el.removeAttribute('title');
  }
}
