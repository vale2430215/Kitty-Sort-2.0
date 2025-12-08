/* ============================================
   POKEMON SORT - LÓGICA COMPLETA
   ============================================ */

const state = {
    array: [],
    pikachus: [],
    isSorting: false,
    speed: 500,
    speedMode: 'medium',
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
const pokemonSelect = document.getElementById('pokemon-select'); // NUEVO
const pokeballThumb = document.getElementById('pokeball-thumb');

// Stats DOM
const domSteps = document.getElementById('stat-steps');
const domComps = document.getElementById('stat-comps');
const domSwaps = document.getElementById('stat-swaps');

// Configuración de Assets (Imágenes) - NUEVO
const pokemonAssets = {
    pikachu: {
        normal: 'picachu.gif',
        moving: 'picachu-movimiento.gif',
        sitting: 'picachu.gif'
    },
    bulbasaur: {
        normal: 'bulbasaur.gif',
        moving: 'bulbasaur.gif', // Usamos el mismo si no hay variante de caminar
        sitting: 'bulbasaur.gif'
    },
    charmander: {
        normal: 'charmander.gif',
        moving: 'charmander.gif',
        sitting: 'charmander.gif'
    },
    cubone: {
        normal: 'cubone.gif',
        moving: 'cubone.gif',
        sitting: 'cubone.gif'
    },
    gengar: {
        normal: 'gengar.gif',
        moving: 'gengar.gif',
        sitting: 'gengar.gif'
    },
    poliwag: {
        normal: 'poliwag.gif',
        moving: 'poliwag.gif',
        sitting: 'poliwag.gif'
    }
};

// Estado actual de los GIFs (Inicializado con Pikachu)
const gifStates = {
    normal: pokemonAssets.pikachu.normal,
    movingLeft: pokemonAssets.pikachu.moving,
    movingRight: pokemonAssets.pikachu.moving,
    sitting: pokemonAssets.pikachu.sitting
};

// Pseudocódigos (CORREGIDOS Y SINCRONIZADOS)
const pseudocodes = {
    bubble: [
        'para i desde 0 hasta n-1:',
        '  para j desde 0 hasta n-i-1:',
        '    si arr[j] > arr[j+1]:',
        '      intercambiar(arr[j], arr[j+1])'
    ],
    selection: [
        'para i desde 0 hasta n-1:',
        '  minimo = i',
        '  para j desde i+1 hasta n:',
        '    si arr[j] < arr[minimo]:',
        '      minimo = j',
        '  intercambiar(arr[i], arr[minimo])'
    ],
    insertion: [
        'para i desde 1 hasta n-1:',           
        '  key = arr[i] (a insertar)',         
        '  j = i - 1',                         
        '  mientras j >= 0 y arr[j] > key:',   
        '    comparar arr[j] con key',         
        '    arr[j+1] = arr[j] (desplazar)',   
        '  arr[j+1] = key (insertar)'          
    ],
    merge: [
        'inicio mergeSort(izq, der)',          
        '  dividir: medio = (izq + der) / 2',  
        '  ordenar mitades recursivamente',    
        '  copiar a arrays temporales',        
        '  mezclar: insertar menor en orden'   
    ],
    quick: [
        'inicio quickSort(bajo, alto)',        
        '  pivote = arr[alto] (partición)',    
        '  i = bajo - 1',                      
        '  para j desde bajo hasta alto-1:',   
        '    si arr[j] < pivote: swap(++i, j)' 
    ],
    radix: [
        'hallar número máximo',
        'para cada dígito (exp):',
        '  contar frecuencias',
        '  mover elementos a nueva posición'
    ]
};

// ============================================
//  INICIALIZACIÓN
// ============================================

function init() {
    updatePseudocode();
    generateArray();
    updatePokeballPosition();
    
    document.getElementById('generate-btn').addEventListener('click', generateArray);
    document.getElementById('execute-btn').addEventListener('click', startSort);
    algoSelect.addEventListener('change', updatePseudocode);
    
    // Nuevo listener para cambio de personaje
    if(pokemonSelect) {
        pokemonSelect.addEventListener('change', updateCharacter);
    }
    
    speedSlider.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        if (val === 1) { 
            state.speed = 1000;
            state.speedMode = 'slow';
            speedLabel.textContent = "Lento"; 
        } else if (val === 2) { 
            state.speed = 500;
            state.speedMode = 'medium';
            speedLabel.textContent = "Medio"; 
        } else { 
            state.speed = 200;
            state.speedMode = 'fast';
            speedLabel.textContent = "Rápido"; 
        }
        updatePokeballPosition();
    });
}

