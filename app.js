// Updated TPDDL Calculator with Correct Charge Structure
class TPDDLCalculator {
    constructor() {
        this.calculationResults = {};
        this.currentAdmin = null;
        this.isAdminMode = false;

        // Admin users
        this.adminUsers = {
            'swati.jain': 'Swati Jain',
            'rakesh.kumar': 'Rakesh Kumar',
            'priya.sharma': 'Priya Sharma',
            'amit.singh': 'Amit Singh',
            'neha.gupta': 'Neha Gupta'
        };

        // Analytics data
        this.analyticsData = {
            totalClicks: 1247,
            todayClicks: 23,
            weeklyClicks: 156,
            monthlyClicks: 1247
        };

        // Updated Charge Rates as per senior guidance
        this.chargeRates = {
            ppac: 0.0736,              // 7.36% - UPDATED
            pta: 0.07,                 // 7%
            surcharge: 0.08,           // 8%
            electricityTax: 0.05       // 5%
        };

        // Tariff data (keeping existing structure)
        this.tariffData = {
            "Domestic": {
                "loadUnit": "kW",
                "unitsConsumedUnit": "kWh",
                "fixedChargeSlabs": [
                    {"limit": 2, "rate": 20, "description": "Up to 2 kW"},
                    {"limit": 5, "rate": 50, "description": "2-5 kW"},
                    {"limit": 15, "rate": 100, "description": "5-15 kW"},
                    {"limit": 25, "rate": 200, "description": "15-25 kW"},
                    {"limit": "Infinity", "rate": 250, "description": "Above 25 kW"}
                ],
                "energyChargesSlabs": [
                    {"limit": 200, "rate": 3.00, "description": "0-200 units", "subsidyEligible": true},
                    {"limit": 400, "rate": 4.50, "description": "201-400 units", "subsidyRate": 0.50}, // subsidyRate here is not used by new logic
                    {"limit": 800, "rate": 6.50, "description": "401-800 units"},
                    {"limit": 1200, "rate": 7.00, "description": "801-1200 units"},
                    {"limit": "Infinity", "rate": 8.00, "description": "Above 1200 units"}
                ],
                "freeUnitsLimit": 200,
                "fixedSubsidy201_400": 800,
            },
            "Non-Domestic": {
                "loadUnit": "kVA",
                "unitsConsumedUnit": "kVAh",
                "fixedChargePerLoadUnit": 250,
                "energyChargesSlabs": [
                    {"limit": 3000, "rate": 6.00, "description": "Up to 3000 units"},
                    {"limit": "Infinity", "rate": 8.50, "description": "Above 3000 units"}
                ]
            },
            "Industrial": {
                "loadUnit": "kVA",
                "unitsConsumedUnit": "kVAh",
                "fixedChargePerLoadUnit": 250,
                "energyChargesSlabs": [
                    {"limit": "Infinity", "rate": 7.75, "description": "All units"}
                ]
            },
            "Agriculture": {
                "loadUnit": "kW",
                "unitsConsumedUnit": "kWh",
                "fixedChargePerLoadUnit": 125,
                "energyChargesSlabs": [
                    {"limit": "Infinity", "rate": 1.50, "description": "All units"}
                ],
                "rebatePercentage": 0.05
            },
            "Mushroom": {
                "loadUnit": "kW",
                "unitsConsumedUnit": "kWh",
                "fixedChargePerLoadUnit": 200,
                "energyChargesSlabs": [
                    {"limit": "Infinity", "rate": 3.50, "description": "All units"}
                ],
                "rebatePercentage": 0.02
            },
            "E-Vehicle": {
                "loadUnit": "kW",
                "unitsConsumedUnit": "kWh",
                "fixedChargePerLoadUnit": 0,
                "energyChargesSlabs": [
                    {"limit": "Infinity", "rate": 4.50, "description": "All units"}
                ],
                "rebatePercentage": 0.01
            }
        };

        this.loadSavedData();
        this.initializeApp();
    }

    loadSavedData() {
        const savedTariffs = localStorage.getItem('savedTariffData');
        const savedChargeRates = localStorage.getItem('savedChargeRates');

        if (savedTariffs) {
            this.tariffData = JSON.parse(savedTariffs);
        }

        if (savedChargeRates) {
            this.chargeRates = JSON.parse(savedChargeRates);
        }
    }

    initializeApp() {
        this.setupEventListeners();
        this.updateAnalyticsDisplay();
        this.updateUnits();
        this.updateRateLabels();

        if (!localStorage.getItem('disclaimerAgreed')) {
            this.showDisclaimerModal();
        } else {
            document.getElementById('disclaimerModal').classList.add('hidden');
        }
    }

