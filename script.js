// Data structure
let selectedDevices = [];
let currentActiveDevice = null;
let formData = {
    airConditioners: [],
    refrigerators: [],
    waterHeaters: [],
    evChargers: [],
    washingMachines: [],
    waterPumps: [],
    tvs: [],
    fans: [],
    lights: [],
    others: []
};

const deviceConfig = {
    airConditioner: { key: 'airConditioners', label: 'แอร์', number: 1 },
    refrigerator: { key: 'refrigerators', label: 'ตู้เย็น', number: 2 },
    waterHeater: { key: 'waterHeaters', label: 'เครื่องทำน้ำอุ่น', number: 3 },
    evCharger: { key: 'evChargers', label: 'ชาร์จรถ EV', number: 4 },
    washingMachine: { key: 'washingMachines', label: 'เครื่องซักผ้า', number: 5 },
    waterPump: { key: 'waterPumps', label: 'ปั๊มน้ำ', number: 6 },
    tv: { key: 'tvs', label: 'ทีวี', number: 7 },
    fan: { key: 'fans', label: 'พัดลมเพดาน', number: 8 },
    light: { key: 'lights', label: 'หลอดไฟ', number: 9 },
    other: { key: 'others', label: 'อื่นๆ', number: 10 }
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupTabs();
});

// Toggle device selection
function toggleDeviceTag(button) {
    const deviceType = button.dataset.device;
    
    if (button.classList.contains('active')) {
        button.classList.remove('active');
        selectedDevices = selectedDevices.filter(d => d !== deviceType);
    } else {
        button.classList.add('active');
        if (!selectedDevices.includes(deviceType)) {
            selectedDevices.push(deviceType);
        }
    }
}

// Start calculation - move to form screen
function startCalculation() {
    if (selectedDevices.length === 0) {
        alert('กรุณาเลือกอุปกรณ์อย่างน้อย 1 รายการ');
        return;
    }
    
    // Hide device selection, show main content
    document.getElementById('deviceSelectionScreen').style.display = 'none';
    document.getElementById('mainContent').style.display = 'grid';
    
    // Initialize form data for selected devices
    selectedDevices.forEach(deviceType => {
        const config = deviceConfig[deviceType];
        if (config && formData[config.key].length === 0) {
            formData[config.key].push({
                name: config.label,
                type: '12000',
                rooms: 1,
                dayHours: 1.5,
                nightHours: 1.5
            });
        }
    });
    
    // Set first device as active
    currentActiveDevice = selectedDevices[0];
    
    renderSteps();
    renderForm();
}

// Tab switching
function setupTabs() {
    const tabs = document.querySelectorAll('.tab');
    const rightPanel = document.querySelector('.right-panel');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabName = tab.dataset.tab;
            
            // Update active tab
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            // Show corresponding content
            document.querySelectorAll('.tab-content').forEach(content => {
                content.classList.remove('active');
            });
            document.getElementById(tabName + 'Tab').classList.add('active');
            
            // Change background
            rightPanel.classList.remove('bg-recommended', 'bg-environmental');
            if (tabName === 'recommended') {
                rightPanel.classList.add('bg-recommended');
            } else if (tabName === 'environmental') {
                rightPanel.classList.add('bg-environmental');
            }
        });
    });
    
    // Set initial background
    rightPanel.classList.add('bg-recommended');
}

// Render steps based on selected devices
function renderSteps() {
    const container = document.getElementById('stepsContainer');
    const dotsContainer = document.getElementById('stepsDots');
    container.innerHTML = '';
    dotsContainer.innerHTML = '';
    
    selectedDevices.forEach((deviceType, index) => {
        const config = deviceConfig[deviceType];
        const count = formData[config.key].length;
        const stepDiv = document.createElement('div');
        stepDiv.className = 'step' + (deviceType === currentActiveDevice ? ' active' : '');
        stepDiv.onclick = () => switchToDevice(deviceType);
        stepDiv.innerHTML = `
            <span class="step-number" title="จำนวน ${count} รายการ">${count}</span>
            <span>${config.label}</span>
            <span class="step-count-label">${count} รายการ</span>
        `;
        container.appendChild(stepDiv);
        
        // Create dot
        const dot = document.createElement('div');
        dot.className = 'dot' + (deviceType === currentActiveDevice ? ' active' : '');
        dot.onclick = () => {
            switchToDevice(deviceType);
            scrollToStep(index);
        };
        dotsContainer.appendChild(dot);
    });
}

