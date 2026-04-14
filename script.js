const GROUP_FILLS  = ['#e0e7ff','#fce7f3','#d1fae5','#fef3c7','#dbeafe','#f3e8ff'];
const GROUP_COLORS = ['#6366f1','#ec4899','#10b981','#f59e0b','#3b82f6','#8b5cf6'];

let lastTemplateIdx = -1;

class DFA {
    constructor(states, alphabet, transitions, startState, acceptStates) {
        this.states = states;
        this.alphabet = alphabet;
        this.transitions = transitions;
        this.startState = startState;
        this.acceptStates = new Set(acceptStates);
    }

    static generateRandom() {
        const templates = [
            {
                states: ['q0','q1','q2','q3','q4','q5'],
                transitions: {
                    'q0': {'0':'q1','1':'q2'},
                    'q1': {'0':'q3','1':'q4'},
                    'q2': {'0':'q3','1':'q4'},  
                    'q3': {'0':'q5','1':'q5'},
                    'q4': {'0':'q5','1':'q5'}, 
                    'q5': {'0':'q5','1':'q5'}
                },
                acceptStates: ['q3','q4']
            },

            {
                states: ['q0','q1','q2','q3','q4'],
                transitions: {
                    'q0': {'0':'q1','1':'q3'},
                    'q1': {'0':'q2','1':'q4'},
                    'q2': {'0':'q2','1':'q2'},
                    'q3': {'0':'q2','1':'q4'},  
                    'q4': {'0':'q2','1':'q2'}    
                },
                acceptStates: ['q2','q4']
            },

            {
                states: ['q0','q1','q2','q3','q4','q5','q6'],
                transitions: {
                    'q0': {'0':'q1','1':'q2'},
                    'q1': {'0':'q3','1':'q4'},
                    'q2': {'0':'q4','1':'q3'},  
                    'q3': {'0':'q5','1':'q6'},
                    'q4': {'0':'q6','1':'q5'},  
                    'q5': {'0':'q5','1':'q5'},
                    'q6': {'0':'q6','1':'q6'}    
                },
                acceptStates: ['q5','q6']
            },

            {
                states: ['q0','q1','q2','q3','q4','q5'],
                transitions: {
                    'q0': {'0':'q1','1':'q2'},
                    'q1': {'0':'q3','1':'q4'},
                    'q2': {'0':'q3','1':'q4'},   
                    'q3': {'0':'q5','1':'q5'},
                    'q4': {'0':'q5','1':'q5'},  
                    'q5': {'0':'q5','1':'q5'}
                },
                acceptStates: ['q3','q4']
            },
 
            {
                states: ['q0','q1','q2','q3','q4','q5','q6','q7'],
                transitions: {
                    'q0': {'0':'q1','1':'q2'},
                    'q1': {'0':'q3','1':'q4'},
                    'q2': {'0':'q4','1':'q3'},   
                    'q3': {'0':'q5','1':'q6'},
                    'q4': {'0':'q6','1':'q5'},  
                    'q5': {'0':'q7','1':'q7'},
                    'q6': {'0':'q7','1':'q7'},  
                    'q7': {'0':'q7','1':'q7'}
                },
                acceptStates: ['q5','q6']
            },

            {
                states: ['q0','q1','q2','q3','q4','q5'],
                transitions: {
                    'q0': {'0':'q1','1':'q2'},
                    'q1': {'0':'q3','1':'q4'},
                    'q2': {'0':'q4','1':'q3'},  
                    'q3': {'0':'q5','1':'q5'},
                    'q4': {'0':'q5','1':'q5'},  
                    'q5': {'0':'q5','1':'q5'}
                },
                acceptStates: ['q3','q4','q5']
            },
 
            {
                states: ['q0','q1','q2','q3','q4','q5','q6'],
                transitions: {
                    'q0': {'0':'q1','1':'q2'},
                    'q1': {'0':'q1','1':'q3'},   
                    'q2': {'0':'q2','1':'q3'},   
                    'q3': {'0':'q4','1':'q5'},
                    'q4': {'0':'q6','1':'q6'},
                    'q5': {'0':'q6','1':'q6'},
                    'q6': {'0':'q6','1':'q6'}
                },
                acceptStates: ['q4','q5']
            }
        ];

        let idx;
        do {
            idx = Math.floor(Math.random() * templates.length);
        } while (idx === lastTemplateIdx && templates.length > 1);
        lastTemplateIdx = idx;

        const t = templates[idx];
        const clonedTrans = {};
        t.states.forEach(s => { clonedTrans[s] = { ...t.transitions[s] }; });
        return new DFA([...t.states], ['0','1'], clonedTrans, t.states[0], [...t.acceptStates]);
    }

