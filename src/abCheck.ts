export default function abCheck(): boolean {
    if (typeof window !== 'undefined') {
        if (window.location.hostname.includes("astl")) {
            return false;        
        }
    }
    return true;
}

/** Refuse to run instead of producing unusable codes or images. */
export function requireSupportedHost(): void {
    if (!abCheck()) throw new Error('Diese Kopie der Website wird nicht unterstützt.');
}