// Scroll to specific step
function scrollToStep(index) {
    const container = document.getElementById('stepsContainer');
    const steps = container.children;
    if (steps[index]) {
        steps[index].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
}

// Switch to specific device tab
function switchToDevice(deviceType) {
    currentActiveDevice = deviceType;
    renderSteps();
    renderForm();
    
    // Scroll to active step
    const index = selectedDevices.indexOf(deviceType);
    scrollToStep(index);
}

// Render form based on selected devices
function renderForm() {
    const container = document.getElementById('formContainer');
    container.innerHTML = '';
    
    // Only render the active device
    if (currentActiveDevice) {
        const config = deviceConfig[currentActiveDevice];
        const section = createSection(config.label, config.key, {
            name: config.label,
            type: 'ทำลองไฟฟ้า',
            rooms: 1,
            dayHours: 1.5,
            nightHours: 1.5
        });
        container.appendChild(section);
    }
}

function createSection(title, dataKey, defaultValues) {
    const section = document.createElement('div');
    section.className = 'form-section';
    
    const items = formData[dataKey];
    if (items.length === 0) {
        items.push({...defaultValues});
    }
    
    items.forEach((item, index) => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'form-item';
        itemDiv.innerHTML = `
            <div class="section-title">
                <input 
                    type="text" 
                    class="device-name-input" 
                    value="${item.name || title}${items.length > 1 ? ' ' + (index + 1) : ''}" 
                    onchange="updateItemName('${dataKey}', ${index}, this.value)"
                    placeholder="ชื่ออุปกรณ์"
                />
                ${items.length > 1 ? `<button class="remove-btn" onclick="removeItem('${dataKey}', ${index})">ลบ ━</button>` : ''}
            </div>
            
            <div class="form-row">
                <div class="form-group">
                    <label>กำลังไฟ</label>
                    <select onchange="updateItem('${dataKey}', ${index}, 'type', this.value)" value="${item.type}">
                        <option value="9000" ${item.type === '9000' ? 'selected' : ''}>9,000 BTU (0.7 kW)</option>
                        <option value="12000" ${item.type === '12000' ? 'selected' : ''}>12,000 BTU (1.0 kW)</option>
                        <option value="18000" ${item.type === '18000' ? 'selected' : ''}>18,000 BTU (1.5 kW)</option>
                        <option value="24000" ${item.type === '24000' ? 'selected' : ''}>24,000 BTU (2.0 kW)</option>
                        <option value="inverter" ${item.type === 'inverter' ? 'selected' : ''}>อินเวอร์เตอร์ (0.5-0.8 kW)</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>จำนวน</label>
                    <div class="counter">
                        <button onclick="decrementValue('${dataKey}', ${index}, 'rooms')">━</button>
                        <span id="${dataKey}_${index}_rooms">${item.rooms}</span>
                        <button onclick="incrementValue('${dataKey}', ${index}, 'rooms')">+</button>
                    </div>
                </div>
            </div>
            
            <div class="form-row">
                <label>ชั่วโมงการใช้งาน :</label>
                <button class="icon-btn" title="Day">☀️</button>
                <div class="counter">
                    <button onclick="decrementValue('${dataKey}', ${index}, 'dayHours', 0.5)">━</button>
                    <span id="${dataKey}_${index}_dayHours">${item.dayHours}</span>
                    <button onclick="incrementValue('${dataKey}', ${index}, 'dayHours', 0.5)">+</button>
                </div>
                <button class="icon-btn" title="Night">🌙</button>
                <div class="counter">
                    <button onclick="decrementValue('${dataKey}', ${index}, 'nightHours', 0.5)">━</button>
                    <span id="${dataKey}_${index}_nightHours">${item.nightHours}</span>
                    <button onclick="incrementValue('${dataKey}', ${index}, 'nightHours', 0.5)">+</button>
                </div>
            </div>
        `;
        section.appendChild(itemDiv);
    });
    
    // Add more button
    const addBtnContainer = document.createElement('div');
    addBtnContainer.className = 'add-more-container';
    addBtnContainer.innerHTML = `
        <button class="add-more" onclick="addItem('${dataKey}', ${JSON.stringify(defaultValues).replace(/"/g, '&quot;')})">
            เพิ่มอุปกรณ์ +
        </button>
    `;
    section.appendChild(addBtnContainer);
    
    return section;
}

function addItem(dataKey, defaultValues) {
    const parsedDefaults = typeof defaultValues === 'string' ? JSON.parse(defaultValues.replace(/&quot;/g, '"')) : defaultValues;
    formData[dataKey].push({...parsedDefaults});
    renderSteps(); // Update step numbers
    renderForm();
}

function removeItem(dataKey, index) {
    formData[dataKey].splice(index, 1);
    if (formData[dataKey].length === 0) {
        const deviceType = Object.keys(deviceConfig).find(key => deviceConfig[key].key === dataKey);
        const config = deviceConfig[deviceType];
        formData[dataKey].push({
            name: config.label,
            type: '12000',
            rooms: 1,
            dayHours: 1.5,
            nightHours: 1.5
        });
    }
    renderSteps(); // Update step numbers
    renderForm();
}

function updateItem(dataKey, index, field, value) {
    formData[dataKey][index][field] = value;
}

function updateItemName(dataKey, index, value) {
    formData[dataKey][index].name = value;
}

