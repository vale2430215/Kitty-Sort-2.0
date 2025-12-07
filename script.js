/* ============================================
   KITTY SORT 2.0 - LÓGICA DE VISUALIZACIÓN
   ============================================ */

const state = {
    array: [],
    kittens: [],
    isSorting: false,
    speed: 500,
    speedMode: 'medium', // slow, medium, fast
    algorithm: 'bubble',
    stats: {
        steps: 0,
        comparisons: 0,
        swaps: 0
    }
};

// Referencias DOM
const container = document.getElementById('kitten-container');
const codeDisplay = document.getElementById('code-display');
const sizeInput = document.getElementById('array-size');
const speedSlider = document.getElementById('speed-slider');
const speedLabel = document.getElementById('speed-label');
const algoSelect = document.getElementById('algorithm-select');

// Stats DOM
const domSteps = document.getElementById('stat-steps');
const domComps = document.getElementById('stat-comps');
const domSwaps = document.getElementById('stat-swaps');

// Pseudocódigos
const pseudocodes = {
    bubble: [
        "Repetir hasta ordenar:",
        "  Para cada par (j, j+1):",
        "    Si arr[j] > arr[j+1]:",
        "      Intercambiar(j, j+1)"
    ],
    selection: [
        "Para i desde 0 a N-1:",
        "  Mínimo = i",
        "  Buscar menor en resto array...",
        "  Si Mínimo != i: Intercambiar"
    ],
    radix: [
        "Hallar número máximo",
        "Para cada dígito (exp):",
        "  Contar frecuencias",
        "  Mover gatitos a nueva posición"
    ]
};

// --- CONFIGURACIÓN ---

function init() {
    updatePseudocode();
    generateArray();
    
    document.getElementById('generate-btn').addEventListener('click', generateArray);
    document.getElementById('execute-btn').addEventListener('click', startSort);
    algoSelect.addEventListener('change', updatePseudocode);
    
    speedSlider.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        if (val === 1) { 
            state.speed = 1000; state.speedMode = 'slow'; speedLabel.textContent = "Lento"; 
        } else if (val === 2) { 
            state.speed = 500; state.speedMode = 'medium'; speedLabel.textContent = "Medio"; 
        } else { 
            state.speed = 200; state.speedMode = 'fast'; speedLabel.textContent = "Rápido"; 
        }
    });
}

function updateStatsUI() {
    domSteps.textContent = state.stats.steps;
    domComps.textContent = state.stats.comparisons;
    domSwaps.textContent = state.stats.swaps;
}

function resetStats() {
    state.stats = { steps: 0, comparisons: 0, swaps: 0 };
    updateStatsUI();
}

function updatePseudocode() {
    state.algorithm = algoSelect.value;
    codeDisplay.innerHTML = pseudocodes[state.algorithm].map((line, idx) => 
        `<div class="code-line" id="line-${idx}">${line}</div>`
    ).join('');
}

function generateArray() {
    if (state.isSorting) return;
    resetStats();
    
    const size = parseInt(sizeInput.value);
    container.innerHTML = '';
    state.array = [];
    state.kittens = [];
    
    const containerWidth = container.offsetWidth;
    const kittenWidth = 70;
    const gap = 15;
    const totalWidth = size * (kittenWidth + gap);
    const startX = (containerWidth - totalWidth) / 2;

    for (let i = 0; i < size; i++) {
        const val = Math.floor(Math.random() * 50) + 1;
        state.array.push(val);

        const wrapper = document.createElement('div');
        wrapper.className = 'kitten-wrapper';
        wrapper.style.left = `${startX + i * (kittenWidth + gap)}px`;
        
        wrapper.innerHTML = `
            <div class="kitten-number">${val}</div>
            <img src="gato-sentado.gif" class="kitten-img" alt="Gatito">
        `;
        
        container.appendChild(wrapper);
        state.kittens.push({
            el: wrapper,
            val: val,
            x: startX + i * (kittenWidth + gap)
        });
    }
}

// --- UTILIDADES ---

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function step(lineIdx) {
    state.stats.steps++;
    updateStatsUI();
    
    document.querySelectorAll('.code-line').forEach(l => l.classList.remove('active'));
    const line = document.getElementById(`line-${lineIdx}`);
    if (line) line.classList.add('active');
    
    await sleep(state.speed); 
}

// --- MOVIMIENTOS E INTELIGENCIA DIRECCIONAL ---

function setDirectionGif(kittenObj, targetX) {
    const img = kittenObj.el.querySelector('img');
    const currentX = kittenObj.x;
    
    // Aquí es donde se usan los GIFs
    if (targetX > currentX) {
        img.src = "gato-corriendo-izquierda.gif";
    } else if (targetX < currentX) {
        img.src = "gato-corriendo-izquierda.gif";
    } else {
        img.src = "gato-sentado.gif";
    }
}