    setupEventListeners() {
        const form = document.getElementById('calculatorForm');
        if (form) form.addEventListener('submit', (e) => this.handleFormSubmit(e));

        const categorySelect = document.getElementById('consumerCategory');
        if (categorySelect) categorySelect.addEventListener('change', () => this.updateUnits());

        const recalculateBtn = document.getElementById('recalculateBtn');
        if (recalculateBtn) recalculateBtn.addEventListener('click', () => this.showPage1());

        const toggleBreakdown = document.getElementById('toggleBreakdown');
        if (toggleBreakdown) toggleBreakdown.addEventListener('click', () => this.toggleBreakdown());

        const adminLoginBtn = document.getElementById('adminLoginBtn');
        const adminLoginBtn2 = document.getElementById('adminLoginBtn2');
        if (adminLoginBtn) adminLoginBtn.addEventListener('click', () => this.showAdminLogin());
        if (adminLoginBtn2) adminLoginBtn2.addEventListener('click', () => this.showAdminLogin());

        this.setupAdminEventListeners();

        const agreeCheckbox = document.getElementById('agreeCheckbox');
        const proceedBtn = document.getElementById('proceedBtn');

        if (agreeCheckbox && proceedBtn) {
            agreeCheckbox.addEventListener('change', () => {
                proceedBtn.disabled = !agreeCheckbox.checked;
            });

            proceedBtn.addEventListener('click', () => this.handleDisclaimerAgree());
        }
    }
    
    showDisclaimerModal() {
        const modal = document.getElementById('disclaimerModal');
        if (modal) {
            modal.classList.remove('hidden');
        }
    }

    handleDisclaimerAgree() {
        const modal = document.getElementById('disclaimerModal');
        if (modal) {
            modal.classList.add('hidden');
        }
        localStorage.setItem('disclaimerAgreed', 'true');
    }

    setupAdminEventListeners() {
        const adminLoginForm = document.getElementById('adminLoginForm');
        if (adminLoginForm) adminLoginForm.addEventListener('submit', (e) => this.handleAdminLogin(e));

        const closeAdminLogin = document.getElementById('closeAdminLogin');
        const closeAdminDashboard = document.getElementById('closeAdminDashboard');
        if (closeAdminLogin) closeAdminLogin.addEventListener('click', () => this.closeAdminOverlay());
        if (closeAdminDashboard) closeAdminDashboard.addEventListener('click', () => this.closeAdminOverlay());

        const adminNavTabs = document.querySelectorAll('.admin-nav-tab');
        adminNavTabs.forEach(tab => {
            tab.addEventListener('click', () => this.switchAdminTab(tab.dataset.tab));
        });

        const exportAnalytics = document.getElementById('exportAnalytics');
        const refreshAnalytics = document.getElementById('refreshAnalytics');
        const exportChangelog = document.getElementById('exportChangelog');
        const clearChangelog = document.getElementById('clearChangelog');
        const adminCategorySelect = document.getElementById('adminCategorySelect');
        const saveTariffs = document.getElementById('saveTariffs');

        if (exportAnalytics) exportAnalytics.addEventListener('click', () => this.exportAnalyticsData());
        if (refreshAnalytics) refreshAnalytics.addEventListener('click', () => this.refreshAnalyticsData());
        if (exportChangelog) exportChangelog.addEventListener('click', () => this.exportChangelogData());
        if (clearChangelog) clearChangelog.addEventListener('click', () => this.clearChangelogHistory());
        if (adminCategorySelect) adminCategorySelect.addEventListener('change', () => this.populateTariffForm());
        if (saveTariffs) saveTariffs.addEventListener('click', () => this.saveTariffChanges());

    }

    updateUnits() {
        const categorySelect = document.getElementById('consumerCategory');
        const loadUnit = document.getElementById('loadUnit');
        const unitsUnit = document.getElementById('unitsUnit');

        if (categorySelect && loadUnit && unitsUnit) {
            const category = categorySelect.value;
            if (category && this.tariffData[category]) {
                const data = this.tariffData[category];
                loadUnit.textContent = `(${data.loadUnit})`;
                unitsUnit.textContent = `(${data.unitsConsumedUnit})`;
            }
        }
    }

    updateRateLabels() {
        document.getElementById('ptcRateLabel').textContent = (this.chargeRates.pta * 100).toFixed(2);
        document.getElementById('ppacRateLabel').textContent = (this.chargeRates.ppac * 100).toFixed(2);
        document.getElementById('surchargeRateLabel').textContent = (this.chargeRates.surcharge * 100).toFixed(2);
        document.getElementById('etaxRateLabel').textContent = (this.chargeRates.electricityTax * 100).toFixed(2);
    }

    handleFormSubmit(e) {
        e.preventDefault();

        const errorMessageDiv = document.getElementById('error-message');
        if (errorMessageDiv) {
            errorMessageDiv.textContent = '';
            errorMessageDiv.style.display = 'none';
        }

        this.trackCalculateClick();

        const calculateBtn = document.getElementById('calculateBtn');
        if (calculateBtn) {
            calculateBtn.classList.add('loading');
            calculateBtn.disabled = true;
        }

        setTimeout(() => {
            try {
                this.calculateBill();
                this.showPage2();
            } catch (error) {
                if (errorMessageDiv) {
                    errorMessageDiv.textContent = 'Error calculating bill: ' + error.message;
                    errorMessageDiv.style.display = 'block';
                }
                this.showNotification('Error calculating bill: ' + error.message, 'error');
            } finally {
                if (calculateBtn) {
                    calculateBtn.classList.remove('loading');
                    calculateBtn.disabled = false;
                }
            }
        }, 500);
    }

