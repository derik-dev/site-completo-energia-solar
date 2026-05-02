document.addEventListener('DOMContentLoaded', () => {
    // Navbar Scroll Effect
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 80) {
            navbar.classList.add('glass-dark', 'py-3', 'shadow-2xl');
            navbar.classList.remove('py-4', 'border-transparent');
        } else {
            navbar.classList.remove('glass-dark', 'py-3', 'shadow-2xl');
            navbar.classList.add('py-4', 'border-transparent');
        }
    });

    // Mobile Menu
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    mobileMenuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('menu-open');
        mobileMenu.classList.toggle('hidden');
        const icon = mobileMenuBtn.querySelector('i');
        icon.classList.toggle('ph-list');
        icon.classList.toggle('ph-x');
    });

    document.querySelectorAll('.menu-link').forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.remove('menu-open');
            mobileMenu.classList.add('hidden');
            mobileMenuBtn.querySelector('i').className = 'ph ph-list';
        });
    });

    const phoneInput = document.getElementById('phone-input');
    if (phoneInput) {
        phoneInput.addEventListener('input', (e) => {
            let x = e.target.value.replace(/\D/g, '').match(/(\d{0,2})(\d{0,5})(\d{0,4})/);
            e.target.value = !x[2] ? x[1] : `(${x[1]}) ${x[2]}${x[3] ? '-' + x[3] : ''}`;
        });
    }

    // CALCULADORA
    const billSlider = document.getElementById('bill-slider');
    const billInput = document.getElementById('bill-input');
    const resPower = document.getElementById('res-power');
    const resSavingsYearly = document.getElementById('res-savings-yearly');
    const resPayback = document.getElementById('res-payback');
    const resSavingsTotal = document.getElementById('res-savings-total');

    const formatBRL = (v) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);

    const calculateSolar = (bill) => {
        const KWH_COST = 0.95;
        const MIN_TAX = 50;
        if (bill <= MIN_TAX) return { power: 0, yearlySavings: 0, payback: 0, totalSavings: 0 };

        const monthlyKwh = bill / KWH_COST;
        const FACTOR = 110;
        let systemSizeKwp = (monthlyKwh / FACTOR) * 1.1;
        let investment = systemSizeKwp * (systemSizeKwp > 10 ? 3500 : (systemSizeKwp > 5 ? 4000 : 4500));
        let yearlySavings = (bill - MIN_TAX) * 12;

        return {
            power: systemSizeKwp.toFixed(2),
            yearlySavings,
            payback: investment / yearlySavings,
            totalSavings: (yearlySavings * 25) * 1.5
        };
    };

    const animateValue = (obj, start, end, duration, type) => {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const ease = 1 - Math.pow(1 - progress, 4);
            const current = start + ease * (end - start);

            if (type === 'BRL') obj.innerHTML = formatBRL(current);
            else if (type === 'KWP') obj.innerHTML = current.toFixed(2).replace('.', ',') + ' <span class="text-xl opacity-50 font-sans">kWp</span>';
            else if (type === 'YEARS') {
                const y = Math.floor(current), m = Math.round((current - y) * 12);
                obj.innerHTML = `${y} anos${m > 0 ? ' e ' + m + ' m' : ''}`;
            } else obj.innerHTML = current.toFixed(0);

            if (progress < 1) window.requestAnimationFrame(step);
        };
        window.requestAnimationFrame(step);
    };

    // Mini Budget Elements
    const summaryPower = document.getElementById('summary-power');
    const summarySavings = document.getElementById('summary-savings');
    const summaryInvest = document.getElementById('summary-invest');
    const whatsappCta = document.getElementById('whatsapp-cta');
    const nameInput = document.getElementById('name-input');
    const quotePhone = document.getElementById('quote-phone');

    const quoteCep = document.getElementById('quote-cep');
    const quoteBill = document.getElementById('quote-bill');

    const updateCalculator = () => {
        let val = parseFloat(billInput.value) || 0;
        const res = calculateSolar(val);

        // Sync values to the form
        if (quoteBill) quoteBill.value = val;

        // Update Dashboard
        animateValue(resPower, 0, parseFloat(res.power), 1000, 'KWP');
        animateValue(resSavingsYearly, 0, res.yearlySavings, 1000, 'BRL');
        animateValue(resPayback, 0, res.payback, 1000, 'YEARS');
        animateValue(resSavingsTotal, 0, res.totalSavings, 1200, 'BRL');

        // Update Mini Budget Summary
        summaryPower.innerText = `${res.power.replace('.', ',')} kWp`;
        summarySavings.innerText = formatBRL(val * 0.95);

        const investment = parseFloat(res.power) * (parseFloat(res.power) > 10 ? 3500 : (parseFloat(res.power) > 5 ? 4000 : 4500));
        summaryInvest.innerText = formatBRL(investment);

        updateWhatsAppLink(res.power, val, investment);
    };

    const updateWhatsAppLink = (power, bill, invest) => {
        const phone = "5500900000000";
        const name = nameInput.value || "Cliente";
        const cep = quoteCep ? (quoteCep.value || "Não informado") : "Não informado";
        const message = encodeURIComponent(
            `Olá! Me chamo ${name}.\n` +
            `Local: CEP ${cep}\n\n` +
            `Gerei um pré-orçamento:\n` +
            `- Conta de Luz: ${formatBRL(bill)}\n` +
            `- Sistema: ${power.replace('.', ',')} kWp\n` +
            `- Investimento Est.: ${formatBRL(invest)}\n\n` +
            `Gostaria de falar com um especialista!`
        );
        whatsappCta.href = `https://wa.me/${phone}?text=${message}`;
    };

    // Listeners for WhatsApp name & CEP update
    [nameInput, quoteCep, quoteBill].forEach(input => {
        if (input) {
            input.addEventListener('input', () => {
                let val = parseFloat(quoteBill.value) || 0;
                // If bill in form changes, update slider as well
                if (input.id === 'quote-bill') {
                    billSlider.value = val;
                    billInput.value = val;
                }
                const res = calculateSolar(val);
                const investment = parseFloat(res.power) * (parseFloat(res.power) > 10 ? 3500 : (parseFloat(res.power) > 5 ? 4000 : 4500));
                updateWhatsAppLink(res.power, val, investment);
            });
        }
    });

    // Masks
    const applyMask = (input, type) => {
        if (!input) return;
        input.addEventListener('input', (e) => {
            let v = e.target.value.replace(/\D/g, '');
            if (type === 'phone') {
                let x = v.match(/(\d{0,2})(\d{0,5})(\d{0,4})/);
                e.target.value = !x[2] ? x[1] : `(${x[1]}) ${x[2]}${x[3] ? '-' + x[3] : ''}`;
            } else if (type === 'cep') {
                let x = v.match(/(\d{0,5})(\d{0,3})/);
                e.target.value = !x[2] ? x[1] : `${x[1]}-${x[2]}`;
            }
        });
    };

    applyMask(document.getElementById('phone-input'), 'phone');
    applyMask(quotePhone, 'phone');
    applyMask(quoteCep, 'cep');

    billSlider.addEventListener('input', () => { billInput.value = billSlider.value; updateCalculator(); });
    billInput.addEventListener('input', () => { billSlider.value = billInput.value; updateCalculator(); });
    updateCalculator();
});