    toDot(highlightStates = [], partitionGroups = null, activeStates = []) {
        const stateGroupMap = {};
        if (partitionGroups) {
            partitionGroups.forEach((group, i) => {
                group.forEach(s => { stateGroupMap[s] = i; });
            });
        }

        let dot = `digraph G { rankdir=LR; node [fontname="Helvetica", shape=circle]; `;
        dot += `secret_node [shape=none, label="", width=0]; secret_node -> "${this.startState}"; `;

        this.states.forEach(s => {
            const isAccept = this.acceptStates.has(s);
            let color = '#555555';
            let fill  = '#ffffff';
            let penwidth = '1.5';

            if (partitionGroups && stateGroupMap[s] !== undefined) {
                const idx = stateGroupMap[s] % GROUP_FILLS.length;
                fill  = GROUP_FILLS[idx];
                color = GROUP_COLORS[idx];
            } else if (highlightStates.includes(s)) {
                fill  = '#e0e7ff';
                color = '#6366f1';
            }

            if (activeStates.includes(s)) {
                penwidth = '4';
            }

            dot += `"${s}" [shape=${isAccept ? 'doublecircle' : 'circle'}, color="${color}", fillcolor="${fill}", style=filled, penwidth=${penwidth}]; `;

            for (let char in this.transitions[s]) {
                dot += `"${s}" -> "${this.transitions[s][char]}" [label="${char}", color="#555555"]; `;
            }
        });

        dot += `}`;
        return dot;
    }

    clone() {
        const newTrans = {};
        Object.keys(this.transitions).forEach(state => {
            newTrans[state] = { ...this.transitions[state] };
        });
        return new DFA([...this.states], [...this.alphabet], newTrans, this.startState, [...this.acceptStates]);
    }
}

let currentDfa = null;
let originalDfa = null;
let steps = [];
let currentStepIdx = -1;
const viz = new Viz();

const btnGenerate    = document.getElementById('btn-generate');
const btnReset       = document.getElementById('btn-reset');
const btnNext        = document.getElementById('btn-next');
const btnPrev        = document.getElementById('btn-prev');
const modeSelect     = document.getElementById('mode-select');
const methodSelect   = document.getElementById('method-select');
const graphContainer = document.getElementById('graph-container');
const graphLabel     = document.getElementById('graph-label');
const algorithmView  = document.getElementById('algorithm-view');
const stepDescription= document.getElementById('step-description');
const stepCounter    = document.getElementById('step-counter');
const userInputFields= document.getElementById('user-input-fields');
const transTableView = document.getElementById('transition-table-view');


async function renderGraph(dot) {
    try {
        const element = await viz.renderSVGElement(dot);
        element.removeAttribute('width');
        element.removeAttribute('height');
        element.setAttribute('preserveAspectRatio', 'xMidYMid meet');
        element.style.width   = '100%';
        element.style.height  = '100%';
        element.style.display = 'block';
        graphContainer.innerHTML = '';
        graphContainer.appendChild(element);
    } catch (e) { console.error(e); }
}