// Nueva función para actualizar personaje
function updateCharacter() {
    const selected = pokemonSelect.value;
    const assets = pokemonAssets[selected];

    // Actualizar estados globales
    gifStates.normal = assets.normal;
    gifStates.movingLeft = assets.moving;
    gifStates.movingRight = assets.moving;
    gifStates.sitting = assets.sitting;

    // Actualizar elementos visuales ya existentes en pantalla
    document.querySelectorAll('.kitten-img').forEach(img => {
        const parent = img.closest('.kitten-wrapper');
        // Si ya terminaron de ordenar, ponerlos sentados/celebrando
        if (parent && parent.classList.contains('sorted')) {
            img.src = gifStates.sitting;
        } else {
            img.src = gifStates.normal;
        }
    });
}

function updatePokeballPosition() {
    const slider = speedSlider;
    const pokeball = pokeballThumb;
    const min = parseInt(slider.min);
    const max = parseInt(slider.max);
    const value = parseInt(slider.value);
    
    const percentage = ((value - min) / (max - min)) * 100;
    pokeball.style.left = `calc(${percentage}% - ${18 - (percentage * 0.36)}px)`;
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
    const lines = pseudocodes[state.algorithm];
    codeDisplay.innerHTML = lines.map((line, idx) => 
        `<div class="code-line" id="line-${idx}">${line}</div>`
    ).join('');
}

function generateArray() {
    if (state.isSorting) return;
    resetStats();
    
    const size = parseInt(sizeInput.value);
    container.innerHTML = '';
    state.array = [];
    state.pikachus = [];
    
    const containerWidth = container.offsetWidth;
    const pikachuWidth = 95;
    const gap = 15;
    const totalWidth = size * (pikachuWidth + gap);
    const startX = (containerWidth - totalWidth) / 2;

    for (let i = 0; i < size; i++) {
        const val = Math.floor(Math.random() * 50) + 1;
        state.array.push(val);

        const wrapper = document.createElement('div');
        wrapper.className = 'kitten-wrapper';
        wrapper.style.left = `${startX + i * (pikachuWidth + gap)}px`;
        
        // Usa el gifStates actual (que depende de la selección)
        wrapper.innerHTML = `
            <div class="kitten-number">${val}</div>
            <img src="${gifStates.normal}" class="kitten-img" alt="Pokemon">
        `;
        
        container.appendChild(wrapper);
        state.pikachus.push({
            el: wrapper,
            val: val,
            x: startX + i * (pikachuWidth + gap)
        });
    }
}

// ============================================
//  UTILIDADES
// ============================================

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function step(lineIdx) {
    state.stats.steps++;
    updateStatsUI();
    
    document.querySelectorAll('.code-line').forEach(l => l.classList.remove('active'));
    const line = document.getElementById(`line-${lineIdx}`);
    if (line) line.classList.add('active');
    
    await sleep(state.speed / 2);
}

// Cambiar GIF según dirección de movimiento
function setDirectionGif(pikachuObj, targetX) {
    const img = pikachuObj.el.querySelector('img');
    const currentX = pikachuObj.x;
    
    if (targetX > currentX) {
        img.src = gifStates.movingRight;
    } else if (targetX < currentX) {
        img.src = gifStates.movingLeft;
    } else {
        img.src = gifStates.normal;
    }
}

async function swapVisual(idx1, idx2) {
    state.stats.swaps++;
    updateStatsUI();

    const p1 = state.pikachus[idx1];
    const p2 = state.pikachus[idx2];
    
    // Cambiar GIFs según dirección
    setDirectionGif(p1, p2.x);
    setDirectionGif(p2, p1.x);
    
    p1.el.classList.add('moving');
    p2.el.classList.add('moving');

    const tempX = p1.x;
    p1.x = p2.x;
    p2.x = tempX;

    p1.el.style.left = `${p1.x}px`;
    p2.el.style.left = `${p2.x}px`;

    await sleep(state.speed + 200);

    // Volver a GIF normal
    p1.el.querySelector('img').src = gifStates.normal;
    p2.el.querySelector('img').src = gifStates.normal;
    p1.el.classList.remove('moving');
    p2.el.classList.remove('moving');

    [state.pikachus[idx1], state.pikachus[idx2]] = [state.pikachus[idx2], state.pikachus[idx1]];
}

