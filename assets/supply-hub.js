'use strict';

// Lesson sheet, columns B and G–H. A blank rate stays null.
const lessons = {
    Slime: [
        { row: 7, supply: 'Glue', perStudent: 90, unit: 'mL' },
        { row: 8, supply: 'Activator', perStudent: 20, unit: 'mL' },
        { row: 9, supply: 'Food coloring', perStudent: null, unit: 'batch' },
        // G10 gives 25 g per student. The older F10 formula used 20 g.
        { row: 10, supply: 'Shaving cream', perStudent: 25, unit: 'g' },
        { row: 11, supply: 'Bowls', perStudent: 1, unit: 'each' },
        { row: 12, supply: 'Popsicle sticks', perStudent: 1, unit: 'each' },
        { row: 13, supply: 'Ziploc bags', perStudent: 1, unit: 'each' }
    ],
    'Paper Circuits': [
        { row: 14, supply: 'Paper circuit templates', perStudent: 1, unit: 'each' },
        { row: 15, supply: '3V coin battery', perStudent: 1, unit: 'each' },
        { row: 16, supply: 'Copper tape', perStudent: null, unit: 'batch' },
        { row: 17, supply: 'LEDs', perStudent: 1, unit: 'each' },
        { row: 18, supply: 'Color pens/markers', perStudent: null, unit: 'batch' }
    ]
};

// Inventory sheet, columns C and E–G. The supply name joins the two sheets.
const inventory = {
    '3V coin battery':       { row: 5, capacity: 1, unit: 'each', issuedUnit: 'each' },
    'Activator':             { row: 6, capacity: 946, unit: 'mL', issuedUnit: 'bottle' },
    'Bowls':                 { row: 7, capacity: 1, unit: 'each', issuedUnit: 'each' },
    'Color pens/markers':    { row: 8, capacity: null, unit: null, issuedUnit: 'batch' },
    'Copper tape':           { row: 9, capacity: null, unit: null, issuedUnit: 'batch' },
    'Food coloring':         { row: 10, capacity: null, unit: null, issuedUnit: 'batch' },
    'Glue':                  { row: 11, capacity: 3784, unit: 'mL', issuedUnit: 'bottle' },
    'LEDs':                  { row: 12, capacity: null, unit: null, issuedUnit: 'batch' },
    'Paper circuit templates': { row: 13, capacity: 1, unit: 'each', issuedUnit: 'each' },
    'Popsicle sticks':       { row: 14, capacity: 1, unit: 'each', issuedUnit: 'each' },
    'Shaving cream':         { row: 15, capacity: 311, unit: 'g', issuedUnit: 'can' },
    'Ziploc bags':           { row: 16, capacity: 1, unit: 'each', issuedUnit: 'each' }
};

function calculateSupplyList(lesson, classSize) {
    return lessons[lesson].map(line => {
        const pack = inventory[line.supply];
        let needed = null;
        let issued = 'Check manually';
        if (line.perStudent !== null && pack.capacity > 0 && line.unit === pack.unit) {
            // Use 110 / 100 so exact package boundaries round correctly.
            needed = classSize * line.perStudent * 110 / 100;
            const quantity = Math.ceil(needed / pack.capacity);
            const plural = quantity > 1 && pack.issuedUnit !== 'each' ? 's' : '';
            issued = `${quantity} ${pack.issuedUnit}${plural}`;
        }
        return { ...line, pack, needed, issued };
    });
}

function element(tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
}

function renderSupplyList(list, lines) {
    list.replaceChildren();
    for (const line of lines) {
        const row = document.createElement('div');
        row.dataset.supply = line.supply;
        row.append(element('dt', line.supply), element('dd', line.issued));
        list.append(row);
    }
}

const lessonInput = document.getElementById('lesson');
const sizeInput = document.getElementById('class-size');
const results = document.getElementById('supply-list');
const lookup = document.getElementById('lookup');
const showLookup = document.getElementById('show-lookup');
const steps = document.getElementById('lookup-steps');

function closeWalkthrough() {
    lookup.hidden = true;
    showLookup.setAttribute('aria-expanded', 'false');
    showLookup.textContent = 'Show how it works';
    results.querySelector('.lookup-result')?.classList.remove('lookup-result');
}

