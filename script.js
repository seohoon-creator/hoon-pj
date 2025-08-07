
class ChemicalReactionSimulator {
    constructor() {
        this.currentEquation = null;
        this.balancedEquation = null;
        this.reactants = [];
        this.products = [];
        this.chart = null;
        this.atomicMasses = {
            'H': 1.008, 'He': 4.003, 'Li': 6.941, 'Be': 9.012, 'B': 10.811,
            'C': 12.011, 'N': 14.007, 'O': 15.999, 'F': 18.998, 'Ne': 20.180,
            'Na': 22.990, 'Mg': 24.305, 'Al': 26.982, 'Si': 28.086, 'P': 30.974,
            'S': 32.065, 'Cl': 35.453, 'Ar': 39.948, 'K': 39.098, 'Ca': 40.078,
            'Fe': 55.845, 'Cu': 63.546, 'Zn': 65.38, 'Ag': 107.868, 'I': 126.904
        };
        this.productProperties = {
            'H2O': {
                name: '물 (Water)',
                formula: 'H₂O',
                properties: {
                    '상태': '액체',
                    '분자량': '18.015 g/mol',
                    '밀도': '1.00 g/cm³',
                    '끓는점': '100°C',
                    '어는점': '0°C',
                    '용해도': '극성 용매로 잘 용해됨',
                    '특성': '생명체의 필수 구성요소, 높은 표면장력, 높은 비열'
                },
                einsteinQuote: "물은 우주의 가장 신비로운 물질 중 하나입니다. 단순한 분자이지만 생명의 기원이 되었죠."
            },
            'CO2': {
                name: '이산화탄소 (Carbon Dioxide)',
                formula: 'CO₂',
                properties: {
                    '상태': '기체 (상온)',
                    '분자량': '44.01 g/mol',
                    '밀도': '1.98 kg/m³ (기체)',
                    '끓는점': '-78.5°C (승화)',
                    '용해도': '물에 약간 용해됨',
                    '특성': '온실가스, 식물의 광합성에 필수, 탄산음료의 원료'
                },
                einsteinQuote: "이산화탄소는 지구의 온도 조절에 중요한 역할을 합니다. 너무 많으면 문제가 되지만, 없으면 식물이 살 수 없죠."
            },
            'O2': {
                name: '산소 (Oxygen)',
                formula: 'O₂',
                properties: {
                    '상태': '기체',
                    '분자량': '32.00 g/mol',
                    '밀도': '1.43 kg/m³',
                    '끓는점': '-183°C',
                    '용해도': '물에 약간 용해됨',
                    '특성': '생명체의 호흡에 필수, 연소 반응의 촉매, 오존의 원료'
                },
                einsteinQuote: "산소는 생명의 근본입니다. 호흡과 연소, 모든 산화 반응의 핵심이죠."
            },
            'H2': {
                name: '수소 (Hydrogen)',
                formula: 'H₂',
                properties: {
                    '상태': '기체',
                    '분자량': '2.016 g/mol',
                    '밀도': '0.0899 kg/m³',
                    '끓는점': '-252.9°C',
                    '용해도': '물에 거의 용해되지 않음',
                    '특성': '가장 가벼운 원소, 연료전지의 연료, 우주에서 가장 풍부한 원소'
                },
                einsteinQuote: "수소는 우주의 기본 구성요소입니다. E=mc²의 에너지 방정식에서 핵융합의 핵심이죠."
            },
            'CH4': {
                name: '메탄 (Methane)',
                formula: 'CH₄',
                properties: {
                    '상태': '기체',
                    '분자량': '16.04 g/mol',
                    '밀도': '0.717 kg/m³',
                    '끓는점': '-161.5°C',
                    '용해도': '물에 거의 용해되지 않음',
                    '특성': '천연가스의 주성분, 강력한 온실가스, 연료로 사용'
                },
                einsteinQuote: "메탄은 탄소 화합물의 가장 단순한 형태입니다. 생명의 기원과 관련이 깊죠."
            }
        };
        this.initializeEventListeners();
        this.initializeChart();
    }

    initializeEventListeners() {
        document.getElementById('calculateBtn').addEventListener('click', () => this.calculateReaction());
        document.getElementById('molCalculateBtn').addEventListener('click', () => this.calculateMoles());
        document.getElementById('updateGraph').addEventListener('click', () => this.updateGraph());
        document.getElementById('temperature').addEventListener('input', () => this.updateTemperature());
        document.getElementById('pressure').addEventListener('input', () => this.updateGraph());
    }

