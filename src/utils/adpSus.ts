const adpSusCommands = ['MILLIO', 'RAMINI', 'SECUR ', 'CHIMIL', 'ZUL_NR', 'GRAFIK', 'GRAEIN', 'GRAAUS'] as const;

export type AdpSusCommand = typeof adpSusCommands[number];

export function buildAdpSusCommand(command: AdpSusCommand): Uint8Array {
    // Money F1 dispatcher 0x1936a expects six command bytes followed by LF.
    // The table at 0x281c2 includes a trailing space in SECUR.
    if (!adpSusCommands.includes(command)) throw new Error('Unbekannter ADP-SuS-Befehl.');
    return new TextEncoder().encode('\x1bX' + command + '\n');
}
