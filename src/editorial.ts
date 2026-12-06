import './editorial.css';

for (const reader of document.querySelectorAll<HTMLElement>('[data-edition]')) {
  const track = reader.querySelector<HTMLElement>('.edition-track')!;
  const slides = Array.from(track.children) as HTMLElement[];
  const prev = reader.querySelector<HTMLButtonElement>('[data-prev]')!;
  const next = reader.querySelector<HTMLButtonElement>('[data-next]')!;
  const count = reader.querySelector<HTMLElement>('[data-slide-count]')!;
  let current = 0;
  function sync() {
    current = Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / track.clientWidth)));
    count.textContent = (current + 1) + ' / ' + slides.length;
    prev.disabled = current === 0;
    next.disabled = current === slides.length - 1;
  }
  function go(step: number) {
    track.scrollTo({left: step * track.clientWidth, behavior: 'instant' as ScrollBehavior});
    sync();
  }
  reader.querySelector<HTMLElement>('.edition-controls')!.hidden = false;
  prev.onclick = () => go(current - 1);
  next.onclick = () => go(current + 1);
  track.addEventListener('scroll', sync, {passive:true});
  new ResizeObserver(sync).observe(track);
  track.addEventListener('keydown', e => {
    if (!['ArrowRight','ArrowLeft','Home','End'].includes(e.key)) return;
    e.preventDefault();
    go(e.key === 'Home' ? 0 : e.key === 'End' ? slides.length - 1 : current + (e.key === 'ArrowRight' ? 1 : -1));
  });
  sync();
  const copy = reader.querySelector<HTMLButtonElement>('[data-copy]')!;
  const text = reader.querySelector<HTMLElement>('[data-takeaway]')!;
  if (navigator.clipboard) {
    copy.hidden = false;
    copy.onclick = async () => {
      const status = reader.querySelector<HTMLElement>('[data-copy-status]')!;
      try {
        await navigator.clipboard.writeText(text.textContent!.trim());
        status.textContent = 'Takeaway copied.';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(text);
        window.getSelection()?.removeAllRanges();
        window.getSelection()?.addRange(range);
        status.textContent = 'Takeaway selected. Use your device’s Copy command.';
      }
    };
  }
}
