export type AdpSusCommand = 'MILLIO' | 'RAMINI';

export function buildAdpSusCommand(command: AdpSusCommand): Uint8Array {
    // Mega Fifty-Five F1: dispatcher 0x10cf6, command table 0x1ac82,
    // handlers 0x10db8 (MILLIO) and 0x10dd6 (RAMINI).
    if (command !== 'MILLIO' && command !== 'RAMINI') throw new Error('Unbekannter ADP-SuS-Befehl.');
    return new TextEncoder().encode('\x1bX' + command + '\n');
}
