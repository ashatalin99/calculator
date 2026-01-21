/**
 * Pure calculation function for testing and reusability
 * @param {number} basePrice - Base price from CMS
 * @param {Array<{id: string, percent: number}>} defects - Selected defects
 * @param {boolean} debug - Enable debug logging (default: false)
 * @returns {number} Final price (always >= 1.00)
 */
function calculateFinalPrice(basePrice, defects, debug = false) {
    const startPrice = parseFloat(basePrice) || 0;
    let result = startPrice;

    // Validation
    if (isNaN(result) || result <= 0) {
        console.error('[Calculator] Invalid base price:', basePrice, '| Returning minimum $1.00');
        return 1.00;
    }

    // Extract percentages and sort by severity (DESC)
    const percents = defects.map(d => d.percent).sort((a, b) => b - a);

    if (debug && defects.length > 0) {
        console.log('[Calculator] Starting calculation:', {
            basePrice: startPrice,
            defectsCount: defects.length,
            discounts: percents.join('%, ') + '%'
        });
    }

    // Apply each discount multiplicatively
    for (let i = 0; i < percents.length; i++) {
        const decimalPercentage = percents[i] / 100;
        const preBefore = result;
        result = result * (1 - decimalPercentage);

        if (debug) {
            console.log(`  [${i + 1}] Apply ${percents[i]}%: $${preBefore.toFixed(2)} → $${result.toFixed(2)}`);
        }
    }

    // Round to 2 decimals for currency
    result = Math.round(result * 100) / 100;

    // Enforce minimum price
    const beforeClamp = result;
    result = Math.max(1.00, result);

    if (result === 1.00 && beforeClamp < 1.00) {
        console.warn('[Calculator] Minimum price enforced: $' + beforeClamp.toFixed(2) + ' → $1.00');
    }

    if (debug) {
        console.log('[Calculator] Final price:', {
            calculated: beforeClamp,
            final: result,
            minimumEnforced: result === 1.00 && beforeClamp < 1.00
        });
    }

    return result;
}

function Calculator() {
    this.calculatePrice = new CalculatePrice();
    this.addRemovePercent = new AddRemovePercents();
    this._percents = [];

    this.setInitialAttributes = function(price, tabs) {
        for (const tab of tabs) {
            const percent = tab.dataset.percent;
            const decimalPercent = percent / 100;
            // Store as number (remove .toFixed() which returns string)
            tab.dataset.price = Math.round(price * decimalPercent * 100) / 100;
        }
    }

    this.setInitPrice = function(price) {
        this.initPrice = parseFloat(price); // Preserve decimals
    }

    this.setPrice = function(price) {
        this.price = parseFloat(price); // Preserve decimals
    }

    this.resetPrice = function() {
        this.price = this.calculatePrice.recalculatePrice(this._percents, this.getPriceCondition().initPrice);
    }

    this.setCondition = function(condition) {
        this.condition = condition;
    }

    this.addPercent = function(percents) {
        this.addRemovePercent.add(this._percents, percents);
    }

    this.removePercent = function(id) {
        this.addRemovePercent.remove(this._percents, id);
    }

    this.resetPercent = function() {
        this.addRemovePercent.reset();
    }

    this.getPriceCondition = function() {
        return {
            initPrice: this.initPrice,
            price: this.price,
            condition: this.condition,
            percents: this._percents 
        }
    }
}

function CalculatePrice() {
    this.subtract = function(value, percent) {
        return value - (value * percent);
    }

    this.getPercentages = function(array) {
        const newArray = Object.values(array).map(obj => obj.percent);
        return newArray;
    }

    this.recalculatePrice = function(array, initialValue) {
        // Use the pure calculation function
        return calculateFinalPrice(initialValue, array);
    }
}