async function moveVisualTo(pikachuIndex, newX) {
    const p = state.pikachus[pikachuIndex];
    if (Math.abs(p.x - newX) < 1) return;

    setDirectionGif(p, newX);
    p.el.classList.add('moving');
    p.x = newX;
    p.el.style.left = `${newX}px`;
    
    await sleep(state.speed);
    
    p.el.querySelector('img').src = gifStates.normal;
    p.el.classList.remove('moving');
}

async function highlightPikachu(idx) {
    if (idx >= 0 && idx < state.pikachus.length) {
        state.pikachus[idx].el.classList.add('comparing');
    }
}

async function unhighlightPikachu(idx) {
    if (idx >= 0 && idx < state.pikachus.length) {
        state.pikachus[idx].el.classList.remove('comparing');
    }
}

// ============================================
//  MODAL DE CONFETTI
// ============================================

function createConfettiModal() {
    const modal = document.createElement('div');
    modal.id = 'success-modal';
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content">
            <canvas id="confetti-canvas"></canvas>
            <div class="modal-body">
                <div class="success-icon">🏆</div>
                <h2 class="modal-title">¡Completado!</h2>
                <p class="modal-text">¡Están perfectamente ordenados!</p>
                <div class="modal-stats">
                    <div class="modal-stat">
                        <span class="modal-stat-label">Pasos</span>
                        <span class="modal-stat-value">${state.stats.steps}</span>
                    </div>
                    <div class="modal-stat">
                        <span class="modal-stat-label">Comparaciones</span>
                        <span class="modal-stat-value">${state.stats.comparisons}</span>
                    </div>
                    <div class="modal-stat">
                        <span class="modal-stat-label">Intercambios</span>
                        <span class="modal-stat-value">${state.stats.swaps}</span>
                    </div>
                </div>
                <button class="btn btn-primary modal-btn" onclick="closeModal()">
                    ⚡ ¡Genial!
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    
    setTimeout(() => {
        startConfetti();
        modal.classList.add('show');
    }, 100);
}

function closeModal() {
    const modal = document.getElementById('success-modal');
    if (modal) {
        modal.classList.remove('show');
        setTimeout(() => modal.remove(), 300);
    }
}

function startConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const confettiPieces = [];
    const colors = ['#FFDE00', '#FF0000', '#3B4CCA', '#FFCB05', '#B3A125', '#FF6B6B'];
    
    class Confetti {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height - canvas.height;
            this.size = Math.random() * 10 + 5;
            this.speedY = Math.random() * 3 + 2;
            this.speedX = Math.random() * 2 - 1;
            this.color = colors[Math.floor(Math.random() * colors.length)];
            this.rotation = Math.random() * 360;
            this.rotationSpeed = Math.random() * 10 - 5;
        }
        
        update() {
            this.y += this.speedY;
            this.x += this.speedX;
            this.rotation += this.rotationSpeed;
            if (this.y > canvas.height) {
                this.y = -10;
                this.x = Math.random() * canvas.width;
            }
        }
        
        draw() {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation * Math.PI / 180);
            ctx.fillStyle = this.color;
            ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
            ctx.restore();
        }
    }
    
    for (let i = 0; i < 150; i++) {
        confettiPieces.push(new Confetti());
    }
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        confettiPieces.forEach(piece => {
            piece.update();
            piece.draw();
        });
        if (document.getElementById('success-modal')) {
            requestAnimationFrame(animate);
        }
    }
    
    animate();
}

// ============================================
//  ALGORITMOS DE ORDENAMIENTO
// ============================================

async function startSort() {
    if (state.isSorting) return;
    state.isSorting = true;
    document.getElementById('execute-btn').disabled = true;
    document.getElementById('generate-btn').disabled = true;
    if(pokemonSelect) pokemonSelect.disabled = true;

    document.querySelectorAll('.kitten-wrapper').forEach(el => {
        el.classList.remove('sorted', 'comparing');
    });

    if (state.algorithm === 'bubble') await bubbleSort();
    else if (state.algorithm === 'selection') await selectionSort();
    else if (state.algorithm === 'insertion') await insertionSort();
    else if (state.algorithm === 'merge') await mergeSortWrapper();
    else if (state.algorithm === 'quick') await quickSortWrapper();
    else if (state.algorithm === 'radix') await radixSort();

    state.pikachus.forEach(p => {
        p.el.classList.add('sorted');
        p.el.querySelector('img').src = gifStates.sitting;
    });
    
    document.querySelectorAll('.code-line').forEach(l => l.classList.remove('active'));
    
    await sleep(500);
    createConfettiModal();
    
    state.isSorting = false;
    document.getElementById('execute-btn').disabled = false;
    document.getElementById('generate-btn').disabled = false;
    if(pokemonSelect) pokemonSelect.disabled = false;
}