function renderTransitionTable(highlightStates = [], highlightSymbol = null) {
    if (!currentDfa) {
        transTableView.innerHTML = '<p class="placeholder-text">Initialize to see the table.</p>';
        return;
    }

    const states   = currentDfa.states;
    const alphabet = currentDfa.alphabet;

    let html = '<table class="trans-table"><thead><tr>';
    html += '<th class="trans-header-cell">State</th>';
    alphabet.forEach(sym => {
        const hl = sym === highlightSymbol;
        html += `<th class="trans-header-cell${hl ? ' sym-highlight' : ''}">${sym}</th>`;
    });
    html += '</tr></thead><tbody>';

    states.forEach(state => {
        const isHl     = highlightStates.includes(state);
        const isAccept = currentDfa.acceptStates.has(state);
        const isStart  = state === currentDfa.startState;

        let label = state;
        if (isStart && isAccept) label = '→★ ' + state;
        else if (isStart)        label = '→ '  + state;
        else if (isAccept)       label = '★ '  + state;

        html += `<tr class="${isHl ? 'row-highlight' : ''}">`;
        html += `<td class="trans-state-cell${isHl ? ' state-active' : ''}${isAccept ? ' accept-state' : ''}">${label}</td>`;

        alphabet.forEach(sym => {
            const target  = currentDfa.transitions[state]?.[sym] || '-';
            const cellHl  = isHl && sym === highlightSymbol;
            html += `<td class="trans-data-cell${cellHl ? ' cell-active' : ''}">${target}</td>`;
        });
        html += '</tr>';
    });

    html += '</tbody></table>';
    transTableView.innerHTML = html;
}

modeSelect.addEventListener('change', (e) => {
    userInputFields.classList.toggle('hidden', e.target.value === 'random');
});

methodSelect.addEventListener('change', () => {
    if (currentDfa) initializeMinimization();
});

btnGenerate.addEventListener('click', () => {
    try {
        if (modeSelect.value === 'random') {
            currentDfa = DFA.generateRandom();
        } else {
            currentDfa = parseUserInput();
        }
        originalDfa = currentDfa.clone();
        initializeMinimization();
    } catch (err) {
        alert('Error: ' + err.message);
    }
});

btnReset.addEventListener('click', () => {
    currentDfa = null;
    originalDfa = null;
    steps = [];
    currentStepIdx = -1;
    renderGraph(`digraph G { node [fontname="Helvetica"]; "Start" [shape=none]; "Start" -> "Configure" }`);
    algorithmView.innerHTML = '<p class="placeholder-text">Algorithm steps will appear here.</p>';
    transTableView.innerHTML = '<p class="placeholder-text">Initialize to see the table.</p>';
    stepDescription.textContent = 'Configure and click Initialize to start...';
    stepCounter.classList.add('hidden');
    updateButtons();
});

btnNext.addEventListener('click', () => {
    if (currentStepIdx < steps.length - 1) { currentStepIdx++; displayStep(); }
});

btnPrev.addEventListener('click', () => {
    if (currentStepIdx > 0) { currentStepIdx--; displayStep(); }
});

function parseUserInput() {
    const transStr  = document.getElementById('input-trans').value.trim();
    const acceptStr = document.getElementById('input-accept').value.trim();

    if (!transStr) throw new Error('Transitions cannot be empty');

    const states      = [];
    const stateSet    = new Set();
    const transitions = {};
    const alphabet    = new Set();
    let   startState  = null;

    const lines = transStr.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('//'));

    lines.forEach(line => {
        const stateMatch = line.match(/^([A-Za-z0-9_]+)\s*:\s*(.+)$/);
        if (!stateMatch) throw new Error(`Invalid format: "${line}". Use: A: 0->B, 1->C`);

        const state = stateMatch[1];
        if (!stateSet.has(state)) { stateSet.add(state); states.push(state); }
        if (!startState) startState = state;
        if (!transitions[state]) transitions[state] = {};

        stateMatch[2].split(',').map(t => t.trim()).forEach(trans => {
            const m = trans.match(/^([^\s]+)\s*->\s*([A-Za-z0-9_]+)$/);
            if (!m) throw new Error(`Invalid transition: "${trans}". Use: symbol->State`);
            alphabet.add(m[1]);
            transitions[state][m[1]] = m[2];
        });
    });

    const alphabetArray = Array.from(alphabet);

    let acceptStates = [];
    if (acceptStr) {
        acceptStates = acceptStr.split(',').map(s => s.trim()).filter(s => s);
        acceptStates.forEach(s => {
            if (!stateSet.has(s)) throw new Error(`Accept state "${s}" not in transitions`);
        });
    }

    states.forEach(state => {
        alphabetArray.forEach(sym => {
            if (!transitions[state] || !transitions[state][sym])
                throw new Error(`Missing transition: state ${state} on symbol "${sym}"`);
        });
    });

    return new DFA(states, alphabetArray, transitions, startState, acceptStates);
}

