document.addEventListener("DOMContentLoaded", () => {
    // --- ELEMENTOS DO SISTEMA DE LOGIN ---
    const loginOverlay = document.getElementById('loginOverlay');
    const siteContent = document.getElementById('siteContent');
    const loginForm = document.getElementById('loginForm');
    const loginEmail = document.getElementById('loginEmail');
    const loginPassword = document.getElementById('loginPassword');
    const loginError = document.getElementById('loginError');
    const loginBtn = document.getElementById('loginBtn');

    // Gerenciador do Login
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const emailValue = loginEmail.value.trim();
            const passwordValue = loginPassword.value;

            // Credenciais de segurança do sistema
            if (emailValue === "admin@ecosafra.com" && passwordValue === "agrinho2026") {
                
                if (loginBtn) {
                    const btnText = loginBtn.querySelector('span');
                    if (btnText) btnText.innerText = "Carregando Sistemas...";
                    loginBtn.style.opacity = "0.7";
                    loginBtn.style.pointerEvents = "none";
                }

                setTimeout(() => {
                    if (loginOverlay) loginOverlay.classList.add('hidden');
                    if (siteContent) siteContent.classList.add('active');
                    
                    // Força a ativação das seções visíveis iniciais de forma segura
                    const initialReveals = document.querySelectorAll('.visual-reveal');
                    initialReveals.forEach(element => {
                        element.classList.add('active');
                    });
                }, 1000);

            } else {
                loginError.innerText = "Credenciais inválidas. Verifique o e-mail e a senha.";
                loginPassword.value = "";
            }
        });
    }

    // --- ELEMENTOS DA INTERFACE PRINCIPAL ---
    const calculateBtn = document.getElementById('calculateBtn');
    const syncCalcBtn = document.getElementById('syncCalcBtn');
    const iesScore = document.getElementById('iesScore');
    const waterMetric = document.getElementById('waterMetric');
    const impactMetric = document.getElementById('impactMetric');
    const energyMetric = document.getElementById('energyMetric');
    const levelMetric = document.getElementById('levelMetric');
    const recommendationList = document.getElementById('recommendationList');
    const sliders = document.querySelectorAll('.custom-slider');
    const movingBg = document.getElementById('movingBg');

    // Marcadores das Barras do Gráfico Lateral
    const barWater = document.getElementById('barWater');
    const barBio = document.getElementById('barBio');
    const barRot = document.getElementById('barRot');
    const barEnergy = document.getElementById('barEnergy');

    const pctWater = document.getElementById('pctWater');
    const pctBio = document.getElementById('pctBio');
    const pctRot = document.getElementById('pctRot');
    const pctEnergy = document.getElementById('pctEnergy');

    // --- Efeito Parallax Otimizado (Evita travamentos usando requestAnimationFrame) ---
    if (window.innerWidth > 1024 && movingBg) {
        let ticking = false;
        document.addEventListener('mousemove', (e) => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    const moveX = (e.clientX - window.innerWidth / 2) * 0.012;
                    const moveY = (e.clientY - window.innerHeight / 2) * 0.012;
                    movingBg.style.transform = `translate(${moveX}px, ${moveY}px) scale(1.06)`;
                    ticking = false;
                });
                ticking = true;
            }
        });
    }

    // Sincronização em tempo real arrastando os Sliders manuais
    sliders.forEach(slider => {
        slider.addEventListener('input', () => {
            let valueId;
            if (slider.id === 'waterUsage') valueId = 'waterValue';
            if (slider.id === 'pesticideUsage') valueId = 'pesticideValue';
            if (slider.id === 'cropRotation') valueId = 'rotationValue';
            if (slider.id === 'solarEnergy') valueId = 'solarValue';
            
            if (valueId) {
                const targetLabel = document.getElementById(valueId);
                if (targetLabel) targetLabel.innerText = slider.value + '%';
            }
            debouncedCalculate(); // Executa cálculo otimizado sem travar
        });
    });

    // --- REVELAÇÃO AO ROLAR A TELA OTIMIZADA (Debounce de Performance) ---
    let scrollTimeout;
    const checkReveal = () => {
        if (loginOverlay && !loginOverlay.classList.contains('hidden')) return;

        const reveals = document.querySelectorAll('.visual-reveal');
        reveals.forEach(element => {
            const elementTop = element.getBoundingClientRect().top;
            const windowHeight = window.innerHeight;
            if (elementTop < windowHeight * 0.88) {
                element.classList.add('active');
            }
        });
    };
    
    window.addEventListener('scroll', () => {
        if (scrollTimeout) clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(checkReveal, 10); // Executa suavemente mitigando o lag
    });

    // --- ATUALIZAÇÃO DO GRÁFICO DE BARRAS LATERAL ---
    function updateNativeChart(water, bio, rotation, energy) {
        if(barWater) { barWater.style.width = water + '%'; if(pctWater) pctWater.innerText = water + '%'; }
        if(barBio) { barBio.style.width = bio + '%'; if(pctBio) pctBio.innerText = bio + '%'; }
        if(barRot) { barRot.style.width = rotation + '%'; if(pctRot) pctRot.innerText = rotation + '%'; }
        if(barEnergy) { barEnergy.style.width = energy + '%'; if(pctEnergy) pctEnergy.innerText = energy + '%'; }
    }

    // --- SISTEMA DE CÁLCULO DO IES ---
    function calculateIES() {
        const waterInput = document.getElementById('waterUsage');
        const pesticideInput = document.getElementById('pesticideUsage');
        const rotationInput = document.getElementById('cropRotation');
        const solarInput = document.getElementById('solarEnergy');

        // Se os elementos ainda não existirem na árvore do DOM, interrompe preventivamente para não quebrar
        if (!waterInput || !pesticideInput || !rotationInput || !solarInput) return;

        const rawWater = parseInt(waterInput.value) || 0;
        const waterScore = 100 - rawWater; 
        
        const bio = parseInt(pesticideInput.value) || 0;
        const rotation = parseInt(rotationInput.value) || 0;
        const energy = parseInt(solarInput.value) || 0;

        const score = Math.round((waterScore * 0.3) + (bio * 0.25) + (rotation * 0.25) + (energy * 0.2));

        if (iesScore) iesScore.innerText = score;

        if (waterMetric) waterMetric.innerText = rawWater + "%";
        if (impactMetric) impactMetric.innerText = Math.round((bio + rotation) / 2) + "%";
        if (energyMetric) energyMetric.innerText = energy + "%";

        let level = "Crítico";
        if (score >= 50) level = "Regular";
        if (score >= 75) level = "Sustentável";
        if (score >= 90) level = "Premium Pro";

        if (levelMetric) levelMetric.innerText = level;

        updateNativeChart(rawWater, bio, rotation, energy);
        generateRecommendations(rawWater, bio, rotation, energy, score);
    }

    // Temporizador técnico para evitar loops infinitos de processamento gráfico
    let calcTimeout;
    function debouncedCalculate() {
        clearTimeout(calcTimeout);
        calcTimeout = setTimeout(calculateIES, 15);
    }

    // --- LÓGICA DE GERAÇÃO DAS DIRETRIZES DA IA ---
    function generateRecommendations(water, bio, rotation, energy, score) {
        if (!recommendationList) return;
        recommendationList.innerHTML = "";
        const recs = [];

        if (score >= 90) {
            recs.push("🏆 <strong>Certificação Máxima Detectada:</strong> Sua propriedade atende com perfeição ao equilíbrio preconizado pelo Agrinho 2026. Continue compartilhando este modelo sustentável!");
        }
        if (water > 40) {
            recs.push("💧 <strong>Otimização de Recursos Hídricos:</strong> O consumo bruto de captação está alto (" + water + "%). Implemente sistemas de gotejamento subterrâneo e sensores de umidade para reduzir a perda por evaporação.");
        }
        if (bio < 65) {
            recs.push("🌿 <strong>Equilíbrio Defensivo:</strong> Reduza a dependência de químicos pesados. Aumente a inserção de defensivos biológicos e controle integrado de pragas (MIP).");
        }
        if (rotation < 60) {
            recs.push("🌱 <strong>Manejo Orgânico do Solo:</strong> Intensifique a rotação de culturas (como leguminosas e braquiárias). Isso quebra ciclos de pragas e fixa nitrogênio natural na terra.");
        }
        if (energy < 50) {
            recs.push("⚡ <strong>Transição Energética:</strong> Monte um arranjo de painéis solares fotovoltaicos ou biomassa para alimentar as bombas de irrigação, tornando a operação autônoma e limpa.");
        }

        if (recs.length === 0) {
            recs.push("✅ O sistema operando com ótimas taxas ecológicas. Monitore os sensores periodicamente.");
        }

        recs.forEach(text => {
            const li = document.createElement('li');
            li.innerHTML = text;
            recommendationList.appendChild(li);
        });
    }

    // --- EVENTOS DO BOTÃO DE CÁLCULO MANUAL ---
    if (calculateBtn) {
        calculateBtn.addEventListener('click', () => {
            calculateIES();
            calculateBtn.style.transform = "scale(0.95)";
            setTimeout(() => { calculateBtn.style.transform = "translateY(0) scale(1)"; }, 100);
        });
    }

    // --- INTERCONEXÃO COM A CALCULADORA PREVENTIVA ---
    if (syncCalcBtn) {
        syncCalcBtn.addEventListener('click', () => {
            const getPercent = (inputValId, inputTotalId) => {
                const elVal = document.getElementById(inputValId);
                const elTot = document.getElementById(inputTotalId);
                if (!elVal || !elTot) return 0;
                
                const val = parseFloat(elVal.value) || 0;
                const tot = parseFloat(elTot.value) || 1; 
                return Math.min(Math.round((val / tot) * 100), 100);
            };

            const waterPct = getPercent('calcWaterInt', 'calcWaterTotal');
            const bioPct = getPercent('calcBio', 'calcBioTotal');
            const rotPct = getPercent('calcRotArea', 'calcRotTotal');
            const energyPct = getPercent('calcEnergyClean', 'calcEnergyTotal');

            const wUsage = document.getElementById('waterUsage');
            const pUsage = document.getElementById('pesticideUsage');
            const cRot = document.getElementById('cropRotation');
            const sEnergy = document.getElementById('solarEnergy');

            if (wUsage) wUsage.value = waterPct;
            if (pUsage) pUsage.value = bioPct;
            if (cRot) cRot.value = rotPct;
            if (sEnergy) sEnergy.value = energyPct;

            if (document.getElementById('waterValue')) document.getElementById('waterValue').innerText = waterPct + '%';
            if (document.getElementById('pesticideValue')) document.getElementById('pesticideValue').innerText = bioPct + '%';
            if (document.getElementById('rotationValue')) document.getElementById('rotationValue').innerText = rotPct + '%';
            if (document.getElementById('solarValue')) document.getElementById('solarValue').innerText = energyPct + '%';

            if(document.getElementById('lblStatusLavouras')) {
                document.getElementById('lblStatusLavouras').innerText = (waterPct < 45 && rotPct > 60) ? "EQUILIBRADO & PRODUTIVO" : "REQUER ATENÇÃO ECOLÓGICA";
            }
            if(document.getElementById('lblPegadaCarbono')) {
                document.getElementById('lblPegadaCarbono').innerText = energyPct > 60 ? "BAIXA EMISSÃO (Sustentável)" : "ALTO IMPACTO (Recomenda-se Transição)";
            }
            if(document.getElementById('lblAproveitamento')) {
                document.getElementById('lblAproveitamento').innerText = bioPct + "% da área total coberta";
            }

            const prevResults = document.getElementById('preventiveResults');
            if (prevResults) prevResults.style.display = 'block';

            calculateIES();
            
            const targetDashboard = document.getElementById('dashboard');
            if (targetDashboard) {
                targetDashboard.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    }

    // --- NOVO SISTEMA: MANUAL E PASSO A PASSO DE USO INTERATIVO ---
    const stepsData = [
        { title: "1. Autenticação", desc: "Entre com o e-mail <code>admin@ecosafra.com</code> e senha <code>agrinho2026</code> para descriptografar os dados de telemetria." },
        { title: "2. Diagnóstico Volumétrico", desc: "Vá até a <b>Calculadora Preventiva</b> e digite os números reais da sua fazenda (m³, hectares e kWh) para simular o aproveitamento de recursos." },
        { title: "3. Sincronização Inteligente", desc: "Clique em 'Sincronizar' para enviar as métricas direto ao Dashboard e abrir o relatório estruturado de pegada de carbono." },
        { title: "4. Ajuste Dinâmico", desc: "Use os Sliders analógicos no Dashboard para simular cenários futuros e balancear o Índice de Equilíbrio Sustentável (IES) em tempo real." },
        { title: "5. Diretrizes da IA", desc: "Verifique no rodapé do Dashboard a seção 'Ações IA' para aplicar os manejos mecânicos e biológicos recomendados para a sua safra." }
    ];

    const stepsContainer = document.getElementById('stepByStepContent');
    if (stepsContainer) {
        stepsData.forEach(step => {
            const stepBox = document.createElement('div');
            stepBox.style.background = 'rgba(255, 255, 255, 0.02)';
            stepBox.style.border = '1px solid rgba(255, 255, 255, 0.05)';
            stepBox.style.padding = '15px';
            stepBox.style.borderRadius = '10px';
            stepBox.style.textAlign = 'left';
            stepBox.innerHTML = `<h4 style="color:var(--gold-lux,#d4af37); margin:0 0 5px 0; font-size:15px;">${step.title}</h4>
                                 <p style="color:rgba(255,255,255,0.6); margin:0; font-size:13px; line-height:1.5;">${step.desc}</p>`;
            stepsContainer.appendChild(stepBox);
        });
    }
    
    // Inicialização segura apenas se estiver logado ou se o overlay não existir
    if (!loginOverlay || loginOverlay.classList.contains('hidden')) {
        calculateIES();
    }
});