    trackCalculateClick() {
        let currentCount = parseInt(localStorage.getItem('calculatorClicks') || '0');
        currentCount++;
        localStorage.setItem('calculatorClicks', currentCount.toString());

        this.analyticsData.totalClicks = currentCount;
        this.analyticsData.todayClicks = Math.min(this.analyticsData.todayClicks + 1, currentCount);
        this.analyticsData.weeklyClicks = Math.min(this.analyticsData.weeklyClicks + 1, currentCount);
        this.analyticsData.monthlyClicks = currentCount;

        this.updateAnalyticsDisplay();
        console.log(`Calculate button clicked! Total clicks: ${currentCount}`);
    }

    calculateBill() {
        const categorySelect = document.getElementById('consumerCategory');
        const loadInput = document.getElementById('sanctionedLoad');
        const unitsInput = document.getElementById('unitsConsumed');
        const billingMonthInput = document.getElementById('billingMonth');

        if (!categorySelect || !loadInput || !unitsInput || !billingMonthInput) {
            throw new Error('Required form elements not found');
        }

        const category = categorySelect.value;
        const load = parseFloat(loadInput.value);
        const units = parseFloat(unitsInput.value);
        const billingMonth = billingMonthInput.value;

        if (!category || isNaN(load) || units < 0 || !billingMonth) {
            throw new Error('Please fill all required fields with valid numbers and select a month.');
        }

        const tariff = this.tariffData[category];
        if (!tariff) {
            throw new Error('Invalid consumer category selected.');
        }

        let fixedCharges = 0;
        let fixedChargeFormula = '';

        if (category === 'Domestic') {
            for (const slab of tariff.fixedChargeSlabs) {
                if (load <= slab.limit || slab.limit === 'Infinity') {
                    fixedCharges = load * slab.rate;
                    fixedChargeFormula = `${load} ${tariff.loadUnit} × ₹${slab.rate} = ₹${fixedCharges.toFixed(2)}`;
                    break;
                }
            }
        } else {
            fixedCharges = load * tariff.fixedChargePerLoadUnit;
            fixedChargeFormula = `${load} ${tariff.loadUnit} × ₹${tariff.fixedChargePerLoadUnit} = ₹${fixedCharges.toFixed(2)}`;
        }

        let energyCharges = 0;
        let remainingUnits = units;
        let previousLimit = 0;
        let energySlabBreakdown = [];

        for (const slab of tariff.energyChargesSlabs) {
            const slabLimit = slab.limit === 'Infinity' ? Infinity : slab.limit;
            const unitsInThisSlab = Math.min(remainingUnits, slabLimit - previousLimit);

            if (unitsInThisSlab > 0) {
                const slabAmount = unitsInThisSlab * slab.rate;
                energyCharges += slabAmount;
                energySlabBreakdown.push({
                    description: slab.description,
                    units: unitsInThisSlab,
                    rate: slab.rate,
                    amount: slabAmount
                });
                remainingUnits -= unitsInThisSlab;
            }

            previousLimit = slabLimit;
            if (remainingUnits <= 0) break;
        }

        const energyChargeFormula = energySlabBreakdown
            .map(slab => `${slab.units} units × ₹${slab.rate} = ₹${slab.amount.toFixed(2)}`)
            .join(' + ');

        const ptcBase = fixedCharges + energyCharges;
        const ptcAmount = ptcBase * this.chargeRates.pta;
        const ptcFormula = `${(this.chargeRates.pta * 100).toFixed(2)}% × (₹${fixedCharges.toFixed(2)} + ₹${energyCharges.toFixed(2)}) = ₹${ptcAmount.toFixed(2)}`;

        const ppacBase = fixedCharges + energyCharges;
        const ppacTotal = ppacBase * this.chargeRates.ppac;
        const ppacFormula = `${(this.chargeRates.ppac * 100).toFixed(2)}% × (₹${fixedCharges.toFixed(2)} + ₹${energyCharges.toFixed(2)}) = ₹${ppacTotal.toFixed(2)}`;

        const ppac_FC = (fixedCharges / ppacBase) * ppacTotal;
        const ppac_EC = (energyCharges / ppacBase) * ppacTotal;

        const surchargeBase = fixedCharges + energyCharges;
        const surchargeTotal = surchargeBase * this.chargeRates.surcharge;
        const surchargeFormula = `${(this.chargeRates.surcharge * 100).toFixed(2)}% × (₹${fixedCharges.toFixed(2)} + ₹${energyCharges.toFixed(2)}) = ₹${surchargeTotal.toFixed(2)}`;

        const surcharge_FC = (fixedCharges / surchargeBase) * surchargeTotal;
        const surcharge_EC = (energyCharges / surchargeBase) * surchargeTotal;

        const etaxOnEnergyCharges = energyCharges * this.chargeRates.electricityTax;
        const etaxOnPPAC_EC = ppac_EC * this.chargeRates.electricityTax;
        const etaxOnSurcharge_EC = surcharge_EC * this.chargeRates.electricityTax;

        const etaxTotal = etaxOnEnergyCharges + etaxOnPPAC_EC + etaxOnSurcharge_EC;
        const etaxFormula = `${(this.chargeRates.electricityTax * 100).toFixed(2)}% × (₹${energyCharges.toFixed(2)} + ₹${ppac_EC.toFixed(2)} + ₹${surcharge_EC.toFixed(2)}) = ₹${etaxTotal.toFixed(2)}`;

        let subsidy = 0;
        let subsidyFormula = '';
        let rebate = 0;

        if (category === 'Domestic') {
            if (units <= 200) {
                const grossBillBeforeSubsidy = fixedCharges + energyCharges + ptcAmount + ppacTotal + surchargeTotal + etaxTotal;
                subsidy = grossBillBeforeSubsidy;
                subsidyFormula = `100% subsidy on total bill for up to 200 units = ₹${subsidy.toFixed(2)}`;
            } else if (units > 200 && units <= 400) {
                subsidy = this.tariffData.Domestic.fixedSubsidy201_400;
                subsidyFormula = `Fixed subsidy of ₹${subsidy.toFixed(2)} for 201-400 units`;
            } else {
                subsidy = 0;
                subsidyFormula = `No subsidy for units above 400`;
            }
        } else if (tariff.rebatePercentage) {
            rebate = energyCharges * tariff.rebatePercentage;
        }

        const totalBill = fixedCharges + energyCharges + ptcAmount + ppacTotal + surchargeTotal + etaxTotal - subsidy - rebate;

        this.calculationResults = {
            category, load, units, billingMonth,
            fixedCharges, fixedChargeFormula,
            energyCharges, energyChargeFormula, energySlabBreakdown,
            ptcAmount, ptcFormula,
            ppacTotal, ppacFormula, ppac_FC, ppac_EC,
            surchargeTotal, surchargeFormula, surcharge_FC, surcharge_EC,
            etaxTotal, etaxFormula,
            etaxOnEnergyCharges,
            etaxOnPPAC_EC,
            etaxOnSurcharge_EC,
            subsidy, subsidyFormula, rebate,
            totalBill
        };
    }

