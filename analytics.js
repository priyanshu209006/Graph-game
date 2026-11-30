// Set a GA4 measurement ID to offer optional gameplay analytics in Privacy.
const ANALYTICS_MEASUREMENT_ID = '';
const ANALYTICS_PREFERENCE = 'marbleslidesAnalytics';
const GAMEPLAY_EVENTS = new Set([
    'game_view', 'first_launch', 'first_puzzle_complete',
    'daily_link_view', 'daily_link_launch', 'daily_share', 'next_day_return'
]);
let analyticsStarted = false;

function analyticsPreference() {
    try {
        return localStorage.getItem(ANALYTICS_PREFERENCE) === 'accepted';
    } catch {
        return false;
    }
}

function startGameplayAnalytics() {
    if (!/^G-[A-Z0-9]+$/.test(ANALYTICS_MEASUREMENT_ID) || !analyticsPreference() || analyticsStarted) return;
    analyticsStarted = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function() { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', ANALYTICS_MEASUREMENT_ID, {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${ANALYTICS_MEASUREMENT_ID}`;
    document.head.appendChild(script);
}

function recordGameplayEvent(name, mode) {
    if (!GAMEPLAY_EVENTS.has(name) || !analyticsPreference()) return;
    startGameplayAnalytics();
    if (!analyticsStarted) return;
    const cleanPage = new URL('/', location.origin).href;
    window.gtag('event', name, {
        game_mode: mode,
        input_layout: matchMedia('(max-width: 760px)').matches ? 'compact' : 'wide',
        page_location: cleanPage,
        page_referrer: ''
    });
}

function attachAnalyticsPreference() {
    const control = document.querySelector('[data-analytics-choice]');
    if (!control) return;
    const checkbox = control.querySelector('input');
    if (!/^G-[A-Z0-9]+$/.test(ANALYTICS_MEASUREMENT_ID)) return;
    control.hidden = false;
    checkbox.checked = analyticsPreference();
    checkbox.addEventListener('change', () => {
        try {
            localStorage.setItem(ANALYTICS_PREFERENCE, checkbox.checked ? 'accepted' : 'declined');
            location.reload();
        } catch {
            checkbox.checked = false;
            control.querySelector('[role="status"]').textContent = 'This browser is blocking preference storage.';
        }
    });
}

document.addEventListener('DOMContentLoaded', attachAnalyticsPreference);