function initializeMinimization() {
    steps = [];
    currentStepIdx = 0;

    if (methodSelect.value === 'table') {
        minimizeTableFilling();
    } else {
        minimizePartitioning();
    }

    steps.unshift({
        type: 'initial',
        message: `Initial DFA has ${currentDfa.states.length} states. Starting ${methodSelect.value === 'table' ? 'Table Filling (Myhill-Nerode)' : 'Partitioning'} method...`,
    });

    stepCounter.classList.remove('hidden');
    document.getElementById('total-steps').textContent = steps.length;
    displayStep();
    updateButtons();
}

function displayStep() {
    const step = steps[currentStepIdx];
    document.getElementById('current-step').textContent = currentStepIdx + 1;
    stepDescription.textContent = step.message;

    if (step.type === 'initial') {
        renderGraph(originalDfa.toDot());
        graphLabel.textContent = 'Initial DFA';
        algorithmView.innerHTML = '<p class="placeholder-text">Algorithm will begin on next step...</p>';
        renderTransitionTable([], null);

    } else if (step.type === 'final') {
        renderGraph(step.dfa.toDot());
        graphLabel.textContent = `Minimized: ${originalDfa.states.length} → ${step.dfa.states.length} states`;
        algorithmView.innerHTML = `<p style="color:#10b981;font-weight:700;font-size:0.9rem;">✓ Done! Merged: ${step.groups.map(g => '{' + g.join(',') + '}').join(' | ')}</p>`;
        renderTransitionTable([], null);

    } else if (step.type === 'table') {
        renderGraph(originalDfa.toDot(step.highlight || []));
        graphLabel.textContent = 'Processing...';
        renderTable(step.tableData, currentDfa.states, step.highlight || []);
        renderTransitionTable(step.highlight || [], step.currentSym || null);

    } else if (step.type === 'partition') {
        renderGraph(originalDfa.toDot([], step.partition, step.activeStates || []));
        graphLabel.textContent = 'Processing...';
        renderPartitions(step.partition, step.activeStates || []);
        renderTransitionTable(step.activeStates || [], null);
    }

    updateButtons();
}

function minimizeTableFilling() {
    const states   = currentDfa.states;
    const n        = states.length;
    const pairKey  = (a, b) => [a, b].sort().join('-');
    const table    = {};

    for (let i = 0; i < n; i++)
        for (let j = i + 1; j < n; j++)
            table[pairKey(states[i], states[j])] = false;

    steps.push({
        type: 'table',
        tableData: { ...table },
        highlight: [],
        currentSym: null,
        message: 'Initialize table — all pairs start unmarked (potentially equivalent).',
    });

    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            const s1 = states[i], s2 = states[j];
            if (currentDfa.acceptStates.has(s1) !== currentDfa.acceptStates.has(s2)) {
                table[pairKey(s1, s2)] = true;
                steps.push({
                    type: 'table',
                    tableData: { ...table },
                    highlight: [s1, s2],
                    currentSym: null,
                    message: `Mark (${s1}, ${s2}) — one accepts, the other doesn't.`,
                });
            }
        }
    }

    let changed = true;
    while (changed) {
        changed = false;
        for (let i = 0; i < n; i++) {
            for (let j = i + 1; j < n; j++) {
                const s1  = states[i], s2 = states[j];
                const key = pairKey(s1, s2);
                if (table[key]) continue;

                for (let sym of currentDfa.alphabet) {
                    const t1 = currentDfa.transitions[s1][sym];
                    const t2 = currentDfa.transitions[s2][sym];
                    if (t1 !== t2 && table[pairKey(t1, t2)]) {
                        table[key] = true;
                        changed = true;
                        steps.push({
                            type: 'table',
                            tableData: { ...table },
                            highlight: [s1, s2],
                            currentSym: sym,
                            message: `Mark (${s1}, ${s2}) — on '${sym}', they go to (${t1}, ${t2}) which is already marked.`,
                        });
                        break;
                    }
                }
            }
        }
    }

    steps.push({
        type: 'table',
        tableData: { ...table },
        highlight: [],
        currentSym: null,
        message: 'Table complete. Unmarked pairs are equivalent and will be merged.',
    });

    const groups    = buildEquivalenceGroups(states, table, pairKey);
    const minimized = buildMinimizedDfa(groups);

    steps.push({
        type: 'final',
        dfa: minimized,
        groups: groups,
        message: `Minimized DFA: ${groups.map(g => '{' + g.join(',') + '}').join(', ')}`,
    });
}