    showPage1() {
        const page1 = document.getElementById('page1');
        const page2 = document.getElementById('page2');
        const billBreakdown = document.getElementById('billBreakdown');
        const toggleBreakdown = document.getElementById('toggleBreakdown');

        if (page1) page1.classList.add('active');
        if (page2) page2.classList.remove('active');
        if (billBreakdown) billBreakdown.classList.remove('visible');
        if (toggleBreakdown) toggleBreakdown.textContent = 'View Bill Breakdown';
    }

    showPage2() {
        const page1 = document.getElementById('page1');
        const page2 = document.getElementById('page2');
        const totalAmount = document.getElementById('totalAmount');

        if (page1) page1.classList.remove('active');
        if (page2) page2.classList.add('active');

        if (totalAmount) {
            totalAmount.textContent = `₹${this.calculationResults.totalBill.toFixed(2)}`;
        }

        this.populateBreakdown();
    }

    populateBreakdown() {
        this.updateRateLabels();

        const results = this.calculationResults;
        const noDataMessage = document.getElementById('noData-message');

        if (noDataMessage) {
            noDataMessage.style.display = 'none';
        }

        if (!results || Object.keys(results).length === 0) {
            if (noDataMessage) {
                noDataMessage.style.display = 'block';
            }
            this.clearBreakdownSections();
            return;
        }

        this.updateBreakdownItem('fixedChargesAmount', results.fixedCharges);
        this.updateFormulaDisplay('fixedChargesFormula', results.fixedChargeFormula);

        this.updateBreakdownItem('energyChargesAmount', results.energyCharges);
        this.updateFormulaDisplay('energyChargesFormula', results.energyChargeFormula);

        const energySlabDiv = document.getElementById('energySlabBreakdown');
        if (energySlabDiv && results.energySlabBreakdown) {
            energySlabDiv.innerHTML = results.energySlabBreakdown
                .map(slab => `<div class="slab-item">
                    <span>${slab.description}: ${slab.units} units × ₹${slab.rate}</span>
                    <span>₹${slab.amount.toFixed(2)}</span>
                </div>`).join('');
        }

        this.updateBreakdownItem('ptcAmount', results.ptcAmount);
        this.updateFormulaDisplay('ptcFormula', results.ptcFormula);

        this.updateBreakdownItem('ppacAmount', results.ppacTotal);
        this.updateFormulaDisplay('ppacFormula', results.ppacFormula);
        this.updateBreakdownItem('ppac_FC', results.ppac_FC);
        this.updateBreakdownItem('ppac_EC', results.ppac_EC);

        this.updateBreakdownItem('surchargeAmount', results.surchargeTotal);
        this.updateFormulaDisplay('surchargeFormula', results.surchargeFormula);
        this.updateBreakdownItem('surcharge_FC', results.surcharge_FC);
        this.updateBreakdownItem('surcharge_EC', results.surcharge_EC);

        this.updateBreakdownItem('etaxAmount', results.etaxTotal);
        this.updateFormulaDisplay('etaxFormula', results.etaxFormula);
        this.updateBreakdownItem('etax_EnergyComponent', results.etaxOnEnergyCharges);
        this.updateBreakdownItem('etax_PPAC_EC_Component', results.etaxOnPPAC_EC);
        this.updateBreakdownItem('etax_Surcharge_EC_Component', results.etaxOnSurcharge_EC);

        const subsidySection = document.getElementById('subsidySection');
        if (results.subsidy > 0) {
            if (subsidySection) {
                subsidySection.style.display = 'block';
                this.updateBreakdownItem('subsidyAmount', results.subsidy, true);
                this.updateFormulaDisplay('subsidyFormula', results.subsidyFormula);
            }
        } else {
            if (subsidySection) {
                subsidySection.style.display = 'none';
            }
        }

        this.updateBreakdownItem('finalTotalAmount', results.totalBill);
    }

