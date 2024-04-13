function UpdatePrice() {
    
    const obj = {
        initPrice: Number,
        price: Number,
        condition: '',
        _percentNumbers: [],

        set setInitPrice(setInitPrice) {
            this.initPrice = parseInt(setInitPrice);
        },

        set setPrice(stNewPrice) {
            this.price = parseInt(stNewPrice);
        },

        set setCondition(setNewCondition) {
            this.condition = setNewCondition;
        },

        set setPushToPercentNumbers(newPercentNumbers) {
            if ((Array.isArray(newPercentNumbers)) && (!this._percentNumbers.some(obj => obj.id === newPercentNumbers.id))) {
                this._percentNumbers.push(...newPercentNumbers);
                //console.log('New objects added to array:', this._percentNumbers);
            } 
            // else {
            //     console.error('Please provide an array');
            // }
        },

        set setPopFromPercentNumbers(idToRemove) {
            const index = this._percentNumbers.findIndex(obj => obj.id === idToRemove);
            if (index !== -1) {
                this._percentNumbers.splice(index, 1);
                //console.log('Array after removing object with ID', idToRemove + ':', this._percentNumbers);
            } else {
                //console.log('Object with ID', idToRemove, 'not found in the array');
            }
        },

        set setPercentNumbersToNull(emptyArray) {
            this._percentNumbers = emptyArray;//.splice(0, this._percentNumbers.length);
            //console.log('Array has been emptied :', this._percentNumbers);
        },

        get getPercentNumbers() {
            return this._percentNumbers;
        },

        get getPriceObj() {
            return {
                initPrice: parseInt(this.initPrice),
                price: parseInt(this.price),
                condition: this.condition,
                percentNumbers: this.getPercentNumbers,
            }
        },
    }

    //console.log(obj);
    return obj;
}

function updateUIElements(price, condition) {
    document.querySelector('[data-id=priceToDispaly]').textContent = price;
    document.getElementById('device_price').value = price;
    document.getElementById('gadget_cosmetic_condition').value = condition;
}

function setPriceAttributes(price) {
    const tabs = document.querySelectorAll('.tab-header-link:not(.active)');
    for (const tab of tabs) {
        const percent  = tab.dataset.percent;
        const decimalPercent = percent / 100;
        tab.dataset.price = Math.round(price * decimalPercent).toFixed();
    }
};

function checkDefectConditions(data) {
    const conditionSelectors = document.querySelectorAll('.quote-condition-choices input');
    const defectsList = document.querySelector('[data-id=quote-condition-data]');
    
    for (const selector of conditionSelectors) {
        selector.addEventListener('change', (evt) => {
            
            if (evt.target.id === 'has_defects') {
                defectsList.style.display = "block";
                initNewPrice(data);
            } else {
                defectsList.style.display = "none";
                data.setPrice = data.getPriceObj.initPrice;
                data.setPercentNumbersToNull = [];
                //console.log(data)
                resetCheckBoxes();
                updateUIElements(data.getPriceObj.price, data.getPriceObj.condition);
            } 
           
        })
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

function initNewPrice(data) {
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
                
                const val = parseInt(Math.round(subtract(data.getPriceObj.price, decimalPercent)).toFixed());
                data.setPrice = val;
           
                const itemsData = {
                    id: evt.target.id,
                    percent: evt.target.value
                }
                data.setPushToPercentNumbers =  [itemsData];
                updateUIElements(data.getPriceObj.price, data.getPriceObj.condition);
                //console.log(data);
                evt.stopImmediatePropagation();
            } else if (!evt.target.checked) {
                data.setPopFromPercentNumbers = evt.target.id;
                const percentages = getPercentages(Object.values(data.getPriceObj.percentNumbers));
                data.setPrice = parseInt(recalculatePrice(percentages, data.getPriceObj.initPrice));
                updateUIElements(data.getPriceObj.price, data.getPriceObj.condition);
                //console.log(data);
                evt.stopImmediatePropagation();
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

function getTabContents(data) {
    const tabLinks = document.getElementsByClassName('tab-header-link');
    
    for (const tabLink of tabLinks) {
        tabLink.addEventListener('click', (evt) => {
            data.setInitPrice = evt.currentTarget.dataset.price;
            data.setPrice = evt.currentTarget.dataset.price;
            data.setCondition = evt.currentTarget.dataset.condition;
            updateUIElements(data.getPriceObj.initPrice, data.getPriceObj.condition);
            //console.log(data.getPriceObj);
            openTab(evt); 
        })
    }
    checkDefectConditions(data);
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
    const price = activeTab.dataset.price;
    const condition = activeTab.dataset.condition;
    setPriceAttributes(price);
    const updateData = new UpdatePrice();
    const initPrice = updateData.setInitPrice = price;
    const updatedCondition = updateData.setCondition = condition;
    updateData.setPrice = price;
    updateUIElements(initPrice, updatedCondition);
    //console.log(updateData.getPriceObj);
    setTooltipPosition(20, 0);
    getTabContents(updateData);
});