function minimizePartitioning() {
    const states       = currentDfa.states;
    const acceptStates = states.filter(s =>  currentDfa.acceptStates.has(s));
    const nonAccept    = states.filter(s => !currentDfa.acceptStates.has(s));

    let currentPartition = [];
    if (nonAccept.length)    currentPartition.push(nonAccept);
    if (acceptStates.length) currentPartition.push(acceptStates);

    steps.push({
        type: 'partition',
        partition: currentPartition.map(g => [...g]),
        activeStates: [],
        message: 'Initial partition P₀: separate accepting and non-accepting states.',
    });

    let iteration = 1;
    while (true) {
        let splitOccurred = false;
        const nextPartition = [];

        for (let gi = 0; gi < currentPartition.length; gi++) {
            const group = currentPartition[gi];
            if (group.length <= 1) { nextPartition.push(group); continue; }

            const subGroups = [];
            for (let state of group) {
                let placed = false;
                for (let sub of subGroups) {
                    const rep = sub[0];
                    let identical = true;
                    for (let sym of currentDfa.alphabet) {
                        const t1 = currentDfa.transitions[state][sym];
                        const t2 = currentDfa.transitions[rep][sym];
                        if (getGroupIdx(currentPartition, t1) !== getGroupIdx(currentPartition, t2)) {
                            identical = false; break;
                        }
                    }
                    if (identical) { sub.push(state); placed = true; break; }
                }
                if (!placed) subGroups.push([state]);
            }

            if (subGroups.length > 1) {
                splitOccurred = true;
                const tempPartition = [
                    ...nextPartition,
                    ...subGroups,
                    ...currentPartition.slice(gi + 1)
                ];
                steps.push({
                    type: 'partition',
                    partition: tempPartition.map(g => [...g]),
                    activeStates: [...group],
                    message: `Splitting {${group.join(', ')}} → ${subGroups.map(g => '{' + g.join(',') + '}').join(' + ')}`,
                });
            }
            nextPartition.push(...subGroups);
        }

        currentPartition = nextPartition;

        steps.push({
            type: 'partition',
            partition: currentPartition.map(g => [...g]),
            activeStates: [],
            message: splitOccurred
                ? `Iteration ${iteration}: Groups split. Now ${currentPartition.length} groups.`
                : `Iteration ${iteration}: No further splits — partition is stable.`,
        });

        if (!splitOccurred) break;
        iteration++;
    }

    const minimized = buildMinimizedDfa(currentPartition);
    steps.push({
        type: 'final',
        dfa: minimized,
        groups: currentPartition,
        message: `Minimized DFA: ${currentPartition.map(g => '{' + g.join(',') + '}').join(', ')}`,
    });
}

function getGroupIdx(partition, state) {
    return partition.findIndex(g => g.includes(state));
}