    clearBreakdownSections() {
        this.updateBreakdownItem('fixedChargesAmount', 0);
        this.updateFormulaDisplay('fixedChargesFormula', '');
        this.updateBreakdownItem('energyChargesAmount', 0);
        this.updateFormulaDisplay('energyChargesFormula', '');
        const energySlabDiv = document.getElementById('energySlabBreakdown');
        if (energySlabDiv) energySlabDiv.innerHTML = '';
        this.updateBreakdownItem('ptcAmount', 0);
        this.updateFormulaDisplay('ptcFormula', '');
        this.updateBreakdownItem('ppacAmount', 0);
        this.updateFormulaDisplay('ppacFormula', '');
        this.updateBreakdownItem('ppac_FC', 0);
        this.updateBreakdownItem('ppac_EC', 0);
        this.updateBreakdownItem('surchargeAmount', 0);
        this.updateFormulaDisplay('surchargeFormula', '');
        this.updateBreakdownItem('surcharge_FC', 0);
        this.updateBreakdownItem('surcharge_EC', 0);
        this.updateBreakdownItem('etaxAmount', 0);
        this.updateFormulaDisplay('etaxFormula', '');
        this.updateBreakdownItem('etax_EnergyComponent', 0);
        this.updateBreakdownItem('etax_PPAC_EC_Component', 0);
        this.updateBreakdownItem('etax_Surcharge_EC_Component', 0);
        const subsidySection = document.getElementById('subsidySection');
        if (subsidySection) subsidySection.style.display = 'none';
        this.updateBreakdownItem('subsidyAmount', 0, true);
        this.updateFormulaDisplay('subsidyFormula', '');
        this.updateBreakdownItem('finalTotalAmount', 0);
    }

    updateBreakdownItem(elementId, amount, isNegative = false) {
        const element = document.getElementById(elementId);
        if (element) {
            const prefix = isNegative ? '-₹' : '₹';
            element.textContent = `${prefix}${Math.abs(amount).toFixed(2)}`;
        }
    }