async function swapVisual(idx1, idx2) {
    state.stats.swaps++;
    updateStatsUI();

    const k1 = state.kittens[idx1];
    const k2 = state.kittens[idx2];
    
    // 1. Determinar GIFs
    setDirectionGif(k1, k2.x);
    setDirectionGif(k2, k1.x);
    
    k1.el.classList.add('moving');
    k2.el.classList.add('moving');

    // 2. Intercambio de coordenadas
    const tempX = k1.x;
    k1.x = k2.x;
    k2.x = tempX;

    // 3. Aplicar CSS
    k1.el.style.left = `${k1.x}px`;
    k2.el.style.left = `${k2.x}px`;

    await sleep(state.speed + 200); 

    // 4. Reset
    k1.el.querySelector('img').src = "gato-sentado.gif";
    k2.el.querySelector('img').src = "gato-sentado.gif";
    k1.el.classList.remove('moving');
    k2.el.classList.remove('moving');

    [state.kittens[idx1], state.kittens[idx2]] = [state.kittens[idx2], state.kittens[idx1]];
}

async function moveVisualTo(kittenIndex, newX) {
    const k = state.kittens[kittenIndex];
    if (Math.abs(k.x - newX) < 1) return; 

    setDirectionGif(k, newX);
    k.el.classList.add('moving');
    
    k.x = newX;
    k.el.style.left = `${newX}px`;
    
    await sleep(state.speed);
    
    k.el.querySelector('img').src = "gato-sentado.gif";
    k.el.classList.remove('moving');
}

// --- ALGORITMOS ---

async function startSort() {
    if (state.isSorting) return;
    state.isSorting = true;
    document.getElementById('execute-btn').disabled = true;
    document.getElementById('generate-btn').disabled = true;

    document.querySelectorAll('.kitten-wrapper').forEach(el => el.classList.remove('sorted'));

    if (state.algorithm === 'bubble') await bubbleSort();
    else if (state.algorithm === 'selection') await selectionSort();
    else if (state.algorithm === 'radix') await radixSort();

    state.kittens.forEach(k => k.el.classList.add('sorted'));
    document.querySelectorAll('.code-line').forEach(l => l.classList.remove('active'));
    state.isSorting = false;
    document.getElementById('execute-btn').disabled = false;
    document.getElementById('generate-btn').disabled = false;
}

async function bubbleSort() {
    const n = state.array.length;
    await step(0);

    for (let i = 0; i < n - 1; i++) {
        await step(1);
        for (let j = 0; j < n - i - 1; j++) {
            await step(2);
            state.stats.comparisons++;
            updateStatsUI();
            
            state.kittens[j].el.classList.add('comparing');
            state.kittens[j+1].el.classList.add('comparing');
            await sleep(state.speed);

            if (state.array[j] > state.array[j + 1]) {
                await step(3);
                let temp = state.array[j];
                state.array[j] = state.array[j+1];
                state.array[j+1] = temp;
                await swapVisual(j, j+1);
            }
            state.kittens[j].el.classList.remove('comparing');
            state.kittens[j+1].el.classList.remove('comparing');
        }
    }
}

async function selectionSort() {
    const n = state.array.length;
    await step(0);

    for (let i = 0; i < n - 1; i++) {
        await step(1);
        let minIdx = i;
        state.kittens[i].el.classList.add('comparing'); 

        await step(2);
        for (let j = i + 1; j < n; j++) {
            state.stats.comparisons++;
            updateStatsUI();
            state.kittens[j].el.classList.add('comparing');
            await sleep(state.speed / 2); 
            
            if (state.array[j] < state.array[minIdx]) {
                if(minIdx !== i) state.kittens[minIdx].el.classList.remove('comparing'); 
                minIdx = j;
            } else {
                state.kittens[j].el.classList.remove('comparing');
            }
        }
        await step(3);

        if (minIdx !== i) {
            await step(3);
            let temp = state.array[i];
            state.array[i] = state.array[minIdx];
            state.array[minIdx] = temp;
            await swapVisual(i, minIdx);
        }
        state.kittens.forEach(k => k.el.classList.remove('comparing'));
    }
}

async function radixSort() {
    let arr = [...state.array];
    let max = Math.max(...arr);
    const slotsX = state.kittens.map(k => k.x).sort((a,b) => a - b); 

    await step(0);

    for (let exp = 1; Math.floor(max / exp) > 0; exp *= 10) {
        await step(1);
        if(state.speedMode === 'medium') await sleep(1000);

        await step(2);
        let buckets = Array.from({length: 10}, () => []);
        
        for(let i = 0; i < state.kittens.length; i++) {
            let val = state.kittens[i].val;
            let digit = Math.floor(val / exp) % 10;
            buckets[digit].push(state.kittens[i]);
            state.kittens[i].el.classList.add('comparing');
            await sleep(state.speed / 4);
            state.kittens[i].el.classList.remove('comparing');
        }

        await step(3);
        let newKittenOrder = [];
        buckets.forEach(bucket => {
            bucket.forEach(k => newKittenOrder.push(k));
        });

        for(let i=0; i < newKittenOrder.length; i++) {
            const kitten = newKittenOrder[i];
            const targetX = slotsX[i];
            if(Math.abs(kitten.x - targetX) > 1) {
                state.stats.steps++; 
                updateStatsUI();
                await moveVisualTo(state.kittens.indexOf(kitten), targetX);
            }
        }
        state.kittens = newKittenOrder;
        state.array = state.kittens.map(k => k.val);
        arr = [...state.array];
    }
}

init();