/**
 * Messaging utilities for WhatsApp and SMS integration
 * Uses browser deep-links - completely FREE, no API keys needed
 */

/**
 * Format phone number for messaging (remove spaces, ensure + prefix)
 */
export function formatPhoneNumber(phone: string): string {
    // Remove all spaces and special characters except +
    let formatted = phone.replace(/[^\d+]/g, '');

    // Ensure it starts with +
    if (!formatted.startsWith('+')) {
        // Assume India (+91) if no country code
        formatted = '+91' + formatted;
    }

    return formatted;
}

/**
 * Generate collection confirmation message
 */
export function generateCollectionMessage(
    customerName: string,
    amount: number,
    date: Date = new Date()
): string {
    const formattedDate = new Intl.DateTimeFormat('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(date);

    return `Dear ${customerName}, ₹${amount} received on ${formattedDate} towards daily savings. Thank you.`;
}

/**
 * Open WhatsApp with pre-filled message
 * Uses wa.me deep-link (works on mobile and desktop)
 */
export function openWhatsApp(phoneNumber: string, message: string): void {
    const formattedPhone = formatPhoneNumber(phoneNumber);
    const encodedMessage = encodeURIComponent(message);

    // Remove + from phone number for wa.me
    const phoneForWhatsApp = formattedPhone.replace('+', '');

    // Use wa.me for universal compatibility
    const url = `https://wa.me/${phoneForWhatsApp}?text=${encodedMessage}`;

    // Open in new window/tab
    window.open(url, '_blank');
}

/**
 * Open SMS app with pre-filled message
 * Uses sms: URI scheme (works on mobile devices)
 */
export function openSMS(phoneNumber: string, message: string): void {
    const formattedPhone = formatPhoneNumber(phoneNumber);
    const encodedMessage = encodeURIComponent(message);

    // iOS and Android support different formats
    // This format works on both
    const url = `sms:${formattedPhone}?body=${encodedMessage}`;

    // On mobile, this will open the default SMS app
    window.location.href = url;
}

/**
 * Check if device likely supports SMS (mobile device detection)
 */
export function isMobileDevice(): boolean {
    if (typeof window === 'undefined') return false;

    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent
    );
}

/**
 * Get available messaging options based on device
 */
export function getAvailableMessagingOptions(): {
    whatsapp: boolean;
    sms: boolean;
} {
    return {
        whatsapp: true, // WhatsApp web works everywhere
        sms: isMobileDevice(), // SMS only works on mobile
    };
}
