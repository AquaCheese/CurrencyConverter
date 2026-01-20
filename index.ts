/*
 * Vencord, a Discord client mod
 * Copyright (c) 2024 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { React } from "@webpack/common";
import { definePluginSettings } from "@api/Settings";
import { Devs } from "@utils/constants";
import definePlugin, { OptionType } from "@utils/types";

// Currency conversion cache and configuration
interface ExchangeRates {
    [currency: string]: number;
}

interface CurrencyData {
    rates: ExchangeRates;
    lastUpdated: number;
    baseCurrency: string;
}

let currencyCache: CurrencyData | null = null;
const CACHE_DURATION = 3600000; // 1 hour in milliseconds
const API_URL = "https://api.exchangerate-api.com/v4/latest/USD";

// Common currency symbols and their ISO codes
const CURRENCY_SYMBOLS: { [symbol: string]: string } = {
    "$": "USD",
    "€": "EUR", 
    "£": "GBP",
    "¥": "JPY",
    "₹": "INR",
    "₽": "RUB",
    "₩": "KRW",
    "C$": "CAD",
    "A$": "AUD",
    "R$": "BRL",
    "元": "CNY", // Use different symbol for CNY to avoid conflict
    "₪": "ILS",
    "₺": "TRY",
    "₴": "UAH",
    "zł": "PLN",
    "kr": "SEK",
    "₦": "NGN",
    "₨": "PKR"
};

// Currency formatting by country/currency
const CURRENCY_FORMATS: { [currency: string]: { symbol: string; position: "before" | "after"; separator: string } } = {
    "USD": { symbol: "$", position: "before", separator: "," },
    "EUR": { symbol: "€", position: "after", separator: "," },
    "GBP": { symbol: "£", position: "before", separator: "," },
    "JPY": { symbol: "¥", position: "before", separator: "," },
    "INR": { symbol: "₹", position: "before", separator: "," },
    "RUB": { symbol: "₽", position: "after", separator: " " },
    "KRW": { symbol: "₩", position: "before", separator: "," },
    "CAD": { symbol: "C$", position: "before", separator: "," },
    "AUD": { symbol: "A$", position: "before", separator: "," },
    "BRL": { symbol: "R$", position: "before", separator: "," },
    "CNY": { symbol: "元", position: "after", separator: " " },
    "ILS": { symbol: "₪", position: "before", separator: "," },
    "TRY": { symbol: "₺", position: "before", separator: "," },
    "UAH": { symbol: "₴", position: "after", separator: " " },
    "PLN": { symbol: "zł", position: "after", separator: " " },
    "SEK": { symbol: "kr", position: "after", separator: " " },
    "NGN": { symbol: "₦", position: "before", separator: "," },
    "PKR": { symbol: "₨", position: "before", separator: "," }
};

const settings = definePluginSettings({
    enabled: {
        type: OptionType.BOOLEAN,
        description: "Enable currency conversion",
        default: true,
    },
    targetCurrency: {
        type: OptionType.SELECT,
        description: "Target currency to convert to",
        options: [
            { label: "US Dollar (USD)", value: "USD" },
            { label: "Euro (EUR)", value: "EUR" },
            { label: "British Pound (GBP)", value: "GBP" },
            { label: "Japanese Yen (JPY)", value: "JPY" },
            { label: "Indian Rupee (INR)", value: "INR" },
            { label: "Russian Ruble (RUB)", value: "RUB" },
            { label: "South Korean Won (KRW)", value: "KRW" },
            { label: "Canadian Dollar (CAD)", value: "CAD" },
            { label: "Australian Dollar (AUD)", value: "AUD" },
            { label: "Brazilian Real (BRL)", value: "BRL" },
            { label: "Chinese Yuan (CNY)", value: "CNY" },
            { label: "Israeli Shekel (ILS)", value: "ILS" },
            { label: "Turkish Lira (TRY)", value: "TRY" },
            { label: "Ukrainian Hryvnia (UAH)", value: "UAH" },
            { label: "Polish Złoty (PLN)", value: "PLN" },
            { label: "Swedish Krona (SEK)", value: "SEK" },
            { label: "Nigerian Naira (NGN)", value: "NGN" },
            { label: "Pakistani Rupee (PKR)", value: "PKR" }
        ],
        default: "USD"
    },
    showOriginalPrice: {
        type: OptionType.BOOLEAN,
        description: "Show original price alongside converted price",
        default: false,
    },
    highlightConversions: {
        type: OptionType.BOOLEAN,
        description: "Highlight converted prices with a subtle background",
        default: true,
    }
});

// Fetch exchange rates from API
async function fetchExchangeRates(): Promise<CurrencyData | null> {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        return {
            rates: data.rates,
            lastUpdated: Date.now(),
            baseCurrency: data.base
        };
    } catch (error) {
        console.error("[CurrencyConverter] Failed to fetch exchange rates:", error);
        return null;
    }
}

// Get cached or fetch new exchange rates
async function getExchangeRates(): Promise<CurrencyData | null> {
    const now = Date.now();
    
    // Check if cache is valid
    if (currencyCache && (now - currencyCache.lastUpdated) < CACHE_DURATION) {
        return currencyCache;
    }
    
    // Fetch new rates
    const newRates = await fetchExchangeRates();
    if (newRates) {
        currencyCache = newRates;
    }
    
    return newRates;
}

// Convert amount from one currency to another
async function convertCurrency(amount: number, fromCurrency: string, toCurrency: string): Promise<number | null> {
    if (fromCurrency === toCurrency) {
        return amount;
    }
    
    const rates = await getExchangeRates();
    if (!rates) {
        return null;
    }
    
    // Convert to USD first (base currency), then to target currency
    let usdAmount = amount;
    if (fromCurrency !== "USD") {
        const fromRate = rates.rates[fromCurrency];
        if (!fromRate) {
            return null;
        }
        usdAmount = amount / fromRate;
    }
    
    if (toCurrency === "USD") {
        return usdAmount;
    }
    
    const toRate = rates.rates[toCurrency];
    if (!toRate) {
        return null;
    }
    
    return usdAmount * toRate;
}

// Format currency amount according to locale
function formatCurrency(amount: number, currency: string): string {
    const format = CURRENCY_FORMATS[currency];
    if (!format) {
        return `${amount.toFixed(2)} ${currency}`;
    }
    
    const formattedAmount = amount.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
    
    if (format.position === "before") {
        return `${format.symbol}${formattedAmount}`;
    } else {
        return `${formattedAmount}${format.separator}${format.symbol}`;
    }
}

// Detect currency from text and extract amount
function parseCurrencyFromText(text: string): { amount: number; currency: string; fullMatch: string } | null {
    // Enhanced regex patterns for different price formats
    const patterns = [
        // $123.45, €123,45, £123.45
        /([€£¥₹₽₩₪₺₴₦₨])\s*([0-9]{1,3}(?:[,.][0-9]{3})*(?:[,.][0-9]{2})?)/g,
        // $123.45, C$123.45, A$123.45, R$123.45
        /([CA]?\$|R\$)\s*([0-9]{1,3}(?:[,.][0-9]{3})*(?:[,.][0-9]{2})?)/g,
        // 123.45 kr, 123.45 zł
        /([0-9]{1,3}(?:[,.][0-9]{3})*(?:[,.][0-9]{2})?)\s*(kr|zł)/g,
        // USD 123.45, EUR 123.45 (ISO codes)
        /([A-Z]{3})\s*([0-9]{1,3}(?:[,.][0-9]{3})*(?:[,.][0-9]{2})?)/g,
        // 123.45 USD, 123.45 EUR (ISO codes after)
        /([0-9]{1,3}(?:[,.][0-9]{3})*(?:[,.][0-9]{2})?)\s*([A-Z]{3})/g
    ];
    
    for (const pattern of patterns) {
        const matches = Array.from(text.matchAll(pattern));
        for (const match of matches) {
            let symbol: string, amountStr: string;
            
            if (pattern.source.includes("kr|zł")) {
                // Pattern: amount currency
                amountStr = match[1];
                symbol = match[2];
            } else if (pattern.source.includes("[A-Z]{3}")) {
                if (pattern.source.endsWith("([A-Z]{3})")) {
                    // Pattern: amount ISO
                    amountStr = match[1];
                    symbol = match[2];
                } else {
                    // Pattern: ISO amount
                    symbol = match[1];
                    amountStr = match[2];
                }
            } else {
                // Pattern: symbol amount
                symbol = match[1];
                amountStr = match[2];
            }
            
            // Clean and parse amount
            const cleanAmount = parseFloat(amountStr.replace(/[,.]/g, match => match === ',' && amountStr.indexOf('.') > amountStr.indexOf(',') ? '' : '.'));
            
            if (isNaN(cleanAmount)) continue;
            
            // Map symbol to currency code
            let currency: string;
            if (symbol.length === 3 && /^[A-Z]{3}$/.test(symbol)) {
                currency = symbol; // Already ISO code
            } else {
                currency = CURRENCY_SYMBOLS[symbol] || "USD";
            }
            
            return {
                amount: cleanAmount,
                currency: currency,
                fullMatch: match[0]
            };
        }
    }
    
    return null;
}

// Process text nodes and convert currencies
async function processTextNode(textNode: Text): Promise<void> {
    if (!settings.store.enabled) return;
    
    const originalText = textNode.textContent;
    if (!originalText) return;
    
    const parsedCurrency = parseCurrencyFromText(originalText);
    if (!parsedCurrency) return;
    
    const targetCurrency = settings.store.targetCurrency;
    if (parsedCurrency.currency === targetCurrency) return;
    
    const convertedAmount = await convertCurrency(parsedCurrency.amount, parsedCurrency.currency, targetCurrency);
    if (convertedAmount === null) return;
    
    const formattedConverted = formatCurrency(convertedAmount, targetCurrency);
    let newText: string;
    
    if (settings.store.showOriginalPrice) {
        newText = originalText.replace(
            parsedCurrency.fullMatch,
            `${formattedConverted} (${parsedCurrency.fullMatch})`
        );
    } else {
        newText = originalText.replace(parsedCurrency.fullMatch, formattedConverted);
    }
    
    if (newText !== originalText) {
        // Create a span wrapper for styling if highlighting is enabled
        if (settings.store.highlightConversions) {
            const span = document.createElement('span');
            span.style.backgroundColor = 'rgba(88, 101, 242, 0.1)';
            span.style.borderRadius = '3px';
            span.style.padding = '1px 3px';
            span.textContent = newText;
            
            textNode.parentNode?.replaceChild(span, textNode);
        } else {
            textNode.textContent = newText;
        }
    }
}

// Scan and process all text nodes in an element
async function scanAndConvert(element: Element): Promise<void> {
    const walker = document.createTreeWalker(
        element,
        NodeFilter.SHOW_TEXT,
        {
            acceptNode: (node) => {
                // Skip nodes that are already processed or in script/style tags
                const parent = node.parentElement;
                if (!parent) return NodeFilter.FILTER_SKIP;
                
                const tagName = parent.tagName.toLowerCase();
                if (tagName === 'script' || tagName === 'style' || tagName === 'noscript') {
                    return NodeFilter.FILTER_SKIP;
                }
                
                // Skip if parent already has our conversion styling
                if (parent.style.backgroundColor === 'rgba(88, 101, 242, 0.1)') {
                    return NodeFilter.FILTER_SKIP;
                }
                
                return NodeFilter.FILTER_ACCEPT;
            }
        }
    );
    
    const textNodes: Text[] = [];
    let node;
    while (node = walker.nextNode()) {
        textNodes.push(node as Text);
    }
    
    // Process all text nodes
    for (const textNode of textNodes) {
        await processTextNode(textNode);
    }
}

// Observer for DOM changes
let observer: MutationObserver;

function startObserving(): void {
    if (observer) {
        observer.disconnect();
    }
    
    observer = new MutationObserver(async (mutations) => {
        if (!settings.store.enabled) return;
        
        for (const mutation of mutations) {
            if (mutation.type === 'childList') {
                for (const node of mutation.addedNodes) {
                    if (node.nodeType === Node.ELEMENT_NODE) {
                        await scanAndConvert(node as Element);
                    }
                }
            }
        }
    });
    
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
}

function stopObserving(): void {
    if (observer) {
        observer.disconnect();
    }
}

export default definePlugin({
    name: "CurrencyConverter",
    description: "Converts prices in Discord to your preferred currency",
    authors: [Devs.Unknown],
    settings,
    
    async start() {
        console.log("[CurrencyConverter] Plugin started");
        
        // Initial scan of existing content
        if (settings.store.enabled) {
            await scanAndConvert(document.body);
        }
        
        // Start observing for new content
        startObserving();
        
        // Fetch initial exchange rates
        await getExchangeRates();
    },
    
    stop() {
        console.log("[CurrencyConverter] Plugin stopped");
        stopObserving();
        
        // Remove all conversion styling
        const convertedElements = document.querySelectorAll('span[style*="rgba(88, 101, 242, 0.1)"]');
        convertedElements.forEach(element => {
            const parent = element.parentNode;
            if (parent) {
                parent.replaceChild(document.createTextNode(element.textContent || ''), element);
            }
        });
    },
    
    settingsAboutComponent: () => React.createElement(React.Fragment, null,
        React.createElement("div", { style: { marginBottom: "8px" } },
            React.createElement("strong", null, "Currency Converter"), " automatically detects and converts prices in Discord messages to your preferred currency."
        ),
        React.createElement("div", { style: { marginBottom: "8px" } },
            React.createElement("strong", null, "Supported currencies:"), " USD, EUR, GBP, JPY, INR, RUB, KRW, CAD, AUD, BRL, CNY, ILS, TRY, UAH, PLN, SEK, NGN, PKR"
        ),
        React.createElement("div", { style: { marginBottom: "8px" } },
            "Exchange rates are updated every hour from a free API service."
        )
    )
});