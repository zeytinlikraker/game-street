// Small "back to Game Street" corner button, shared by every game in games/<id>/.
const HOME = new URL('../index.html', import.meta.url).href;

const css = `
#back-to-street {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 1000;
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(10, 8, 16, 0.55);
  border-right: 2px solid rgba(232, 220, 194, 0.35);
  border-bottom: 2px solid rgba(232, 220, 194, 0.35);
  opacity: 0.45;
  transition: opacity 0.15s;
  cursor: pointer;
}
#back-to-street:hover,
#back-to-street:focus-visible {
  opacity: 1;
  outline: none;
}
#back-to-street svg {
  width: 12px;
  height: 12px;
  shape-rendering: crispEdges;
  fill: #e8dcc2;
}
`;

function mount() {
  if (document.getElementById('back-to-street')) return;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.append(style);

  const link = document.createElement('a');
  link.id = 'back-to-street';
  link.href = HOME;
  link.title = 'Game Street';
  link.setAttribute('aria-label', 'Back to Game Street');
  link.innerHTML =
    '<svg viewBox="0 0 8 8"><path d="M3 0h2v1h1v1h1v1H6v5H2V3H1V2h1V1h1z"/><path fill="#15131c" d="M3 5h2v3H3z"/></svg>';
  document.body.append(link);
}

if (document.body) mount();
else document.addEventListener('DOMContentLoaded', mount);
