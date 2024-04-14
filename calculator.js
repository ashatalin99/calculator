
function Calculator() {
    this.percents = []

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

    this.setCondition = function(condition) {
        this.condition = condition;
    }

    this.setPushToPercents = function(newPercents) {
        if (Array.isArray(newPercents)) {
            this.percents.push(...newPercents);
            //console.log('New objects added to array:', this._percentNumbers);
        } 
    }

    this.setPopFromPercents = function(idToRemove) {
        const index = this.percents.findIndex(obj => obj.id === idToRemove);
        if (index !== -1) {
            this.percents.splice(index, 1);
            //console.log('Array after removing object with ID', idToRemove + ':', this._percentNumbers);
        }
    }

    this.getPriceCondition = function() {
        return {
            initPrice: this.initPrice,
            price: this.price,
            condition: this.condition,
            percents: this.percents 
        }
    }
}

function showTabContents(calculator, links) {
    for (const tabLink of links) {
        tabLink.addEventListener('click', (evt) => {
            calculator.setInitPrice(evt.currentTarget.dataset.price);
            calculator.setPrice(evt.currentTarget.dataset.price);
            calculator.setCondition(evt.currentTarget.dataset.condition);
            updateUIElements(calculator.getPriceCondition());
            console.log(calculator.getPriceCondition());
            openTab(evt); 
        })
    }
    setTooltipPosition(20, 0);
    checkDefectConditions(calculator);
}

function updatePrice(calculator) {
    const checkBoxes = document.querySelectorAll('#FormDeviceCondition input[type=checkbox]');
    const subtract = function(value, percent) {
        return value - (value * percent);
    }

    const getPercentages = function(array) {
        var newArray = array.map(function(obj) {
            return obj.percent; 
        });
        return newArray;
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

    for( const checkBox of checkBoxes) {
        const percentValue = parseInt(checkBox.value);
        const decimalPercent = percentValue / 100;
        
        checkBox.addEventListener('change', (evt) => {
            if (evt.target.checked) {
                const val = parseInt(Math.round(subtract(calculator.getPriceCondition().price, decimalPercent)).toFixed());
                calculator.setPrice(val);
                const itemsData = {
                    id: evt.target.id,
                    percent: evt.target.value
                }
                calculator.setPushToPercents([itemsData]);
                updateUIElements(calculator.getPriceCondition());
                evt.stopImmediatePropagation();
            } else if (!evt.target.checked) {
                calculator.setPopFromPercents(evt.target.id);
                const percentages = getPercentages(Object.values(calculator.getPriceCondition().percents));
                calculator.setPrice(parseInt(recalculatePrice(percentages, calculator.getPriceCondition().initPrice)));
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
                calculator.setPrice(calculator.getPriceCondition.initPrice);
                //calculator.setPercentNumbersToNull = [];
                //console.log(data)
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