function submitForm() {
    const btn = document.getElementById('submit-btn');
    const msg = document.getElementById('success-msg');
    btn.innerHTML = '<i class="ph-bold ph-circle-notch animate-spin"></i> ENVIANDO...';
    btn.classList.add('opacity-70', 'pointer-events-none');
    setTimeout(() => {
        btn.innerHTML = 'ORÇAMENTO SOLICITADO! <i class="ph-bold ph-check"></i>';
        btn.classList.replace('from-primary-600', 'from-green-600');
        btn.classList.replace('to-primary-500', 'to-green-500');
        msg.classList.remove('hidden');
        msg.classList.add('flex', 'animate-bounce');
    }, 2000);
}



let down = 12

const seila = naoentendo

console.log(seila)

// --- MODAL LOGIC ---
const modalData = {
    'projeto-residencial': {
        title: 'Mansão Green Hills',
        tag: 'Residencial',
        content: '<p class="text-zinc-300 mb-4">Projeto residencial focado em eliminar a fatura e agregar enorme valor arquitetônico. Instalação de 24 painéis de tecnologia N-Type com 550Wp de potência, aliados a um inversor híbrido já preparado para baterias futuras.</p><p class="text-zinc-300 font-bold">Economia Mensal Est.: R$ 2.400,00</p>',
        image: 'project_residential_rooftop_1773685464032.png'
    },
    'projeto-industrial': {
        title: 'Logística TransGlobal',
        tag: 'Industrial',
        content: '<p class="text-zinc-300 mb-4">Planta gigante de 150kWp focada em alimentar galpões refrigerados. Fornecimento 100% limpo, com retorno de investimento acelerado (2.8 anos) e atingimento das metas ESG da corporação no mesmo ano.</p><p class="text-zinc-300 font-bold">Economia Mensal Est.: R$ 18.500,00</p>',
        image: 'project_industrial_plant_1773685481681.png'
    },
    'projeto-comercial': {
        title: 'E-Station Offices',
        tag: 'Comercial',
        content: '<p class="text-zinc-300 mb-4">Estacionamento solar com infraestrutura completa integrada para carregamento de veículos elétricos (EV Chargers). Estrutura desenhada duplamente como um carport arquitetônico de proteção e geração simultânea.</p><p class="text-zinc-300 font-bold">Economia Mensal Est.: R$ 4.800,00</p>',
        image: 'project_carport_solar_1773685496419.png'
    }
};

window.openModal = (id) => {
    const data = modalData[id];
    if(!data) return;
    document.getElementById('modal-title').innerText = data.title;
    document.getElementById('modal-tag').innerText = data.tag;
    document.getElementById('modal-content').innerHTML = data.content;
    document.getElementById('modal-image').src = data.image;
    
    const modal = document.getElementById('details-modal');
    modal.classList.remove('hidden');
    // slight delay for transition
    setTimeout(() => {
        modal.querySelector('.modal-bg').classList.remove('opacity-0');
        modal.querySelector('.modal-panel').classList.remove('opacity-0', 'translate-y-8', 'scale-95');
    }, 10);
    document.body.style.overflow = 'hidden';
};

window.closeModal = () => {
    const modal = document.getElementById('details-modal');
    modal.querySelector('.modal-bg').classList.add('opacity-0');
    modal.querySelector('.modal-panel').classList.add('opacity-0', 'translate-y-8', 'scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }, 300);
};

window.addEventListener('click', (e) => {
    const modalBg = document.querySelector('.modal-bg');
    if (e.target === modalBg) {
        window.closeModal();
    }
});