
const WHATSAPP_NUMBERS = ["254717578720", "254764770330"];
const SELL_RATE_KES = 125;
const MIN_USDT_AMOUNT = 0.4;

const WALLET_DIRECTORY = {
    BINANCE: {
        UID: {
            label: "Binance Pay / Internal UID",
            address: "1035383728",
            note: "Zero-fee internal transfer via Binance Pay or Send to UID."
        },
        BEP20: {
            label: "Binance Smart Chain (BEP20) Deposit Address",
            address: "0xcb94b9ae083cda92902a489e2cb5a70ed2d4f6b8",
            note: "Send ONLY USDT BEP20 (BSC) tokens to this address."
        },
        TRC20: {
            label: "TRON (TRC20) Deposit Address",
            address: "TWBzFisDzUbzDmRxubRtEiJo2Xy83YDoWu",
            note: "Send ONLY USDT TRC20 (TRON) tokens to this address."
        }
    },
    BYBIT: {
        UID: {
            label: "Bybit Internal UID",
            address: "392682719",
            note: "Use Bybit Internal Transfer (zero fees)."
        },
        BEP20: {
            label: "Bybit BEP20 (BSC) Address",
            address: "0x743631984b6bcf3b7dcef0f1b4206225a2f77fd1",
            note: "Ensure network selected is BSC (BEP20) ,deposit only usdt."
        },
        TRC20: {
            label: "Bybit TRC20 Address",
            address: "TRuqvFv4Rg4D1QS6T5HuV6ohXWWJXd6i9W",
            note: "Ensure network selected is TRC20, deposit only usdt."
        }
    },
    MEXC: {
        UID: {
            label: "MEXC Internal UID",
            address: "52325932",
            note: "Use MEXC Internal Transfer via UID."
        },
        TRC20: {
            label: "MEXC TRC20 Deposit Address",
            address: "TUk1VqnVzkX5uGiCUuKc5xCaGfuhsH79L3",
            note: "Send ONLY USDT TRC20 tokens."
        },
        SOL: {
            label: "MEXC Solana (SOL) Deposit Address",
            address: "GC1kD1TfB3xyfFx9gCecaMcRLCWWvs3RtrtpAd334Kst",
            note: "Send ONLY USDT via Solana network."
        }
    },
    OKX: {
        UID: {
            label: "OKX Internal UID",
            address: "654411667660734080",
            note: "Use OKX Internal Withdrawal to UID."
        },
        ERC20: {
            label: "OKX ERC20 Deposit Address",
            address: "0x2d358b2823b828f1e5917bc6a1c9fa2fb0178603",
            note: "Verify Etherum ERC20 network before sending ,Only deposit usdt."
        }
    },
    BITGET: {
        UID: {
            label: "Bitget Internal UID",
            address: "5251162821",
            note: "Use Bitget Internal Transfer via UID."
        },
        BEP20: {
            label: "Bitget USDT BEP20 Deposit Address",
            address: "0x44aedecba05f0fdf62aadc71fd8ba8085031beb3",
            note: "Verify BEP20 network before sending."
        }
    },
    ONCHAIN: {
        PLASMA: {
            label: "Personal Wallet — PLASMA (plasma)",
            address: "0xcb94b9ae083cda92902a489e2cb5a70ed2d4f6b8",
            note: "Only for USDT on plasma network."
        },
        TON: {
            label: "Personal Wallet — The Open Network (TON)",
            address: "UQD3df7KcQcPEilLIdppzzVPWHCBo7u9nxEDsHYqHz4Asi6_",
            note: "Only for USDT on TON network."
        },
        CELO_NETWORK: {
            label: "Personal Wallet — CELO",
            address: "0xcb94b9ae083cda92902a489e2cb5a70ed2d4f6b8",
            note: "Send ONLY USDT to CELO network."
        }
    }
};


const notifBell = document.getElementById('notificationBell');
if (notifBell) {
    notifBell.addEventListener('click', () => {
        const msg = encodeURIComponent("Hello GazaP2Psells, please confirm if you are online, have sufficient KES float, and can process my crypto order.");
        window.open(`https://wa.me/${WHATSAPP_NUMBERS[0]}?text=${msg}`, '_blank');
    });
}


const buyPrimaryBtn = document.getElementById('buyPrimaryWhatsappBtn');
const buySecondaryBtn = document.getElementById('buySecondaryWhatsappBtn');