    updateFormulaDisplay(elementId, formula) {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = formula;
        }
    }

    toggleBreakdown() {
        const billBreakdown = document.getElementById('billBreakdown');
        const toggleBreakdown = document.getElementById('toggleBreakdown');

        if (billBreakdown && toggleBreakdown) {
            const isVisible = billBreakdown.classList.contains('visible');

            if (isVisible) {
                billBreakdown.classList.remove('visible');
                toggleBreakdown.textContent = 'View Bill Breakdown';
            } else {
                billBreakdown.classList.add('visible');
                toggleBreakdown.textContent = 'Hide Bill Breakdown';
            }
        }
    }

    updateAnalyticsDisplay() {
        const realClicks = parseInt(localStorage.getItem('calculatorClicks') || '0');

        const calculationCount = document.getElementById('calculationCount');
        if (calculationCount) {
            calculationCount.textContent = realClicks > 0 ? realClicks : this.analyticsData.totalClicks;
        }

        const adminTotalClicks = document.getElementById('adminTotalClicks');
        const adminTodayClicks = document.getElementById('adminTodayClicks');
        const adminWeeklyClicks = document.getElementById('adminWeeklyClicks');
        const adminMonthlyClicks = document.getElementById('adminMonthlyClicks');
        const analyticsNoData = document.getElementById('analytics-no-data');


        if (realClicks > 0) {
            if (adminTotalClicks) adminTotalClicks.textContent = realClicks.toLocaleString();
            if (adminTodayClicks) adminTodayClicks.textContent = this.analyticsData.todayClicks;
            if (adminWeeklyClicks) adminWeeklyClicks.textContent = this.analyticsData.weeklyClicks;
            if (adminMonthlyClicks) adminMonthlyClicks.textContent = realClicks.toLocaleString();
            if (analyticsNoData) analyticsNoData.style.display = 'none';

        } else {
            if (adminTotalClicks) adminTotalClicks.textContent = this.analyticsData.totalClicks.toLocaleString();
            if (adminTodayClicks) adminTodayClicks.textContent = this.analyticsData.todayClicks;
            if (adminWeeklyClicks) adminWeeklyClicks.textContent = this.analyticsData.weeklyClicks;
            if (adminMonthlyClicks) adminMonthlyClicks.textContent = this.analyticsData.monthlyClicks.toLocaleString();
            if (analyticsNoData) analyticsNoData.style.display = 'block';

        }
    }

    showAdminLogin() {
        const adminOverlay = document.getElementById('adminOverlay');
        const adminLogin = document.getElementById('adminLogin');
        const adminDashboard = document.getElementById('adminDashboard');

        if (adminOverlay && adminLogin && adminDashboard) {
            adminOverlay.classList.remove('hidden');
            adminLogin.classList.remove('hidden');
            adminDashboard.classList.add('hidden');
        }
    }

    handleAdminLogin(e) {
        e.preventDefault();

        const usernameSelect = document.getElementById('adminUsername');
        const passwordInput = document.getElementById('adminPassword');

        if (!usernameSelect || !passwordInput) return;

        const username = usernameSelect.value;
        const password = passwordInput.value;

        if (username && this.adminUsers[username] && password === 'admin123') {
            this.currentAdmin = username;
            this.showAdminDashboard();
            this.showNotification('Login successful! Welcome to the management dashboard.', 'success');
        } else {
            this.showNotification('Invalid credentials. Please try again.', 'error');
        }
    }

    showAdminDashboard() {
        const adminLogin = document.getElementById('adminLogin');
        const adminDashboard = document.getElementById('adminDashboard');
        const currentAdminName = document.getElementById('currentAdminName');

        if (adminLogin && adminDashboard) {
            adminLogin.classList.add('hidden');
            adminDashboard.classList.remove('hidden');
        }

        if (currentAdminName && this.currentAdmin) {
            currentAdminName.textContent = this.adminUsers[this.currentAdmin];
        }

        this.updateAnalyticsDisplay();
        this.populateTariffForm();
        this.updateChangelogDisplay();
    }

    closeAdminOverlay() {
        const adminOverlay = document.getElementById('adminOverlay');
        const adminUsername = document.getElementById('adminUsername');
        const adminPassword = document.getElementById('adminPassword');

        if (adminOverlay) adminOverlay.classList.add('hidden');
        if (adminUsername) adminUsername.value = '';
        if (adminPassword) adminPassword.value = '';

        this.currentAdmin = null;
    }

    switchAdminTab(tabName) {
        const adminNavTabs = document.querySelectorAll('.admin-nav-tab');
        adminNavTabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === tabName);
        });

        const adminTabContents = document.querySelectorAll('.admin-tab-content');
        adminTabContents.forEach(content => {
            content.classList.toggle('active', content.id === `admin-${tabName}`);
        });

        if (tabName === 'tariffs') {
            this.populateTariffForm();
        } else if (tabName === 'changelog') {
            this.updateChangelogDisplay();
        }
    }

    populateTariffForm() {
        const adminCategorySelect = document.getElementById('adminCategorySelect');
        const adminTariffForm = document.getElementById('adminTariffForm');
        const tariffsNoData = document.getElementById('tariffs-no-data');

        if (!adminCategorySelect || !adminTariffForm) return;

        const selectedCategory = adminCategorySelect.value;
        const tariff = this.tariffData[selectedCategory];

        if (tariffsNoData) {
            tariffsNoData.style.display = 'none';
        }

        if (!tariff) {
            adminTariffForm.innerHTML = '';
            if (tariffsNoData) {
                tariffsNoData.style.display = 'block';
            }
            return;
        }

        let formHtml = '';

        formHtml += '<h4>Fixed Charges:</h4>';
        if (selectedCategory === 'Domestic') {
            tariff.fixedChargeSlabs.forEach((slab, index) => {
                formHtml += `
                    <div class="form-group">
                        <label for="fixedChargeRate_${index}">${slab.description} Rate (₹/kW)</label>
                        <input type="number" id="fixedChargeRate_${index}" value="${slab.rate}" step="0.01">
                    </div>
                `;
            });
        } else {
            formHtml += `
                <div class="form-group">
                    <label for="fixedChargePerLoadUnit">Rate (₹/${tariff.loadUnit})</label>
                    <input type="number" id="fixedChargePerLoadUnit" value="${tariff.fixedChargePerLoadUnit}" step="0.01">
                </div>
            `;
        }

        formHtml += '<h4>Energy Charges:</h4>';
        tariff.energyChargesSlabs.forEach((slab, index) => {
            formHtml += `
                <div class="form-group">
                    <label for="energyChargeRate_${index}">${slab.description} Rate (₹/${tariff.unitsConsumedUnit})</label>
                    <input type="number" id="energyChargeRate_${index}" value="${slab.rate}" step="0.01">
                    <input type="hidden" id="energyChargeLimit_${index}" value="${slab.limit}">
                </div>
            `;
        });

        formHtml += '<h4>Other Charges (% of base):</h4>';
        formHtml += `
            <div class="form-group">
                <label for="ppac">PPAC (%)</label>
                <input type="number" id="ppac" value="${(this.chargeRates.ppac * 100).toFixed(2)}" step="0.01">
            </div>
            <div class="form-group">
                <label for="pta">PTC (%)</label>
                <input type="number" id="pta" value="${(this.chargeRates.pta * 100).toFixed(2)}" step="0.01">
            </div>
            <div class="form-group">
                <label for="surcharge">Surcharge (%)</label>
                <input type="number" id="surcharge" value="${(this.chargeRates.surcharge * 100).toFixed(2)}" step="0.01">
            </div>
            <div class="form-group">
                <label for="electricityTax">Electricity Tax (%)</label>
                <input type="number" id="electricityTax" value="${(this.chargeRates.electricityTax * 100).toFixed(2)}" step="0.01">
            </div>
        `;

        if (selectedCategory === 'Domestic') {
            formHtml += `
                <div class="form-group">
                    <label for="freeUnitsLimit">Domestic Free Units Limit (0-200 units)</label>
                    <input type="number" id="freeUnitsLimit" value="200" step="1" disabled>
                </div>
                <div class="form-group">
                    <label for="fixedSubsidy201_400">Domestic Fixed Subsidy (201-400 units)</label>
                    <input type="number" id="fixedSubsidy201_400" value="${tariff.fixedSubsidy201_400}" step="1">
                </div>
                <div class="form-group">
                    <label for="noSubsidyLimit">Domestic No Subsidy After (units)</label>
                    <input type="number" id="noSubsidyLimit" value="400" step="1" disabled>
                </div>
            `;
        } else if (tariff.rebatePercentage !== undefined) {
            formHtml += `
                <div class="form-group">
                    <label for="rebatePercentage">${selectedCategory} Rebate Percentage</label>
                    <input type="number" id="rebatePercentage" value="${(tariff.rebatePercentage * 100).toFixed(2)}" step="0.01">
                </div>
            `;
        }

        adminTariffForm.innerHTML = formHtml;
    }

    saveTariffChanges() {
        if (!this.currentAdmin) {
            this.showNotification('Please log in as an administrator to save changes.', 'error');
            return;
        }

        const adminCategorySelect = document.getElementById('adminCategorySelect');
        const selectedCategory = adminCategorySelect.value;
        const currentTariff = this.tariffData[selectedCategory];

        if (!currentTariff) {
            this.showNotification('No tariff data found for selected category.', 'error');
            return;
        }

        const newChargeRates = { ...this.chargeRates };
        const newTariffData = JSON.parse(JSON.stringify(this.tariffData));
        const tariffToUpdate = newTariffData[selectedCategory];

        let changesMade = [];

        if (selectedCategory === 'Domestic') {
            currentTariff.fixedChargeSlabs.forEach((slab, index) => {
                const input = document.getElementById(`fixedChargeRate_${index}`);
                if (input && parseFloat(input.value) !== slab.rate) {
                    tariffToUpdate.fixedChargeSlabs[index].rate = parseFloat(input.value);
                    changesMade.push(`Fixed Charge (${slab.description}) updated from ${slab.rate} to ${input.value}`);
                }
            });
        } else {
            const input = document.getElementById('fixedChargePerLoadUnit');
            if (input && parseFloat(input.value) !== currentTariff.fixedChargePerLoadUnit) {
                tariffToUpdate.fixedChargePerLoadUnit = parseFloat(input.value);
                changesMade.push(`Fixed Charge Rate updated from ${currentTariff.fixedChargePerLoadUnit} to ${input.value}`);
            }
        }

        currentTariff.energyChargesSlabs.forEach((slab, index) => {
            const input = document.getElementById(`energyChargeRate_${index}`);
            if (input && parseFloat(input.value) !== slab.rate) {
                tariffToUpdate.energyChargesSlabs[index].rate = parseFloat(input.value);
                changesMade.push(`Energy Charge (${slab.description}) updated from ${slab.rate} to ${input.value}`);
            }
        });

        const fields = ['ppac', 'pta', 'surcharge', 'electricityTax'];
        fields.forEach(field => {
            const input = document.getElementById(field);
            const currentValue = this.chargeRates[field] * 100;
            if (input && parseFloat(input.value) !== currentValue) {
                newChargeRates[field] = parseFloat(input.value) / 100;
                changesMade.push(`${field.toUpperCase()} updated from ${currentValue.toFixed(2)}% to ${input.value}%`);
            }
        });

        if (selectedCategory === 'Domestic') {
            const fixedSubsidyInput = document.getElementById('fixedSubsidy201_400');
            if (fixedSubsidyInput && parseFloat(fixedSubsidyInput.value) !== currentTariff.fixedSubsidy201_400) {
                tariffToUpdate.fixedSubsidy201_400 = parseFloat(fixedSubsidyInput.value);
                changesMade.push(`Domestic Fixed Subsidy (201-400 units) updated from ${currentTariff.fixedSubsidy201_400} to ${fixedSubsidyInput.value}`);
            }
        } else if (currentTariff.rebatePercentage !== undefined) {
            const rebateInput = document.getElementById('rebatePercentage');
            if (rebateInput && parseFloat(rebateInput.value) !== (currentTariff.rebatePercentage * 100)) {
                tariffToUpdate.rebatePercentage = parseFloat(rebateInput.value) / 100;
                changesMade.push(`${selectedCategory} Rebate Percentage updated from ${(currentTariff.rebatePercentage * 100).toFixed(2)}% to ${rebateInput.value}%`);
            }
        }

        if (changesMade.length > 0) {
            this.chargeRates = newChargeRates;
            this.tariffData = newTariffData;

            localStorage.setItem('savedTariffData', JSON.stringify(this.tariffData));
            localStorage.setItem('savedChargeRates', JSON.stringify(this.chargeRates));

            this.showNotification('Tariff rates updated successfully!', 'success');
            this.addChangelogEntry(changesMade.join(', '), this.currentAdmin);
            this.updateRateLabels();
        } else {
            this.showNotification('No changes detected to save.', 'warning');
        }
    }

    addChangelogEntry(changes, admin) {
        const now = new Date();
        const timestamp = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')} ${now.toLocaleTimeString()}`;
        
        const changelog = JSON.parse(localStorage.getItem('changelog') || '[]');
        
        const changelogItem = {
            timestamp,
            changes,
            adminName: this.adminUsers[admin] || 'Unknown Admin'
        };

        changelog.unshift(changelogItem);
        localStorage.setItem('changelog', JSON.stringify(changelog));
        this.updateChangelogDisplay();
    }

    updateChangelogDisplay() {
        const adminChangelogList = document.getElementById('adminChangelogList');
        const changelogNoData = document.getElementById('changelog-no-data');

        if (!adminChangelogList) return;

        const changelog = JSON.parse(localStorage.getItem('changelog') || '[]');

        if (changelog.length > 0) {
            adminChangelogList.innerHTML = changelog.map(item => `
                <div class="admin-changelog-item">
                    <div class="admin-changelog-header">
                        <strong>Manual Tariff Update</strong>
                        <span class="admin-changelog-date">${item.timestamp}</span>
                    </div>
                    <div class="admin-changelog-details">
                        <p>Updated by: <strong>${item.adminName}</strong></p>
                        <p>Changes: ${item.changes}</p>
                    </div>
                </div>
            `).join('');
            if (changelogNoData) changelogNoData.style.display = 'none';
        } else {
            adminChangelogList.innerHTML = '';
            if (changelogNoData) changelogNoData.style.display = 'block';
        }
    }

    exportAnalyticsData() {
        const csvData = [
            ['Metric', 'Value'],
            ['Total Calculations', localStorage.getItem('calculatorClicks') || '0'],
            ['Today\'s Usage', this.analyticsData.todayClicks],
            ['Weekly Usage', this.analyticsData.weeklyClicks],
            ['Monthly Usage', this.analyticsData.monthlyClicks],
            ['Export Date', new Date().toLocaleDateString()],
            ['Exported By', this.adminUsers[this.currentAdmin] || 'Admin']
        ];

        const csvContent = csvData.map(row => row.join(',')).join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `tpddl-calculator-analytics-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);

        this.showNotification('Analytics data exported successfully!', 'success');
    }

    refreshAnalyticsData() {
        this.updateAnalyticsDisplay();
        this.showNotification('Analytics data refreshed!', 'success');
    }

    exportChangelogData() {
        const changelog = JSON.parse(localStorage.getItem('changelog') || '[]');

        if (changelog.length === 0) {
            this.showNotification('No change log data to export.', 'warning');
            return;
        }

        const csvData = [
            ['Timestamp', 'Change Type', 'Updated By', 'Description'],
            ...changelog.map(item => [item.timestamp, "Manual Tariff Update", item.adminName, item.changes])
        ];

        const csvContent = csvData.map(row => row.join(',')).join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `tpddl-tariff-changelog-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);

        this.showNotification('Change log exported successfully!', 'success');
    }

    clearChangelogHistory() {
        if(confirm("Are you sure you want to clear the entire changelog history? This action cannot be undone.")){
            localStorage.removeItem('changelog');
            this.updateChangelogDisplay();
            this.showNotification('Changelog history cleared successfully!', 'success');
        }
    }

    showNotification(message, type = 'success') {
        const notification = document.getElementById('notification');
        const notificationText = document.getElementById('notificationText');

        if (notification && notificationText) {
            notificationText.textContent = message;
            notification.classList.remove('hidden', 'error', 'warning', 'info');

            if (type !== 'success') {
                notification.classList.add(type);
            }

            setTimeout(() => {
                this.hideNotification();
            }, 5000);
        }
    }

    hideNotification() {
        const notification = document.getElementById('notification');
        if (notification) {
            notification.classList.add('hidden');
        }
    }
}

document.addEventListener('DOMContentLoaded', function() {
    new TPDDLCalculator();
});