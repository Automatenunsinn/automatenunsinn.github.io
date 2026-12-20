import { delay } from './async.js';
// Some adapters briefly disappear when the browser changes the baud rate.
// Only resume on the original port, never on a different attached device.
export function watchConnection(port, reset = () => location.reload()) {
    let switching = false;
    let disconnected = false;
    let lastOpen = -Infinity;
    let pendingReset;
    const onDisconnect = () => {
        disconnected = true;
        if (switching)
            return;
        // USB events can arrive just after open() resolves.
        if (performance.now() - lastOpen < 500) {
            clearTimeout(pendingReset);
            pendingReset = setTimeout(() => {
                if (disconnected && !switching)
                    reset();
            }, 500);
        }
        else {
            reset();
        }
    };
    const onConnect = () => { disconnected = false; };
    port.addEventListener?.('disconnect', onDisconnect);
    port.addEventListener?.('connect', onConnect);
    return {
        stop() {
            clearTimeout(pendingReset);
            port.removeEventListener?.('disconnect', onDisconnect);
            port.removeEventListener?.('connect', onConnect);
        },
        async reopen(baudRate) {
            switching = true;
            try {
                try {
                    await port.close();
                }
                catch (error) {
                    if (!disconnected)
                        throw error;
                }
                for (let attempt = 0;; attempt++) {
                    try {
                        await port.open({ baudRate });
                        lastOpen = performance.now();
                        disconnected = false;
                        return;
                    }
                    catch (error) {
                        if (!disconnected || attempt >= 20)
                            throw error;
                        await delay(100);
                    }
                }
            }
            finally {
                switching = false;
                if (disconnected)
                    reset();
            }
        }
    };
}
