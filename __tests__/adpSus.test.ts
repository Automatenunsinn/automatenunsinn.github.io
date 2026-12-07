import { buildAdpSusCommand } from '../src/utils/adpSus';

test.each(['MILLIO', 'RAMINI'] as const)('frames %s for the SuS service dispatcher', command => {
    expect(Array.from(buildAdpSusCommand(command))).toEqual([
        0x1b, 0x58, ...Array.from(command, char => char.charCodeAt(0)), 0x0a
    ]);
});
