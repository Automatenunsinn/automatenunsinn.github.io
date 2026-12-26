declare global {
    interface Window {
        offlineFiles?: Record<string, string>;
    }
}

/**
 * Fetch a file shipped with the site. Browsers block fetch() for pages opened
 * from disk, so there the copies generated in offline/ are loaded as scripts.
 */
export async function fetchAsset(url: string): Promise<Response> {
    if (typeof location === 'undefined' || location.protocol !== 'file:' || /^https?:/i.test(url)) {
        return fetch(url);
    }
    const name = url.replace(/^\.\//, '');
    if (window.offlineFiles?.[name] === undefined) {
        await new Promise<void>((resolve, reject) => {
            const script = document.createElement('script');
            script.src = `offline/${name}.js`;
            script.onload = () => resolve();
            script.onerror = () => reject(new Error(`${name} konnte nicht geladen werden.`));
            document.head.append(script);
        });
    }
    const data = atob(window.offlineFiles![name]);
    return new Response(Uint8Array.from(data, char => char.charCodeAt(0)));
}