function AddRemovePercents() {
    this.add = function(percents, newPercents) {
        if (!Array.isArray(newPercents)) {
            console.error('newPercents must be an array');
            return;
        }

        // Add only items that don't already exist
        newPercents.forEach(newItem => {
            if (!percents.some(obj => obj.id === newItem.id)) {
                percents.push(newItem);
            }
        });
    }

    this.remove = function(percents, idToRemove) {
        const index = percents.findIndex(obj => obj.id === idToRemove);
        if (index !== -1) {
            percents.splice(index, 1);
        }
    }

    this.reset = function() {
        return []
    }

}

function showTabContents(calculator, links) {
    for (const tabLink of links) {
        tabLink.addEventListener('click', (evt) => {
            calculator.setInitPrice(evt.currentTarget.dataset.price);
            calculator.setPrice(evt.currentTarget.dataset.price);
            calculator.setCondition(evt.currentTarget.dataset.condition);
            updateUIElements(calculator.getPriceCondition());
            openTab(evt); 
        })
    }
    setTooltipPosition(20, 0);
    checkDefectConditions(calculator);
}

function updatePrice(calculator) {
    const checkBoxes = document.querySelectorAll('#FormDeviceCondition input[type=checkbox]');

    for (const checkBox of checkBoxes) {
        const percentValue = parseFloat(checkBox.value);

        // Validate checkbox value
        if (isNaN(percentValue) || percentValue < 0) {
            console.error('Invalid checkbox percent:', checkBox.value);
            continue;
        }

        checkBox.addEventListener('change', (evt) => {
            if (evt.target.checked) {
                // Add to defects array
                const itemsData = {
                    id: evt.target.id,
                    percent: percentValue
                };
                calculator.addPercent([itemsData]);

                console.log('[Calculator] Defect added:', {
                    id: evt.target.id,
                    percent: percentValue + '%',
                    totalDefects: calculator._percents.length
                });

                // CRITICAL FIX: Always recalculate from base price (order-independent)
                calculator.resetPrice();
                updateUIElements(calculator.getPriceCondition());

                console.log('[Calculator] Price updated:', calculator.getPriceCondition().price);
            } else {
                // Remove from defects and recalculate
                calculator.removePercent(evt.target.id);

                console.log('[Calculator] Defect removed:', {
                    id: evt.target.id,
                    totalDefects: calculator._percents.length
                });

                calculator.resetPrice();
                updateUIElements(calculator.getPriceCondition());

                console.log('[Calculator] Price updated:', calculator.getPriceCondition().price);
            }
        });
    }
}

function checkDefectConditions(calculator) {
    const conditionSelectors = document.querySelectorAll('.quote-condition-choices input');
    const defectsList = document.querySelector('[data-id=quote-condition-data]');
    const checkBoxes = document.querySelectorAll('#FormDeviceCondition input[type=checkbox]');

    // CRITICAL FIX: Attach checkbox listeners ONCE on initialization (not on every radio change)
    updatePrice(calculator);

    for (const selector of conditionSelectors) {
        selector.addEventListener('change', (evt) => {
            if (evt.target.id === 'has_defects') {
                defectsList.style.display = "block";
                // Enable checkboxes instead of re-attaching listeners
                checkBoxes.forEach(cb => cb.disabled = false);
            } else {
                defectsList.style.display = "none";
                // Disable checkboxes
                checkBoxes.forEach(cb => cb.disabled = true);
                calculator.setPrice(calculator.getPriceCondition().initPrice);
                calculator.resetPercent();
                resetCheckBoxes();
                updateUIElements(calculator.getPriceCondition());
            }
        });
    }
}

function openTab(evt) {
    const tabContent = document.getElementsByClassName('tab-content');
    const tabLinks = document.getElementsByClassName('tab-header-link');
    const defectsData = document.querySelector('[data-id=quote-condition-data]');
    const noDefectsSelector = document.getElementById('no_defects');
    const withDefectsSelector = document.querySelector('[data-id=has_defects]');
   
    for (const content of tabContent) {
        content.classList.remove('active'); 
    }

    for (const tabLink of tabLinks) {
        tabLink.className = tabLink.className.replace(' active', '');
    }

    document.getElementById(evt.currentTarget.dataset.condition).classList.add('active');
    evt.currentTarget.className += ' active';  
      
    if (evt.currentTarget.dataset.condition === 'newSealed') {
        withDefectsSelector.style.display = 'none';
        defectsData.style.display = 'none';
        noDefectsSelector.checked = true;
    } else {
        withDefectsSelector.style.display = 'block';
        resetCheckBoxes();
    }
}