function updateCalculator() {
    closeWalkthrough();
    const valid = sizeInput.validity.valid;
    sizeInput.setAttribute('aria-invalid', String(!valid));
    document.getElementById('calculator-error').textContent =
        valid ? '' : 'Enter a whole class size from 1 to 500.';
    showLookup.disabled = !valid;
    const lines = valid ? calculateSupplyList(lessonInput.value, sizeInput.valueAsNumber) : [];
    renderSupplyList(results, lines);
}

// Each lookup step shows its workbook address and the cells used in the match.
function sheetStep(address, columns, values) {
    const step = document.createElement('li');
    step.append(element('strong', address));
    const cells = document.createElement('dl');
    cells.className = 'matched-row';
    for (const [index, column] of columns.entries()) {
        const cell = document.createElement('div');
        cell.append(element('dt', column), element('dd', values[index]));
        cells.append(cell);
    }
    step.append(cells);
    return step;
}

function playWalkthrough() {
    const lesson = lessonInput.value;
    const size = sizeInput.valueAsNumber;
    const supply = lesson === 'Slime' ? 'Glue' : '3V coin battery';
    const lines = calculateSupplyList(lesson, size);
    const line = lines.find(item => item.supply === supply);
    const format = number => number.toLocaleString('en-US', { maximumFractionDigits: 3 });
    const amount = `${line.perStudent} ${line.unit}`;
    const capacity = `${format(line.pack.capacity)} ${line.pack.unit}`;
    const total = `${format(line.needed)} ${line.unit}`;

    const lessonRow = sheetStep(`Lesson · row ${line.row}`,
        ['Lesson', 'Supply', 'Per student'], [lesson, supply, amount]);
    const stockRow = sheetStep(`Inventory · row ${line.pack.row}`,
        ['Supply', 'Capacity', 'Issue unit'], [supply, capacity, line.pack.issuedUnit]);
    const math = document.createElement('li');
    math.append(element('strong', 'Add 10% and round up'),
        element('span', `${size} × ${amount} × 1.10 = ${total}`),
        element('span', `${total} ÷ ${capacity} → round up to ${line.issued}`));
    const result = document.createElement('li');
    result.append(element('strong', 'Issued in the supply list'), element('span', `${supply} · ${line.issued}`));
    steps.replaceChildren(lessonRow, stockRow, math, result);

    // Fresh result rows also restart the final CSS highlight on replay.
    renderSupplyList(results, lines);
    const match = Array.from(results.children).find(row => row.dataset.supply === supply);
    match.classList.add('lookup-result');
    lookup.hidden = false;
    showLookup.setAttribute('aria-expanded', 'true');
    showLookup.textContent = 'Replay walkthrough';
}

lessonInput.addEventListener('change', updateCalculator);
sizeInput.addEventListener('input', updateCalculator);
showLookup.addEventListener('click', playWalkthrough);
document.getElementById('close-lookup').addEventListener('click', () => {
    closeWalkthrough();
    showLookup.focus();
});
updateCalculator();

// The fulfillment example is a separate request. Its checkboxes are its state.
function setupFulfillment() {
    const lines = calculateSupplyList('Slime', 15);
    const checklist = document.getElementById('packing-list');
    const progress = document.getElementById('packing-progress');
    renderSupplyList(document.getElementById('instructor-list'), lines);

    for (const line of lines) {
        const label = document.createElement('label');
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        label.append(checkbox, element('span', line.supply), element('small', line.issued));
        checklist.append(label);
    }

    function updateProgress() {
        const packed = checklist.querySelectorAll('input:checked').length;
        const complete = packed === lines.length;
        progress.classList.toggle('complete', complete);
        const status = complete ? 'Request complete' : 'In progress';
        progress.textContent = `${status} · ${packed} of ${lines.length} packed`;
    }
    checklist.addEventListener('change', updateProgress);
    const arrow = document.querySelector('.handoff-arrow');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting) {
                arrow.classList.add('arrived');
                observer.disconnect();
            }
        });
        observer.observe(arrow);
    }
    updateProgress();
}
setupFulfillment();
