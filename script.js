document.addEventListener('DOMContentLoaded', () => {
  const get = (id) => document.getElementById(id);
  const gridEl = get('grid');
  const sizeRange = get('sizeRange');
  const sizeLabel = get('sizeLabel');
  const sizeLabel2 = get('sizeLabel2');
  const blackBtn = get('blackBtn');
  const rainbowBtn = get('rainbowBtn');
  const eraseBtn = get('eraseBtn');
  const clearBtn = get('clearBtn');
  const shadeBtn = get('shadeBtn');

  if (!gridEl) {
    console.error('Elemento #grid não encontrado em index.html');
    return;
  }

  let currentMode = 'black';
  let mouseDown = false;
  let gridSize = sizeRange ? parseInt(sizeRange.value, 10) : 16;

  function updateSizeLabels(v) {
    if (sizeLabel) sizeLabel.textContent = v;
    if (sizeLabel2) sizeLabel2.textContent = v;
  }

  function randomHsl() {
    const h = Math.floor(Math.random() * 360);
    const s = 70 + Math.floor(Math.random() * 20);
    const l = 50;
    return `hsl(${h} ${s}% ${l}%)`;
  }

  function increaseShade(cell) {
    const max = 10;
    let shade = parseInt(cell.dataset.shade || '0', 10);
    if (shade < max) shade += 1;
    cell.dataset.shade = String(shade);
    const alpha = (shade / max).toFixed(2);
    cell.style.backgroundColor = `rgba(0,0,0,${alpha})`;
  }

  function paintCell(cell) {
    if (!cell || !cell.classList || !cell.classList.contains('cell')) return;
    if (currentMode === 'black') {
      cell.style.backgroundColor = '#111827';
      cell.dataset.shade = '10';
    } else if (currentMode === 'rainbow') {
      cell.style.backgroundColor = randomHsl();
      cell.dataset.shade = '10';
    } else if (currentMode === 'erase') {
      cell.style.backgroundColor = '';
      delete cell.dataset.shade;
    } else if (currentMode === 'shade') {
      increaseShade(cell);
    }
  }

  function createGrid(size) {
    gridEl.innerHTML = '';
    gridEl.style.setProperty('--cols', size);
    const frag = document.createDocumentFragment();
    const total = size * size;
    for (let i = 0; i < total; i++) {
      const div = document.createElement('div');
      div.className = 'cell';
      div.tabIndex = 0;
      frag.appendChild(div);
    }
    gridEl.appendChild(frag);
  }

  function clearGrid() {
    const cells = gridEl.children;
    for (const cell of cells) {
      cell.style.backgroundColor = '';
      delete cell.dataset.shade;
    }
  }

  function setActiveButton(mode) {
    currentMode = mode;
    if (blackBtn) blackBtn.classList.toggle('active', mode === 'black');
    if (rainbowBtn) rainbowBtn.classList.toggle('active', mode === 'rainbow');
    if (eraseBtn) eraseBtn.classList.toggle('active', mode === 'erase');
    if (shadeBtn) shadeBtn.classList.toggle('active', mode === 'shade');

    if (blackBtn) blackBtn.setAttribute('aria-pressed', mode === 'black');
    if (rainbowBtn) rainbowBtn.setAttribute('aria-pressed', mode === 'rainbow');
    if (eraseBtn) eraseBtn.setAttribute('aria-pressed', mode === 'erase');
    if (shadeBtn) shadeBtn.setAttribute('aria-pressed', mode === 'shade');
  }

  // Pointer global state — CORREÇÃO: não prevenir comportamento padrão fora das células
  document.addEventListener('pointerdown', (e) => {
    // somente botões primários (evita menu/context) e touch
    if (e.button === 0 || e.pointerType === 'touch') {
      // se o alvo for uma célula, ativamos o modo pintar e prevenimos o comportamento padrão
      if (e.target && e.target.classList && e.target.classList.contains('cell')) {
        mouseDown = true;
        paintCell(e.target);
        e.preventDefault();
      } else {
        // não chamar preventDefault(), para não bloquear controles (slider, botões, etc.)
        mouseDown = false;
      }
    }
  });
  document.addEventListener('pointerup', () => { mouseDown = false; });

  // Delegation on grid
  gridEl.addEventListener('pointerover', (e) => {
    const cell = e.target;
    if (!cell || !cell.classList || !cell.classList.contains('cell')) return;
    if (mouseDown) paintCell(cell);
  });

  gridEl.addEventListener('click', (e) => {
    if (e.target.classList && e.target.classList.contains('cell')) paintCell(e.target);
  });

  // Controls (attach only if elements exist)
  if (sizeRange) {
    sizeRange.addEventListener('input', (e) => {
      gridSize = parseInt(e.target.value, 10);
      updateSizeLabels(gridSize);
    });
    sizeRange.addEventListener('change', () => {
      createGrid(gridSize);
      clearGrid();
    });
  }

  if (blackBtn) blackBtn.addEventListener('click', () => setActiveButton('black'));
  if (rainbowBtn) rainbowBtn.addEventListener('click', () => setActiveButton('rainbow'));
  if (eraseBtn) eraseBtn.addEventListener('click', () => setActiveButton('erase'));
  if (shadeBtn) shadeBtn.addEventListener('click', () => setActiveButton('shade'));
  if (clearBtn) clearBtn.addEventListener('click', () => clearGrid());

  // Init
  updateSizeLabels(gridSize);
  setActiveButton('black');
  createGrid(gridSize);
});