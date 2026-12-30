// Save settings to localStorage before the page is unloaded
window.addEventListener('beforeunload', saveSettings);

// load the toggle settings of a specific toggle element
function loadToggleSetting(elementName, defaultState = 'expanded') {
    const toggleState = localStorage.getItem(elementName + 'State') || defaultState;
    const element = document.getElementById(elementName);
    toggleState === 'expanded' ? element.classList.add('show') : element.classList.remove('show');
}

function loadCheckedSetting(elementName, defaultValue) {
    const element = document.getElementById(elementName);
    if (!element) return;
    const checked = localStorage.getItem(elementName) || defaultValue;
    element.checked = checked === 'true';
}

function setButtonBorders(showBorders) {
    const show = Boolean(showBorders);
    const setting = document.getElementById('showButtonBorders');
    if (setting) {
        setting.checked = show;
    }
    document.body.classList.toggle('hide-button-borders', !show);
    saveCheckedSetting('showButtonBorders');
}

function loadValueSetting(elementName, defaultValue) {
    const element = document.getElementById(elementName);
    if (!element) return;
    element.value = localStorage.getItem(elementName) || defaultValue;
}

// save the settings of a toggle element to localStorage
function saveToggleSetting(elementName) {
    const element = document.getElementById(elementName);
    if (!element) return;
    const matchReportFormCollapsed = element.classList.contains('show') ? 'expanded' : 'collapsed';
    localStorage.setItem(elementName + 'State', matchReportFormCollapsed);
}

// save the value of a specific element to localStorage
function saveValueSetting(elementName) {
    const element = document.getElementById(elementName);
    if (!element) return;
    const elementValue = element.value;
    localStorage.setItem(elementName, elementValue);
}

// save the value of a specific element to localStorage
function saveCheckedSetting(elementName) {
    const element = document.getElementById(elementName);
    if (!element) return;
    const checked = element.checked;
    localStorage.setItem(elementName, checked);
}

function normalizeChallengeTypes(includeMoves, includeCubes, changedElementName = null) {
    if (includeMoves || includeCubes) {
        return { includeMoves, includeCubes };
    }
    if (changedElementName === 'challengeMoves') {
        return { includeMoves: false, includeCubes: true };
    }
    if (changedElementName === 'challengeCubes') {
        return { includeMoves: true, includeCubes: false };
    }
    return { includeMoves: false, includeCubes: true };
}

function enforceChallengeTypeSelection(changedElementName = null) {
    const movesElement = document.getElementById('challengeMoves');
    const cubesElement = document.getElementById('challengeCubes');
    if (!movesElement || !cubesElement) return;

    const normalized = normalizeChallengeTypes(
        movesElement.checked,
        cubesElement.checked,
        changedElementName
    );
    movesElement.checked = normalized.includeMoves;
    cubesElement.checked = normalized.includeCubes;
    saveCheckedSetting('challengeMoves');
    saveCheckedSetting('challengeCubes');
}

// Load settings from localStorage
function loadSettings() {
    // Theme Selection
    loadValueSetting('themeSelection', 'system-theme');
    loadValueSetting('challengeOrder', 'level');
    loadCheckedSetting('challengeMoves', 'false');
    loadCheckedSetting('challengeCubes', 'true');
    enforceChallengeTypeSelection();
    loadCheckedSetting('showStatisticDetails', 'true');
    showStatisticDetails = document.getElementById('showStatisticDetails').checked;
    loadCheckedSetting('showButtonBorders', 'true');
    setButtonBorders(document.getElementById('showButtonBorders').checked);
    const boardThemeSelection = localStorage.getItem('boardThemeSelection');
    if (boardThemeSelection === 'felt' || boardThemeSelection === 'classic') {
        localStorage.setItem('boardThemeSelection', 'moss');
    }
    loadValueSetting('boardThemeSelection', 'moss');
    loadValueSetting('heatMapTypeSelection', 'missedChecker');
    loadValueSetting('acceptedLostEquity', '0.011');
    loadValueSetting('doubtfulLostEquity', '0.030');
    loadValueSetting('prettyBadLostEquity', '0.060');
    loadValueSetting('veryBadLostEquity', '0.120');
    themeSelectionChanged();
    setBoardTheme(document.getElementById('boardThemeSelection').value);
    if (typeof setHeatMapType === 'function') {
        setHeatMapType(document.getElementById('heatMapTypeSelection').value);
    }
}

// Save settings to localStorage
function saveSettings() {
    // Settings
    saveValueSetting('themeSelection'); 
    saveValueSetting('challengeOrder');
    saveCheckedSetting('challengeMoves');
    saveCheckedSetting('challengeCubes');
    saveCheckedSetting('showStatisticDetails');
    saveCheckedSetting('showButtonBorders');
    saveValueSetting('boardThemeSelection');
    saveValueSetting('heatMapTypeSelection');
    saveValueSetting('acceptedLostEquity'); 
    saveValueSetting('doubtfulLostEquity'); 
    saveValueSetting('prettyBadLostEquity'); 
    saveValueSetting('veryBadLostEquity'); 
}