    parseChemicalFormula(formula) {
        // 화학식을 파싱하여 원소와 개수를 반환
        const elements = {};
        const regex = /([A-Z][a-z]?)(\d*)/g;
        let match;
        
        while ((match = regex.exec(formula)) !== null) {
            const element = match[1];
            const count = parseInt(match[2]) || 1;
            elements[element] = (elements[element] || 0) + count;
        }
        
        return elements;
    }

    calculateMolarMass(formula) {
        const elements = this.parseChemicalFormula(formula);
        let molarMass = 0;
        
        for (const [element, count] of Object.entries(elements)) {
            if (this.atomicMasses[element]) {
                molarMass += this.atomicMasses[element] * count;
            }
        }
        
        return molarMass;
    }

    parseReaction(reactionString) {
        // 키보드 입력을 화학식으로 변환
        let converted = reactionString
            .replace(/H2O/g, 'H₂O')
            .replace(/CO2/g, 'CO₂')
            .replace(/H2/g, 'H₂')
            .replace(/O2/g, 'O₂')
            .replace(/N2/g, 'N₂')
            .replace(/CH4/g, 'CH₄')
            .replace(/SO2/g, 'SO₂')
            .replace(/NH3/g, 'NH₃')
            .replace(/(\d+)/g, (match, p1) => {
                const subscripts = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];
                return p1.split('').map(digit => subscripts[parseInt(digit)]).join('');
            });

        // 반응식을 파싱
        const parts = converted.split(/→|->|=/).map(part => part.trim());
        if (parts.length !== 2) return null;

        const reactants = parts[0].split('+').map(r => r.trim());
        const products = parts[1].split('+').map(p => p.trim());