// BUBBLE SORT
async function bubbleSort() {
    const n = state.array.length;
    await step(0);

    for (let i = 0; i < n - 1; i++) {
        await step(1);
        for (let j = 0; j < n - i - 1; j++) {
            await step(2);
            state.stats.comparisons++;
            updateStatsUI();
            
            await highlightPikachu(j);
            await highlightPikachu(j + 1);
            await sleep(state.speed);

            if (state.array[j] > state.array[j + 1]) {
                await step(3);
                let temp = state.array[j];
                state.array[j] = state.array[j + 1];
                state.array[j + 1] = temp;
                await swapVisual(j, j + 1);
            }
            
            await unhighlightPikachu(j);
            await unhighlightPikachu(j + 1);
        }
    }
}

// SELECTION SORT
async function selectionSort() {
    const n = state.array.length;
    await step(0);

    for (let i = 0; i < n - 1; i++) {
        await step(1);
        let minIdx = i;
        await highlightPikachu(i);

        await step(2);
        for (let j = i + 1; j < n; j++) {
            await step(3);
            state.stats.comparisons++;
            updateStatsUI();
            await highlightPikachu(j);
            await sleep(state.speed / 2);
            
            if (state.array[j] < state.array[minIdx]) {
                await step(4);
                if (minIdx !== i) await unhighlightPikachu(minIdx);
                minIdx = j;
            } else {
                await unhighlightPikachu(j);
            }
        }
        
        await step(5);
        if (minIdx !== i) {
            let temp = state.array[i];
            state.array[i] = state.array[minIdx];
            state.array[minIdx] = temp;
            await swapVisual(i, minIdx);
        }
        state.pikachus.forEach(p => p.el.classList.remove('comparing'));
    }
}

// INSERTION SORT (Corregido)
async function insertionSort() {
    const n = state.array.length;
    await step(0); // para i...

    for (let i = 1; i < n; i++) {
        await step(1); // key = arr[i]
        let key = state.array[i];
        let keyPikachu = state.pikachus[i];
        
        await highlightPikachu(i);
        await sleep(state.speed);
        
        await step(2); // j = i - 1
        let j = i - 1;

        await step(3); // while...
        while (j >= 0 && state.array[j] > key) {
            await step(4); // comparar
            state.stats.comparisons++;
            updateStatsUI();
            
            await highlightPikachu(j);
            await sleep(state.speed / 2);

            await step(5); // desplazar
            state.array[j + 1] = state.array[j];
            state.pikachus[j + 1] = state.pikachus[j];
            
            const targetX = state.pikachus[j + 1].x;
            await moveVisualTo(j, targetX);
            
            await unhighlightPikachu(j);
            j--;
        }
        
        await step(6); // insertar
        state.array[j + 1] = key;
        state.pikachus[j + 1] = keyPikachu;
        
        if (j + 1 !== i) {
            const containerWidth = container.offsetWidth;
            const pikachuWidth = 95;
            const gap = 15;
            const totalWidth = n * (pikachuWidth + gap);
            const startX = (containerWidth - totalWidth) / 2;
            const slotsX = startX + (j + 1) * (pikachuWidth + gap);
            
            await moveVisualTo(i, slotsX);
        }
        
        await unhighlightPikachu(i);
    }
}

// MERGE SORT (Corregido)
async function mergeSortWrapper() {
    await step(0); // inicio
    await mergeSort(0, state.array.length - 1);
}

async function mergeSort(left, right) {
    if (left >= right) return;
    
    await step(1); // dividir
    const mid = Math.floor((left + right) / 2);
    
    for (let i = left; i <= right; i++) {
        await highlightPikachu(i);
    }
    await sleep(state.speed / 2);
    for (let i = left; i <= right; i++) {
        await unhighlightPikachu(i);
    }
    
    await step(2); // ordenar recursivamente
    await mergeSort(left, mid);
    await mergeSort(mid + 1, right);
    
    await step(3); // copiar temporales (setup merge)
    await merge(left, mid, right);
}