function incrementValue(dataKey, index, field, step = 1) {
    const current = formData[dataKey][index][field];
    formData[dataKey][index][field] = current + step;
    document.getElementById(`${dataKey}_${index}_${field}`).textContent = formData[dataKey][index][field];
}

function decrementValue(dataKey, index, field, step = 1) {
    const current = formData[dataKey][index][field];
    if (current > 0) {
        formData[dataKey][index][field] = Math.max(0, current - step);
        document.getElementById(`${dataKey}_${index}_${field}`).textContent = formData[dataKey][index][field];
    }
}

// Calculate function
function calculate() {
    // Simple calculation logic
    let totalDayUsage = 0;
    let totalNightUsage = 0;
    
    // Calculate usage for all selected devices
    selectedDevices.forEach(deviceType => {
        const config = deviceConfig[deviceType];
        const items = formData[config.key];
        
        items.forEach(item => {
            let power = 1.0; // default kW
            
            // Convert BTU to kW
            switch(item.type) {
                case '9000':
                    power = 0.7;
                    break;
                case '12000':
                    power = 1.0;
                    break;
                case '18000':
                    power = 1.5;
                    break;
                case '24000':
                    power = 2.0;
                    break;
                case 'inverter':
                    power = 0.65; // average of 0.5-0.8
                    break;
                default:
                    power = 1.0;
            }
            
            totalDayUsage += item.rooms * item.dayHours * power;
            totalNightUsage += item.rooms * item.nightHours * power;
        });
    });
    
    // Add some baseline for other appliances
    totalDayUsage += 5; // baseline day usage
    totalNightUsage += 3; // baseline night usage
    
    const totalDaily = totalDayUsage + totalNightUsage;
    
    // Calculate solar size (assuming 4 peak sun hours)
    const solarSize = (totalDaily / 4).toFixed(1);
    
    // Calculate battery size (for night usage + buffer)
    const batterySize = (totalNightUsage * 1.5).toFixed(1);
    
    // Determine package
    let packageName = '--';
    if (solarSize > 10) {
        packageName = 'Signature Elite';
    } else if (solarSize > 5) {
        packageName = 'Premium Plus';
    } else if (solarSize > 0) {
        packageName = 'Basic';
    }
    
    // Update UI
    document.getElementById('solarSize').textContent = solarSize;
    document.getElementById('batterySize').textContent = batterySize;
    document.getElementById('packageName').textContent = packageName;
    document.getElementById('dayUsage').textContent = totalDayUsage.toFixed(2) + ' kWh';
    document.getElementById('nightUsage').textContent = totalNightUsage.toFixed(2) + ' kWh';
    
    // System performance
    const netCharge = (parseFloat(solarSize) * 4 - totalDaily).toFixed(2);
    document.getElementById('netCharge').textContent = netCharge + ' kWh';
    document.getElementById('systemCharge').textContent = (parseFloat(solarSize) * 0.8).toFixed(2) + ' kWh';
    document.getElementById('chargeTime').textContent = (parseFloat(batterySize) / (parseFloat(solarSize) * 0.8)).toFixed(2) + ' kWh';
    
    // Environmental impact
    const annualProduction = parseFloat(solarSize) * 4 * 365;
    const costSavings = (annualProduction * 4).toFixed(0); // 4 baht per kWh
    const co2Reduction = (annualProduction * 0.5).toFixed(0); // kg CO2
    const fuelReduction = (annualProduction * 0.05).toFixed(0); // liters
    const treesEquivalent = (annualProduction * 0.02).toFixed(0); // trees
    
    document.getElementById('energyProduced').textContent = annualProduction.toFixed(0);
    document.getElementById('savingsCost').textContent = costSavings;
    document.getElementById('co2Reduction').textContent = co2Reduction;
    document.getElementById('fuelReduction').textContent = fuelReduction;
    document.getElementById('treesEquivalent').textContent = treesEquivalent;
}


// Open device selection modal
function openDeviceModal() {
    document.getElementById('deviceModal').style.display = 'flex';
}

// Close device selection modal
function closeDeviceModal() {
    document.getElementById('deviceModal').style.display = 'none';
}

// Add new device type from modal
function addDeviceType(deviceType) {
    if (selectedDevices.includes(deviceType)) {
        alert('ประเภทอุปกรณ์นี้มีอยู่แล้ว');
        return;
    }
    
    const config = deviceConfig[deviceType];
    selectedDevices.push(deviceType);
    
    // Initialize data for new device type
    if (formData[config.key].length === 0) {
        formData[config.key].push({
            name: config.label,
            type: '12000',
            rooms: 1,
            dayHours: 1.5,
            nightHours: 1.5
        });
    }
    
    // Switch to the new device
    currentActiveDevice = deviceType;
    
    renderSteps();
    renderForm();
    closeDeviceModal();
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('deviceModal');
    if (event.target === modal) {
        closeDeviceModal();
    }
}
