
const WHATSAPP_NUMBERS = ["254717578720", "254764770330"];

// Notification bell click opens WhatsApp to confirm availability
document.getElementById('notificationBell').addEventListener('click', () => {
    const defaultNumber = WHATSAPP_NUMBERS[0];
    const message = encodeURIComponent("Hello GazaP2Psells, I want to confirm if you are currently online, have sufficient KES, and can complete a crypto sell transaction.");
window.open(`https://wa.me/254764770330?text=${message}`, '_blank');
});


const SELL_RATE_USDT = 125; 
const MIN_USDT = 0.4;

const coinSelect = document.getElementById('calcCoinSelect');
const amountInput = document.getElementById('calcAmountInput');
const unitLabel = document.getElementById('calcUnitLabel');
const errorHint = document.getElementById('calcErrorHint');
const marketRefDisplay = document.getElementById('marketRefDisplay');
const usdtEquivalentDisplay = document.getElementById('usdtEquivalentDisplay');
const kesPayoutDisplay = document.getElementById('kesPayoutDisplay');


let liveRates = {
    btc: 90000, 
    usdc: 1.0   
};


async function fetchLiveMarketRates() {
    try {
        const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,usd-coin&vs_currencies=usd');
        const data = await response.json();
        if (data.bitcoin && data.bitcoin.usd) {
            liveRates.btc = data.bitcoin.usd;
        }
        if (data['usd-coin'] && data['usd-coin'].usd) {
            liveRates.usdc = data['usd-coin'].usd;
        }
        marketRefDisplay.textContent = `1 BTC = $${liveRates.btc.toLocaleString()} | 1 USDC = $${liveRates.usdc}`;
        calculatePayout();
    } catch (error) {
        console.warn('Failed to fetch live market rates, using fallback values.', error);
        marketRefDisplay.textContent = 'Using cached market rates (API offline)';
    }
}

function calculatePayout() {
    const coin = coinSelect.value;
    let amount = parseFloat(amountInput.value) || 0;
    errorHint.textContent = '';

    if (coin === 'usdt') {
        unitLabel.textContent = 'USDT';
    } else if (coin === 'btc') {
        unitLabel.textContent = 'BTC';
    } else if (coin === 'usdc') {
        unitLabel.textContent = 'USDC';
    }

    let usdtValue = 0;

    if (coin === 'usdt') {
        usdtValue = amount;
        if (amount < MIN_USDT && amount > 0) {
            errorHint.textContent = `Minimum amount is ${MIN_USDT} USDT.`;
        }
    } else if (coin === 'btc') {
        
        usdtValue = amount * liveRates.btc;
        
        if (usdtValue < MIN_USDT * 125 && amount > 0) {
            errorHint.textContent = `Minimum equivalent is ${MIN_USDT} USDT.`;
        }
    } else if (coin === 'usdc') {
        usdtValue = amount * liveRates.usdc;
        if (usdtValue < MIN_USDT && amount > 0) {
            errorHint.textContent = `Minimum amount is ${MIN_USDT} USDC.`;
        }
    }

    usdtEquivalentDisplay.textContent = `${usdtValue.toFixed(2)} USDT`;
    
    // Calculate KES Payout: USDT equivalent × 125
    const kesPayout = usdtValue * SELL_RATE_USDT;
    kesPayoutDisplay.textContent = `${kesPayout.toLocaleString(undefined, {maximumFractionDigits: 2})} KES`;
}

coinSelect.addEventListener('change', calculatePayout);
amountInput.addEventListener('input', calculatePayout);

fetchLiveMarketRates();
