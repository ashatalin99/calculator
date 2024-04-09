function setPrice(price, condition) {
    document.querySelector('[data-id=priceToDispaly]').textContent = price;
    document.getElementById('device_price').value = price;
    document.getElementById('gadget_cosmetic_condition').value = condition;
}

function toggleConditionDataSelectors() {
    const conditionSelectors = document.querySelectorAll('.quote-condition-choices input');
    for (const selector of conditionSelectors) {
        selector.addEventListener('change', (evt) => {
            document.querySelector('[data-id=quote-condition-data]').style.display = "none";
            if (evt.target.id === 'has_defects') {
                document.querySelector('[data-id=quote-condition-data]').style.display = "block";
            } 
        })
    }
}

function openTab(evt, tabName) {
    let tabContent, tabLinks;
    tabContent = document.getElementsByClassName('tab-content');
    
    for (const content of tabContent) {
        content.classList.remove('active'); 
    }
    
    tabLinks = document.getElementsByClassName('tab-header-link');

    for (const tabLink of tabLinks) {
        tabLink.className = tabLink.className.replace(' active', '');
    }

    document.getElementById(tabName).classList.add('active');
    evt.currentTarget.className += ' active';

    if (tabName === 'newSealed') {
        document.querySelector('[data-id=has_defects]').style.display = 'none';
        document.querySelector('[data-id=quote-condition-data]').style.display = 'none';
    } else {
        document.querySelector('[data-id=has_defects]').style.display = 'block';
    }

    setPrice(evt.currentTarget.dataset.price, evt.currentTarget.dataset.condition);
}

function calculatePrice(price) {

    let priceObj = {
        initPrice: parseInt(document.getElementById('device_price').value),
        items: []
    };

    const tabLinks = document.getElementsByClassName('tab-header-link');
    const priceToDispaly = document.querySelector('[data-id=priceToDispaly]');
    const priceSelectors = document.querySelectorAll('#FormDeviceCondition input[type=checkbox]');
    
    for (const link of tabLinks) {
        link.addEventListener('click', (evt) => {
            const condition = link.dataset.condition;
            openTab(evt, condition);
            priceObj.initPrice = parseInt(document.getElementById('device_price').value);
            document.getElementById('gadget_cosmetic_condition').value = condition;
            const updatedPercentages = getPercentages(Object.values(priceObj.items));
            const recalcPrice = recalculatePrice(updatedPercentages, priceObj.initPrice);
            priceToDispaly.textContent = recalcPrice;
            document.getElementById('device_price').value = recalcPrice;
        })
    }

    const subtract = function(value, percent) {
        return value - (value * percent);
    }

    const recalculatePrice = function(percentages, initialValue) {
        let result = initialValue;
        for (let i = 0; i < percentages.length; i++) {
            const decimalPercentage = percentages[i] / 100;
            const subtraction = result * decimalPercentage;
            result -= subtraction;
        }
        return Math.round(result).toFixed();
    }

    const updateObjectById = function(array, newObj) {
        var existingObj = array.find(obj => obj.id === newObj.id);
        if (!existingObj) {
            array.push(newObj);
        }
    }

    const removeObjectById = function(array, idToRemove) {
        const updated = array.filter(obj => obj.id !== idToRemove);
        return updated;
    }

    const getPercentages = function(array) {
        var newArray = array.map(function(obj) {
            return obj.percent; 
        });
        return newArray;
    }

    for( const selector of priceSelectors) {
        const percentValue = parseInt(selector.value);
        const decimalPercent = percentValue / 100;
     
        selector.addEventListener('change', (evt) => {
            if (evt.target.checked) {
                const val = Math.round(subtract(price, decimalPercent)).toFixed();
                price = val;
                const updatedPriceData = {
                    id: evt.target.id,
                    tempPrice: price,
                    percent: evt.target.value
                }
                updateObjectById(priceObj.items, updatedPriceData);
                priceToDispaly.textContent = updatedPriceData.tempPrice;
            } else if (!evt.target.checked) {
                priceObj.items = removeObjectById(priceObj.items, evt.target.id);
                const updatedPercentages = getPercentages(Object.values(priceObj.items));
                const updatedPrice = recalculatePrice(updatedPercentages, priceObj.initPrice);
                priceToDispaly.textContent = updatedPrice;
            }
        })
        
    }
}

function setTooltipPosition() {
    const tooltips = document.querySelectorAll('.tooltip');
    for (const tooltip of tooltips) {
        tooltip.addEventListener('mouseover', (evt) => {
            const tooltipContent = evt.currentTarget.querySelector('.tooltiptext-wrapper');
            const current = evt.currentTarget;
            tooltipContent.style.top = evt.pageY + current.scrollTop - current.offsetTop + 'px';
            tooltipContent.style.left = evt.pageX + current.scrollLeft - current.offsetLeft + 'px';
        })
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const activeTab = document.querySelector('.tab-header-link.active');
    const initPrice = parseInt(activeTab.dataset.price);
    document.getElementById('device_price').value = initPrice;
    document.getElementById('gadget_cosmetic_condition').value = activeTab.dataset.condition;
    setTooltipPosition();
    toggleConditionDataSelectors();
    calculatePrice(initPrice);
});