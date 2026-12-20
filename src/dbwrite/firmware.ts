import { deviceConfig } from '../fileMappings.js';

export function resolveConfig(dbtype: number, selected: string): string | undefined {
    // The loader compares only the first three bytes. Keep the selected
    // hardware variant if several loaders share those bytes.
    const type = (dbtype >>> 0).toString(16).padStart(8, '0');
    const prefix = type.slice(0, 6);
    if (deviceConfig[selected] && selected.startsWith(prefix)) return selected;
    if (deviceConfig[type]) return type;
    return Object.keys(deviceConfig).find(id => id.startsWith(prefix));
}