        return { reactants, products, converted };
    }

    calculateReaction() {
        const input = document.getElementById('reactionInput').value.trim();
        if (!input) {
            alert('반응식을 입력해주세요.');
            return;
        }

        const parsed = this.parseReaction(input);
        if (!parsed) {
            alert('올바른 반응식 형식이 아닙니다. 예: H2 + O2 -> H2O');
            return;
        }

        // 입력된 반응식을 그대로 표시
        document.getElementById('balancedResult').textContent = parsed.converted;
        this.balancedEquation = parsed.converted;
        this.createMoleInputs(parsed);
        this.updateLabInterface();
    }

    createMoleInputs(parsed) {
        const container = document.getElementById('reactantInputs');
        container.innerHTML = '';
        
        parsed.reactants.forEach((reactant, index) => {
            const inputDiv = document.createElement('div');
            inputDiv.className = 'reactant-input';
            inputDiv.innerHTML = `
                <label>${reactant} 몰 수:</label>
                <input type="number" id="mole_${index}" value="1" min="0" step="0.1">
            `;
            container.appendChild(inputDiv);
        });
    }

    calculateMoles() {
        const input = document.getElementById('reactionInput').value.trim();
        const parsed = this.parseReaction(input);
        if (!parsed) return;

        const results = [];
        const reactantMoles = [];
        
        // 반응물 계산
        parsed.reactants.forEach((reactant, index) => {
            const moleInput = document.getElementById(`mole_${index}`);
            if (moleInput) {
                const moles = parseFloat(moleInput.value) || 0;
                const molarMass = this.calculateMolarMass(reactant);
                const mass = moles * molarMass;
                
                reactantMoles.push(moles);
                results.push({
                    compound: reactant,
                    type: '반응물',
                    moles: moles,
                    molarMass: molarMass.toFixed(2),
                    mass: mass.toFixed(2),
                    initialMoles: moles
                });
            }
        });

        // 한정 반응물 찾기 (가장 적은 몰 수)
        const limitingMoles = Math.min(...reactantMoles);
        
        // 반응 후 남은 반응물 계산
        results.forEach((result, index) => {
            if (result.type === '반응물') {
                const remaining = result.moles - limitingMoles;
                result.remainingMoles = remaining;
                result.remainingMass = (remaining * parseFloat(result.molarMass)).toFixed(2);
            }
        });

        // 생성물 계산 (한정 반응물 기준) - 몰 비율 1:1로 가정
        parsed.products.forEach(product => {
            const molarMass = this.calculateMolarMass(product);
            const mass = limitingMoles * molarMass;
            
            results.push({
                compound: product,
                type: '생성물',
                moles: limitingMoles,
                molarMass: molarMass.toFixed(2),
                mass: mass.toFixed(2)
            });
        });

        this.displayResults(results);
        this.animateReaction();
    }

    displayResults(results) {
        const container = document.getElementById('detailedResults');
        container.innerHTML = '';

        // 반응 전 물질 표
        const initialCard = document.createElement('div');
        initialCard.className = 'result-card';
        initialCard.innerHTML = `
            <h4>반응 전 물질</h4>
            <table class="result-table">
                <thead>
                    <tr>
                        <th>화합물</th>
                        <th>초기 몰 수 (mol)</th>
                        <th>분자량 (g/mol)</th>
                        <th>초기 질량 (g)</th>
                    </tr>
                </thead>
                <tbody>
                    ${results.filter(r => r.type === '반응물').map(result => `
                        <tr>
                            <td>${result.compound}</td>
                            <td>${result.initialMoles}</td>
                            <td>${result.molarMass}</td>
                            <td>${(result.initialMoles * parseFloat(result.molarMass)).toFixed(2)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        container.appendChild(initialCard);

        // 생성물 결과 표 (몰 수 강조)
        const resultCard = document.createElement('div');
        resultCard.className = 'result-card';
        resultCard.innerHTML = `
            <h4>🎯 생성물 결과 (몰 수 기준)</h4>
            <table class="result-table">
                <thead>
                    <tr>
                        <th>화합물</th>
                        <th>생성된 몰 수 (mol)</th>
                        <th>분자량 (g/mol)</th>
                        <th>생성된 질량 (g)</th>
                        <th>분자 수</th>
                    </tr>
                </thead>
                <tbody>
                    ${results.filter(r => r.type === '생성물').map(result => `
                        <tr>
                            <td><strong>${result.compound}</strong></td>
                            <td><strong style="color: #e53e3e; font-size: 18px;">${result.moles}</strong></td>
                            <td>${result.molarMass}</td>
                            <td>${result.mass}</td>
                            <td>${(result.moles * 6.022e23).toExponential(2)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        container.appendChild(resultCard);

        // 남은 반응물 표시 (개선된 버전)
        const remainingReactants = results.filter(r => r.type === '반응물' && r.remainingMoles > 0);
        if (remainingReactants.length > 0) {
            const remainingCard = document.createElement('div');
            remainingCard.className = 'result-card remaining-card';
            remainingCard.innerHTML = `
                <h4>🧪 남은 반응물 상세 분석</h4>
                <div class="remaining-details">
                    ${remainingReactants.map(result => `
                        <div class="remaining-item">
                            <h5>${result.compound}</h5>
                            <div class="remaining-info">
                                <p><strong>남은 몰 수:</strong> ${result.remainingMoles.toFixed(3)} mol</p>
                                <p><strong>남은 질량:</strong> ${result.remainingMass} g</p>
                                <p><strong>초기 대비 남은 비율:</strong> ${((result.remainingMoles / result.initialMoles) * 100).toFixed(1)}%</p>
                                <p><strong>상태:</strong> ${this.getCompoundState(result.compound)}</p>
                            </div>
                        </div>
                    `).join('')}
                </div>
                <div class="limiting-reagent-info">
                    <p><strong>💡 한정 반응물:</strong> ${this.findLimitingReagent(results)}</p>
                    <p><strong>📊 반응 완료도:</strong> ${this.calculateReactionCompletion(results)}%</p>
                </div>
            `;
            container.appendChild(remainingCard);
        }

        // 생성물 성질 설명 (아인슈타인 인터페이스)
        const products = results.filter(r => r.type === '생성물');
        if (products.length > 0) {
            const einsteinCard = document.createElement('div');
            einsteinCard.className = 'result-card einstein-card';
            einsteinCard.innerHTML = `
                <div class="einstein-header">
                    <div class="einstein-avatar">🧠</div>
                    <div class="einstein-info">
                        <h4>아인슈타인의 화학 강의</h4>
                        <p class="einstein-title">이론물리학자 • 상대성 이론의 창시자</p>
                    </div>
                </div>
                <div class="einstein-content">
                    ${products.map(product => {
                        const productInfo = this.productProperties[product.compound] || this.getDefaultProductInfo(product.compound);
                        return `
                            <div class="product-analysis">
                                <h5>${productInfo.name} (${productInfo.formula})</h5>
                                <div class="einstein-quote">
                                    <p>"${productInfo.einsteinQuote}"</p>
                                </div>
                                <div class="product-properties">
                                    <h6>물리적 성질:</h6>
                                    <ul>
                                        ${Object.entries(productInfo.properties).map(([key, value]) => 
                                            `<li><strong>${key}:</strong> ${value}</li>`
                                        ).join('')}
                                    </ul>
                                </div>
                                <div class="reaction-info">
                                    <p><strong>생성된 양:</strong> ${product.moles} mol (${product.mass} g)</p>
                                    <p><strong>분자 수:</strong> ${(product.moles * 6.022e23).toExponential(2)} 개</p>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            `;
            container.appendChild(einsteinCard);
        }

        // 질량 보존 확인
        const totalInitialMass = results.filter(r => r.type === '반응물')
            .reduce((sum, r) => sum + (r.initialMoles * parseFloat(r.molarMass)), 0);
        const totalProductMass = results.filter(r => r.type === '생성물')
            .reduce((sum, r) => sum + parseFloat(r.mass), 0);
        const totalRemainingMass = results.filter(r => r.type === '반응물')
            .reduce((sum, r) => sum + parseFloat(r.remainingMass || 0), 0);

        const massCard = document.createElement('div');
        massCard.className = 'result-card';
        massCard.innerHTML = `
            <h4>⚖️ 질량 보존</h4>
            <p><strong>초기 총 질량:</strong> ${totalInitialMass.toFixed(3)} g</p>
            <p><strong>생성물 총 질량:</strong> ${totalProductMass.toFixed(3)} g</p>
            <p><strong>남은 반응물 총 질량:</strong> ${totalRemainingMass.toFixed(3)} g</p>
            <p><strong>최종 총 질량:</strong> ${(totalProductMass + totalRemainingMass).toFixed(3)} g</p>
            <p style="color: ${Math.abs(totalInitialMass - (totalProductMass + totalRemainingMass)) < 0.01 ? 'green' : 'red'}">
                <strong>질량 보존 확인:</strong> ${Math.abs(totalInitialMass - (totalProductMass + totalRemainingMass)) < 0.01 ? '✓ 보존됨' : '✗ 오차 있음'}
            </p>
        `;
        container.appendChild(massCard);

        // 몰 비율 계산
        const ratioCard = document.createElement('div');
        ratioCard.className = 'result-card';
        const ratios = results.map(r => r.moles);
        const gcd = this.findGCD(ratios.filter(r => r > 0));
        const simplifiedRatios = ratios.map(r => r > 0 ? (r / gcd).toFixed(1) : '0');
        
        ratioCard.innerHTML = `
            <h4>📊 반응 몰 비율</h4>
            <p><strong>실제 몰 비율:</strong> ${ratios.map(r => r.toFixed(2)).join(' : ')}</p>
            <p><strong>간단한 정수비:</strong> ${simplifiedRatios.map(r => Math.round(parseFloat(r))).join(' : ')}</p>
        `;
        container.appendChild(ratioCard);
    }

    findGCD(numbers) {
        const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
        return numbers.reduce((acc, num) => gcd(acc, num));
    }

    updateLabInterface() {
        // 비커 애니메이션 업데이트
        const reactantLiquid = document.querySelector('.reactant-liquid');
        const productLiquid = document.querySelector('.product-liquid');
        
        reactantLiquid.style.animationDuration = '2s';
        productLiquid.style.animationDuration = '2.5s';
    }

    animateReaction() {
        // 반응 애니메이션
        const arrow = document.querySelector('.reaction-arrow');
        arrow.style.color = '#ff6b6b';
        arrow.style.transform = 'scale(1.2)';
        
        setTimeout(() => {
            arrow.style.color = '#4a5568';
            arrow.style.transform = 'scale(1)';
        }, 1000);
    }

    updateTemperature() {
        const tempK = document.getElementById('temperature').value;
        const tempC = tempK - 273.15; // 켈빈을 섭씨로 변환
        const mercury = document.getElementById('mercury');
        const tempDisplay = document.getElementById('tempDisplay');
        
        // 온도에 따른 수은 높이 조절 (200K-1000K 범위)
        const height = ((tempK - 200) / 800) * 100;
        mercury.style.height = Math.max(10, Math.min(90, height)) + '%';
        tempDisplay.textContent = `${tempC.toFixed(1)}°C (${tempK}K)`;
        
        // 온도에 따른 색상 변화
        if (tempK > 500) {
            mercury.style.background = 'linear-gradient(to top, #ff4757, #ff3838)';
        } else if (tempK > 350) {
            mercury.style.background = 'linear-gradient(to top, #ff6b7a, #ff5252)';
        } else {
            mercury.style.background = 'linear-gradient(to top, #4ecdc4, #44a08d)';
        }
    }

    initializeChart() {
        const ctx = document.getElementById('reactionChart').getContext('2d');
        
        this.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['0', '20', '40', '60', '80', '100'],
                datasets: [{
                    label: '반응 진행률 (%)',
                    data: [0, 15, 35, 60, 80, 95],
                    borderColor: '#4299e1',
                    backgroundColor: 'rgba(66, 153, 225, 0.1)',
                    tension: 0.4,
                    fill: true
                }, {
                    label: '에너지 (kJ/mol)',
                    data: [0, 25, 40, 35, 20, 5],
                    borderColor: '#ff6b6b',
                    backgroundColor: 'rgba(255, 107, 107, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: '시간 (분)'
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: '값'
                        }
                    }
                },
                plugins: {
                    title: {
                        display: true,
                        text: '반응 진행도 및 에너지 변화'
                    },
                    legend: {
                        display: true,
                        position: 'top'
                    }
                }
            }
        });
    }

    updateGraph() {
        const temp = parseFloat(document.getElementById('temperature').value);
        const pressure = parseFloat(document.getElementById('pressure').value);
        
        // 온도와 압력에 따른 반응 속도 계산 (가상의 데이터)
        const baseRate = [0, 15, 35, 60, 80, 95];
        const tempFactor = Math.pow(2, (temp - 298) / 10); // 10K마다 2배
        const pressureFactor = Math.sqrt(pressure);
        
        const newData = baseRate.map(rate => 
            Math.min(100, rate * tempFactor * pressureFactor / 2)
        );
        
        // 에너지 프로파일도 온도에 따라 조정
        const energyProfile = [0, 25, 40, 35, 20, 5];
        const newEnergyData = energyProfile.map(energy => 
            energy * (1 + (temp - 298) / 1000)
        );
        
        this.chart.data.datasets[0].data = newData;
        this.chart.data.datasets[1].data = newEnergyData;
        this.chart.update();
    }

    getCompoundState(compound) {
        const states = {
            'H2O': '액체 (상온)',
            'CO2': '기체',
            'O2': '기체',
            'H2': '기체',
            'CH4': '기체',
            'C': '고체',
            'Fe': '고체',
            'Cu': '고체'
        };
        return states[compound] || '알 수 없음';
    }

    findLimitingReagent(results) {
        const reactants = results.filter(r => r.type === '반응물');
        const limitingReactant = reactants.reduce((min, current) => 
            current.initialMoles < min.initialMoles ? current : min
        );
        return `${limitingReactant.compound} (${limitingReactant.initialMoles} mol)`;
    }

    calculateReactionCompletion(results) {
        const reactants = results.filter(r => r.type === '반응물');
        const totalInitial = reactants.reduce((sum, r) => sum + r.initialMoles, 0);
        const totalRemaining = reactants.reduce((sum, r) => sum + (r.remainingMoles || 0), 0);
        const reacted = totalInitial - totalRemaining;
        return ((reacted / totalInitial) * 100).toFixed(1);
    }

    getDefaultProductInfo(compound) {
        return {
            name: `${compound} (알 수 없는 화합물)`,
            formula: compound,
            properties: {
                '상태': '알 수 없음',
                '분자량': '계산 필요',
                '특성': '분석 필요'
            },
            einsteinQuote: "이 화합물에 대해서는 더 많은 연구가 필요합니다. 과학은 항상 새로운 발견을 기다리고 있죠."
        };
    }
}

// 시뮬레이터 초기화
document.addEventListener('DOMContentLoaded', () => {
    new ChemicalReactionSimulator();
});