if (buyPrimaryBtn) {
    buyPrimaryBtn.addEventListener('click', () => {
        const msg = encodeURIComponent("Hello GazaP2Psells, I would like to BUY crypto (USDT/BTC/USDC) with KES. Please share your availability and payment details.");
        window.open(`https://wa.me/${WHATSAPP_NUMBERS[0]}?text=${msg}`, '_blank');
    });
}

if (buySecondaryBtn) {
    buySecondaryBtn.addEventListener('click', () => {
        const msg = encodeURIComponent("Hello GazaP2Psells, I would like to BUY crypto (USDT/BTC/USDC) with KES. Please share your availability and payment details.");
        window.open(`https://wa.me/${WHATSAPP_NUMBERS[1]}?text=${msg}`, '_blank');
    });
}


const sellForm = document.getElementById('sellOrderForm');

if (sellForm) {
    const sellCoin = document.getElementById('sellCoinSelect');
    const sellPlatform = document.getElementById('sellPlatformSelect');
    const sellNetwork = document.getElementById('sellNetworkSelect');
    const depositTitle = document.getElementById('depositLabel');
    const depositNetworkTag = document.getElementById('depositNetworkBadge');
    const depositAddressText = document.getElementById('depositAddressText');
    const depositNote = document.getElementById('depositNoteText');
    const copyAddressBtn = document.getElementById('copyAddressBtn');

    const sellAmount = document.getElementById('sellAmountInput');
    const sellAmountError = document.getElementById('sellMinHint');

    const payoutMethods = document.querySelectorAll('input[name="payoutMethod"]');
    const mpesaFields = document.getElementById('mpesaFields');
    const imBankFields = document.getElementById('imBankFields');

    const screenshotInput = document.getElementById('proofScreenshot');
    const fileNameDisplay = document.getElementById('fileSelectedName');
    const submitError = document.getElementById('sellSubmitError');

    let marketPrices = { btc: 90000, usdc: 1.0 };

  
    async function loadLivePrices() {
        try {
            const res = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,usd-coin&vs_currencies=usd');
            const data = await res.json();
            if (data.bitcoin?.usd) marketPrices.btc = data.bitcoin.usd;
            if (data['usd-coin']?.usd) marketPrices.usdc = data['usd-coin'].usd;
            updateOrderSummary();
        } catch (err) {
            console.warn("Using fallback market rates on sell page.");
        }
    }

    function populateNetworks() {
        const platform = sellPlatform.value;
        const networksObj = WALLET_DIRECTORY[platform] || {};
        sellNetwork.innerHTML = "";

        Object.keys(networksObj).forEach(netKey => {
            const opt = document.createElement('option');
            opt.value = netKey;
            opt.textContent = netKey === "UID" ? "Internal UID Transfer (Zero Fee)" : `${netKey} Network`;
            sellNetwork.appendChild(opt);
        });

        updateDepositBox();
    }

    function updateDepositBox() {
        const platform = sellPlatform.value;
        const netKey = sellNetwork.value;
        const entry = WALLET_DIRECTORY[platform]?.[netKey];

        if (entry) {
            depositTitle.textContent = entry.label;
            depositNetworkTag.textContent = netKey === "UID" ? "UID Transfer" : netKey;
            depositAddressText.textContent = entry.address;
            depositNote.innerHTML = `<i class="fa-solid fa-circle-info"></i> ${entry.note}`;
            updateOrderSummary();
        }
    }

    copyAddressBtn.addEventListener('click', () => {
        const textToCopy = depositAddressText.textContent;
        navigator.clipboard.writeText(textToCopy).then(() => {
            const originalHTML = copyAddressBtn.innerHTML;
            copyAddressBtn.innerHTML = `<i class="fa-solid fa-check"></i> Copied!`;
            copyAddressBtn.style.background = "var(--success-green)";
            setTimeout(() => {
                copyAddressBtn.innerHTML = originalHTML;
                copyAddressBtn.style.background = "";
            }, 2000);
        });
    });

    function selectedPayoutMethod() {
        return document.querySelector('input[name="payoutMethod"]:checked').value;
    }

    function updatePayoutFields() {
        const isMpesa = selectedPayoutMethod() === 'MPESA';
        mpesaFields.style.display = isMpesa ? 'block' : 'none';
        imBankFields.style.display = isMpesa ? 'none' : 'block';

        document.getElementById('mpesaPhone').required = isMpesa;
        document.getElementById('mpesaName').required = isMpesa;
        document.getElementById('imAccountNumber').required = !isMpesa;
        document.getElementById('imAccountName').required = !isMpesa;

        updateOrderSummary();
    }

    function updateOrderSummary() {
        const coin = sellCoin.value;
        const amount = parseFloat(sellAmount.value) || 0;
        sellAmountError.textContent = "";

        let usdtEq = 0;
        if (coin === 'usdt') usdtEq = amount;
        else if (coin === 'btc') usdtEq = amount * marketPrices.btc;
        else if (coin === 'usdc') usdtEq = amount * marketPrices.usdc;

        if (amount > 0 && usdtEq < MIN_USDT_AMOUNT) {
            sellAmountError.textContent = `Minimum order is ${MIN_USDT_AMOUNT} USDT equivalent.`;
        }

        const kesTotal = usdtEq * SELL_RATE_KES;
        const route = `${sellPlatform.value} (${sellNetwork.value})`;

        document.getElementById('sumCoinAmount').textContent = `${amount} ${coin.toUpperCase()}`;
        document.getElementById('sumRoute').textContent = route;
        document.getElementById('sumUsdtEq').textContent = `${usdtEq.toFixed(2)} USDT`;
        document.getElementById('sumMethod').textContent = selectedPayoutMethod() === 'MPESA' ? 'M-Pesa Mobile Money' : 'I&M Bank Transfer';
        document.getElementById('sumKesTotal').textContent = `${kesTotal.toLocaleString(undefined, { maximumFractionDigits: 2 })} KES`;
    }

    screenshotInput.addEventListener('change', () => {
        const file = screenshotInput.files[0];
        fileNameDisplay.textContent = file ? `Selected: ${file.name}` : "";
        fileNameDisplay.classList.toggle('hidden', !file);
        submitError.textContent = "";
    });

    function generateOrderReference() {
        const now = new Date();
        const datePart = `${now.getFullYear().toString().slice(-2)}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
        const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
        return `GP2P-${datePart}-${randomPart}`;
    }

    sellForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const coin = sellCoin.value;
        const amount = parseFloat(sellAmount.value) || 0;
        let usdtEq = coin === 'usdt' ? amount : (coin === 'btc' ? amount * marketPrices.btc : amount * marketPrices.usdc);

        if (usdtEq < MIN_USDT_AMOUNT) {
            sellAmountError.textContent = `Order must be at least ${MIN_USDT_AMOUNT} USDT equivalent.`;
            return;
        }

        const proofFile = screenshotInput.files[0];
        if (!proofFile || !['image/jpeg', 'image/png', 'image/webp'].includes(proofFile.type) || proofFile.size > 5 * 1024 * 1024) {
            submitError.textContent = "Please upload a JPG, PNG, or WEBP screenshot smaller than 5MB.";
            return;
        }

        const orderRef = generateOrderReference();
        const kesTotal = (usdtEq * SELL_RATE_KES).toLocaleString(undefined, { maximumFractionDigits: 2 });

        document.getElementById('modalOrderRef').textContent = orderRef;
        document.getElementById('modalKesPayout').textContent = `${kesTotal} KES`;
        const msg = encodeURIComponent(
            `Hello GazaP2Psells, I have submitted a SELL order.\n` +
            `Order Ref: ${orderRef}\n` +
            `Coin: ${amount} ${coin.toUpperCase()} (~${usdtEq.toFixed(2)} USDT)\n` +
            `Platform/Network: ${sellPlatform.value} (${sellNetwork.value})\n` +
            `Expected Payout: ${kesTotal} KES via ${selectedPayoutMethod() === 'MPESA' ? 'M-Pesa' : 'I&M Bank'}`
        );
        document.getElementById('modalWhatsappLink').href = `https://wa.me/${WHATSAPP_NUMBERS[0]}?text=${msg}`;
        document.getElementById('orderSuccessModal').classList.remove('hidden');
    });

    // Event listeners
    sellPlatform.addEventListener('change', populateNetworks);
    sellNetwork.addEventListener('change', updateDepositBox);
    sellCoin.addEventListener('change', updateOrderSummary);
    sellAmount.addEventListener('input', updateOrderSummary);
    payoutMethods.forEach(method => method.addEventListener('change', updatePayoutFields));

    // Initialize
    populateNetworks();
    updatePayoutFields();
    updateOrderSummary();
    loadLivePrices();
}