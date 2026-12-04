// MEMBER 4 — team card interaction
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.team-card').forEach((card) => {
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-pressed', 'false');

    const select = () => {
      const selected = card.classList.toggle('selected');
      card.setAttribute('aria-pressed', String(selected));
    };

    card.addEventListener('click', select);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        select();
      }
    });
  });
});
