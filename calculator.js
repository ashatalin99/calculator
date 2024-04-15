
function Calculator() {
    this.calculatePrice = new CalculatePrice();
    this.addRemovePercent = new AddRemovePercents();
    this._percents = [];

    this.setInitialAttributes = function(price, tabs) {
        for (const tab of tabs) {
            const percent  = tab.dataset.percent;
            const decimalPercent = percent / 100;
            tab.dataset.price = Math.round(price * decimalPercent).toFixed();
        }
    }

    this.setInitPrice = function(price) {
        this.initPrice = parseInt(price);
    }

    this.setPrice = function(price) {
        this.price = parseInt(price);
    }

    this.resetPrice = function() {
        this.price = parseInt(this.calculatePrice.recalculatePrice(this._percents, this.getPriceCondition().initPrice));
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
        const percents = this.getPercentages(array); 
        let result = initialValue;
        for (let i = 0; i < percents.length; i++) {
            const decimalPercentage = percents[i] / 100;
            const subtraction = result * decimalPercentage;
            result -= subtraction;
        }
        return Math.round(result).toFixed();
    }
}

function AddRemovePercents() {
    this.add = function(percents, newPercents) {
        if ((Array.isArray(newPercents) && (!percents.some(obj => obj.id === newPercents.id)))) {
            percents.push(...newPercents);
        } 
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

    for( const checkBox of checkBoxes) {
        const percentValue = parseInt(checkBox.value);
        const decimalPercent = percentValue / 100;
        
        checkBox.addEventListener('change', (evt) => {
            if (evt.target.checked) {
                const val = parseInt(Math.round(calculator.calculatePrice.subtract(calculator.getPriceCondition().price, decimalPercent)).toFixed());
                calculator.setPrice(val);
                const itemsData = {
                    id: evt.target.id,
                    percent: parseInt(evt.target.value)
                }
                calculator.addPercent([itemsData]);
                updateUIElements(calculator.getPriceCondition());
                evt.stopImmediatePropagation();
            } else if (!evt.target.checked) {
                calculator.removePercent(evt.target.id);
                calculator.resetPrice();
                updateUIElements(calculator.getPriceCondition());
                evt.stopImmediatePropagation();
            }
        })
    }
}

function checkDefectConditions(calculator) {
    const conditionSelectors = document.querySelectorAll('.quote-condition-choices input');
    const defectsList = document.querySelector('[data-id=quote-condition-data]');
    
    for (const selector of conditionSelectors) {
        selector.addEventListener('change', (evt) => {
            if (evt.target.id === 'has_defects') {
                defectsList.style.display = "block";
                updatePrice(calculator);
            } else {
                defectsList.style.display = "none";
                calculator.setPrice(calculator.getPriceCondition().initPrice);
                calculator.resetPercent();
                resetCheckBoxes();
                updateUIElements(calculator.getPriceCondition());
            } 
           
        })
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
    document.querySelector('[data-id=priceToDispaly]').textContent = data.price;
    document.getElementById('device_price').value = data.price;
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

document.addEventListener('DOMContentLoaded', (evt) => {
    const activeTab = document.querySelector('.tab-header-link.active');
    const tabs = document.querySelectorAll('.tab-header-link:not(.active)');
    const tabLinks = document.querySelectorAll('.tab-header-link');
    const price = activeTab.dataset.price;
    const condition = activeTab.dataset.condition;
    const calculator = new Calculator();
    calculator.setInitialAttributes(price, tabs);
    calculator.setInitPrice(price);
    calculator.setPrice(price);
    calculator.setCondition(condition);
    updateUIElements(calculator.getPriceCondition());
    showTabContents(calculator, tabLinks);
});