async function merge(left, mid, right) {
    // Nota: step(3) se llama antes de entrar aquí en la lógica ajustada
    
    const leftArr = [];
    const rightArr = [];
    
    for (let i = left; i <= mid; i++) {
        leftArr.push({ val: state.array[i], pikachu: state.pikachus[i] });
    }
    for (let i = mid + 1; i <= right; i++) {
        rightArr.push({ val: state.array[i], pikachu: state.pikachus[i] });
    }
    
    let i = 0, j = 0, k = left;
    
    await step(4); // mezclar
    while (i < leftArr.length && j < rightArr.length) {
        state.stats.comparisons++;
        updateStatsUI();
        
        if (leftArr[i].val <= rightArr[j].val) {
            state.array[k] = leftArr[i].val;
            state.pikachus[k] = leftArr[i].pikachu;
            i++;
        } else {
            state.array[k] = rightArr[j].val;
            state.pikachus[k] = rightArr[j].pikachu;
            j++;
        }
        k++;
    }
    
    while (i < leftArr.length) {
        state.array[k] = leftArr[i].val;
        state.pikachus[k] = leftArr[i].pikachu;
        i++; k++;
    }
    
    while (j < rightArr.length) {
        state.array[k] = rightArr[j].val;
        state.pikachus[k] = rightArr[j].pikachu;
        j++; k++;
    }
    
    const containerWidth = container.offsetWidth;
    const pikachuWidth = 95;
    const gap = 15;
    const n = state.array.length;
    const totalWidth = n * (pikachuWidth + gap);
    const startX = (containerWidth - totalWidth) / 2;
    
    for (let idx = left; idx <= right; idx++) {
        const targetX = startX + idx * (pikachuWidth + gap);
        await highlightPikachu(idx);
        await moveVisualTo(idx, targetX);
        await unhighlightPikachu(idx);
    }
}

// QUICK SORT (Corregido)
async function quickSortWrapper() {
    await step(0); // inicio
    await quickSort(0, state.array.length - 1);
}

async function quickSort(low, high) {
    if (low < high) {
        await step(1); // pivote
        const pi = await partition(low, high);
        
        // Llamadas recursivas (implícito en la lógica pero visualmente parte del flujo)
        await quickSort(low, pi - 1);
        await quickSort(pi + 1, high);
    }
}

async function partition(low, high) {
    // step(1) ya fue llamado arriba para indicar selección de pivote
    const pivot = state.array[high];
    await highlightPikachu(high);
    await sleep(state.speed);
    
    await step(2); // i = bajo - 1
    let i = low - 1;
    
    await step(3); // loop partición
    for (let j = low; j < high; j++) {
        state.stats.comparisons++;
        updateStatsUI();
        await highlightPikachu(j);
        await sleep(state.speed / 2);
        
        if (state.array[j] < pivot) {
            await step(4); // swap
            i++;
            let temp = state.array[i];
            state.array[i] = state.array[j];
            state.array[j] = temp;
            if (i !== j) await swapVisual(i, j);
        }
        await unhighlightPikachu(j);
    }
    
    let temp = state.array[i + 1];
    state.array[i + 1] = state.array[high];
    state.array[high] = temp;
    if (i + 1 !== high) await swapVisual(i + 1, high);
    await unhighlightPikachu(high);
    return i + 1;
}

// RADIX SORT
async function radixSort() {
    let arr = [...state.array];
    let max = Math.max(...arr);
    const slotsX = state.pikachus.map(p => p.x).sort((a, b) => a - b);

    await step(0);
    for (let exp = 1; Math.floor(max / exp) > 0; exp *= 10) {
        await step(1);
        await sleep(state.speed);

        await step(2);
        let buckets = Array.from({ length: 10 }, () => []);
        
        for (let i = 0; i < state.pikachus.length; i++) {
            let val = state.pikachus[i].val;
            let digit = Math.floor(val / exp) % 10;
            buckets[digit].push(state.pikachus[i]);
            await highlightPikachu(i);
            await sleep(state.speed / 4);
            await unhighlightPikachu(i);
        }

        await step(3);
        let newPikachuOrder = [];
        buckets.forEach(bucket => bucket.forEach(p => newPikachuOrder.push(p)));

        for (let i = 0; i < newPikachuOrder.length; i++) {
            const pikachu = newPikachuOrder[i];
            const targetX = slotsX[i];
            if (Math.abs(pikachu.x - targetX) > 1) {
                state.stats.steps++;
                updateStatsUI();
                await moveVisualTo(state.pikachus.indexOf(pikachu), targetX);
            }
        }
        state.pikachus = newPikachuOrder;
        state.array = state.pikachus.map(p => p.val);
        arr = [...state.array];
    }
}

init();