function buildEquivalenceGroups(states, table, pairKey) {
    const parent = {};
    states.forEach(s => parent[s] = s);
    const find  = x => parent[x] === x ? x : (parent[x] = find(parent[x]));
    const union = (x, y) => { const px = find(x), py = find(y); if (px !== py) parent[px] = py; };

    for (let i = 0; i < states.length; i++)
        for (let j = i + 1; j < states.length; j++)
            if (!table[pairKey(states[i], states[j])])
                union(states[i], states[j]);

    const groups = {};
    states.forEach(s => {
        const root = find(s);
        if (!groups[root]) groups[root] = [];
        groups[root].push(s);
    });
    return Object.values(groups);
}

function buildMinimizedDfa(groups) {
    const stateToGroup = {};
    groups.forEach((g, idx) => g.forEach(s => stateToGroup[s] = 'G' + idx));

    const newStates      = groups.map((_, idx) => 'G' + idx);
    const newTransitions = {};
    const newAccept      = new Set();
    let   newStart       = '';

    groups.forEach((group, idx) => {
        const rep   = group[0];
        const gName = 'G' + idx;
        newTransitions[gName] = {};
        currentDfa.alphabet.forEach(a => {
            newTransitions[gName][a] = stateToGroup[currentDfa.transitions[rep][a]];
        });
        if (group.some(s => currentDfa.acceptStates.has(s))) newAccept.add(gName);
        if (group.includes(currentDfa.startState)) newStart = gName;
    });

    const namedStates = groups.map(g => `{${g.join(',')}}`);
    const namedTrans  = {};
    const namedAccept = [];
    let   namedStart  = '';

    newStates.forEach((gs, i) => {
        const name = namedStates[i];
        namedTrans[name] = {};
        currentDfa.alphabet.forEach(a => {
            const targetIdx   = newStates.indexOf(newTransitions[gs][a]);
            namedTrans[name][a] = namedStates[targetIdx];
        });
        if (newAccept.has(gs)) namedAccept.push(name);
        if (newStart === gs)   namedStart = name;
    });

    return new DFA(namedStates, currentDfa.alphabet, namedTrans, namedStart, namedAccept);
}

function renderTable(tableData, states, highlightPair = []) {
    const pairKey = (a, b) => [a, b].sort().join('-');
    let html = '<div style="display:inline-flex;flex-direction:column;">';

    for (let i = 1; i < states.length; i++) {
        html += '<div style="display:flex;">';
        html += `<div class="table-cell header">${states[i]}</div>`;
        for (let j = 0; j < i; j++) {
            const key     = pairKey(states[i], states[j]);
            const marked  = tableData[key] ? 'marked' : '';
            const current = (highlightPair.includes(states[i]) && highlightPair.includes(states[j])) ? 'current' : '';
            html += `<div class="table-cell ${marked} ${current}">${tableData[key] ? '✕' : ''}</div>`;
        }
        html += '</div>';
    }

    html += '<div style="display:flex;margin-left:45px;">';
    for (let j = 0; j < states.length - 1; j++) {
        html += `<div class="table-cell header">${states[j]}</div>`;
    }
    html += '</div></div>';
    algorithmView.innerHTML = html;
}

function renderPartitions(partitions, activeStates = []) {
    let html = '<div class="partitions-container">';
    partitions.forEach((group, i) => {
        const color    = GROUP_COLORS[i % GROUP_COLORS.length];
        const bg       = GROUP_FILLS[i % GROUP_FILLS.length];
        const isActive = activeStates.length > 0 && group.some(s => activeStates.includes(s));
        html += `<div class="partition-group" style="border-color:${color};background:${bg};${isActive ? `box-shadow:0 0 0 3px ${color}55;` : ''}">
                    <div class="partition-label" style="color:${color}">Group ${i + 1}${isActive ? ' ⟵ splitting' : ''}</div>
                    <div class="partition-states">{${group.join(', ')}}</div>
                 </div>`;
    });
    html += '</div>';
    algorithmView.innerHTML = html;
}

function updateButtons() {
    btnNext.disabled = currentStepIdx >= steps.length - 1;
    btnPrev.disabled = currentStepIdx <= 0;
}

renderGraph(`digraph G { node [fontname="Helvetica"]; "Start" [shape=none]; "Start" -> "Configure" }`);