function resetCheckBoxes() {
    const checkBoxes = document.querySelectorAll('#FormDeviceCondition input[type=checkbox]');
    for (const checkBox of checkBoxes) {
        if (checkBox.checked) {
            checkBox.checked = false;
            checkBox.dispatchEvent(new Event('change'));
        }
    }
}

function updateUIElements(data) {
    // Format price as currency with 2 decimals
    const formattedPrice = parseFloat(data.price).toFixed(2);
    // NOTE: Typo in HTML: "priceToDispaly" should be "priceToDisplay"
    document.querySelector('[data-id=priceToDispaly]').textContent = formattedPrice;
    document.getElementById('device_price').value = formattedPrice;
    document.getElementById('gadget_cosmetic_condition').value = data.condition;
}

function setTooltipPosition(x, y) {
    const tooltips = document.querySelectorAll('.tooltip');
    for (const tooltip of tooltips) {
        tooltip.addEventListener('mouseover', (evt) => {
            const tooltipContent = evt.currentTarget.querySelector('.tooltiptext-wrapper');
            const current = evt.currentTarget;
            tooltipContent.style.left = evt.pageX + current.scrollLeft - current.offsetLeft + x + 'px';
            tooltipContent.style.top = evt.pageY + current.scrollTop - current.offsetTop + y + 'px';
        })
    }
}

document.addEventListener('DOMContentLoaded', () => {
    console.log('[Calculator] Initializing...');

    const activeTab = document.querySelector('.tab-header-link.active');
    const tabs = document.querySelectorAll('.tab-header-link:not(.active)');
    const tabLinks = document.querySelectorAll('.tab-header-link');

    // Sanitize and validate base price from CMS
    const rawPrice = activeTab.dataset.price;
    const price = parseFloat(rawPrice);
    const condition = activeTab.dataset.condition;

    console.log('[Calculator] CMS Data:', {
        rawPrice: rawPrice,
        parsedPrice: price,
        condition: condition,
        tabCount: tabs.length
    });

    // Validation with fallback
    if (!rawPrice || rawPrice.trim() === '' || isNaN(price) || price <= 0) {
        console.error('[Calculator] ❌ CRITICAL: Invalid base price from CMS:', {
            rawValue: rawPrice,
            parsedValue: price,
            reason: !rawPrice ? 'empty/null' : isNaN(price) ? 'not a number' : 'zero or negative'
        });
        console.warn('[Calculator] Using fallback price: $1.00');

        alert('Price information unavailable. Please contact support or refresh the page.');

        // Set fallback minimum price
        const fallbackPrice = 1.00;
        activeTab.dataset.price = fallbackPrice;

        // Initialize with fallback
        const calculator = new Calculator();
        calculator.setInitialAttributes(fallbackPrice, tabs);
        calculator.setInitPrice(fallbackPrice);
        calculator.setPrice(fallbackPrice);
        calculator.setCondition(condition);
        updateUIElements(calculator.getPriceCondition());
        showTabContents(calculator, tabLinks);

        console.log('[Calculator] ⚠️ Initialized with fallback (check CMS configuration)');
        return;
    }

    // Normal initialization
    const calculator = new Calculator();
    calculator.setInitialAttributes(price, tabs);
    calculator.setInitPrice(price);
    calculator.setPrice(price);
    calculator.setCondition(condition);
    updateUIElements(calculator.getPriceCondition());
    showTabContents(calculator, tabLinks);

    console.log('[Calculator] ✓ Initialized successfully:', {
        basePrice: price,
        condition: condition,
        ready: true
    });
});