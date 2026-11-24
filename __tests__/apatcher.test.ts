import { readFileSync } from 'fs';
import { adpChecksum, mergeAdpRoms, patchAdpRom, splitAdpRom } from '../src/apatcherCore';
import { readUint32BE } from '../src/utils/binary';
import { findAdpPatchSites, branchTarget } from '../src/adpPatterns';

test('U2/U6 are even/odd lanes and retain exact chip sizes', () => {
    const u2 = new Uint8Array(0x10000).fill(0x12),
        u6 = new Uint8Array(0x10000).fill(0x34);
    const merged = mergeAdpRoms(u2, u6);
    expect(Array.from(merged.slice(0, 4))).toEqual([0x12, 0x34, 0x12, 0x34]);
    expect(splitAdpRom(merged)).toEqual([u2, u6]);
    expect(() => mergeAdpRoms(u2, u6.slice(1))).toThrow();
});

test('rejects unknown firmware and invalid checksum limits', () => {
    expect(() =>
        patchAdpRom(new Uint8Array(0x20000), {
            autoInit: true,
            skipFAE: false,
            skipFAA: false,
            checksum: 'preserve'
        })
    ).toThrow('Unbekannte');
    expect(() => adpChecksum(new Uint8Array(0x20000))).toThrow();
});

// Supply a local legally obtained merged image; never distribute ROM fixtures.
for (const [name, fixture] of [
    ['DISC 4000 F2', process.env.ADP_DISC4000_ROM],
    ['Big Winner F1', process.env.ADP_BIGWINNER_ROM],
    ['Money F1', process.env.ADP_MONEY_ROM]
]) {
    (fixture ? describe : describe.skip)(name + ' original-image regression', () => {
        const source = fixture ? new Uint8Array(readFileSync(fixture)) : new Uint8Array();
        test.each(Array.from({ length: 8 }, (_, i) => i))(
            'option mask %i preserves checksum or uses exact fallback',
            (mask) => {
                const original = new Uint8Array(source);
                const sites = findAdpPatchSites(source);
                const result = patchAdpRom(source, {
                    autoInit: !!(mask & 1),
                    skipFAE: !!(mask & 2),
                    skipFAA: !!(mask & 4),
                    checksum: 'preserve'
                });
                expect(source).toEqual(original);
                expect(result.rom.length).toBe(source.length);
                expect(mergeAdpRoms(...splitAdpRom(result.rom))).toEqual(result.rom);
                if (result.checksumMethod === 'tail' || !mask)
                    expect(adpChecksum(result.rom)).toBe(readUint32BE(source, 0x1000));
                else {
                    expect(
                        Array.from(result.rom.slice(sites.checksumBranch, sites.checksumBranch + 2))
                    ).toEqual([0x60, 0x0c]);
                    expect(result.rom.slice(0x1004, 0x1008)).toEqual(source.slice(0x1004, 0x1008));
                    const end = readUint32BE(source, 0x1004) + 1;
                    expect(result.rom.slice(end)).toEqual(source.slice(end));
                }
                if (mask & 1) {
                    expect(branchTarget(result.rom, sites.initFirst)).toBe(sites.initFirstTarget);
                    expect(branchTarget(result.rom, sites.initSecond)).toBe(sites.initHandler);
                }
                if (mask & 4) {
                    expect(branchTarget(result.rom, sites.faa)).toBe(sites.faaExit);
                    expect(result.rom.slice(sites.faaExit, sites.faaExit + 32)).toEqual(
                        source.slice(sites.faaExit, sites.faaExit + 32)
                    );
                }
            }
        );
        test('explicit bypass and re-patch rejection', () => {
            const r = patchAdpRom(source, {
                autoInit: true,
                skipFAE: true,
                skipFAA: true,
                checksum: 'bypass'
            });
            expect(r.checksumMethod).toBe('bypass');
            expect(() =>
                patchAdpRom(r.rom, { autoInit: true, skipFAE: false, skipFAA: false, checksum: 'preserve' })
            ).toThrow();
            expect(() =>
                patchAdpRom(mergeAdpRoms(...(splitAdpRom(source).reverse() as [Uint8Array, Uint8Array])), {
                    autoInit: true,
                    skipFAE: false,
                    skipFAA: false,
                    checksum: 'preserve'
                })
            ).toThrow();
        });
        test('matches moved code without relying on ROM CRC or patch offsets', () => {
            const moved = new Uint8Array(source),
                sites = findAdpPatchSites(source);
            const offset = 0x2000;
            // Move the preceding function-pointer setup with the decision/handler.
            // Its immediate absolute target remains valid at the original clearer.
            const start = sites.initFirst - 6 - 0x500,
                end = sites.initHandler + 0x100;
            moved.copyWithin(start + offset, start, end);
            moved.fill(0xff, start, end);
            new DataView(moved.buffer).setUint32(0x1000, adpChecksum(moved));
            const found = findAdpPatchSites(moved);
            expect(found.initFirst).toBe(sites.initFirst + offset);
            expect(found.initHandler).toBe(sites.initHandler + offset);
            const r = patchAdpRom(moved, {
                autoInit: true,
                skipFAE: true,
                skipFAA: true,
                checksum: 'bypass'
            });
            expect(branchTarget(r.rom, found.initFirst)).toBe(found.initFirstTarget);
        });
        test('unchecked checksum leaves the header, tail and checksum check untouched', () => {
            const sites = findAdpPatchSites(source);
            const result = patchAdpRom(source, {
                autoInit: true,
                skipFAE: false,
                skipFAA: false,
                checksum: 'none'
            });
            const end = readUint32BE(source, 0x1004) + 1;
            expect(result.checksumMethod).toBe('unchanged');
            expect(result.rom.slice(0x1000, 0x1008)).toEqual(source.slice(0x1000, 0x1008));
            expect(result.rom.slice(end)).toEqual(source.slice(end));
            expect(result.rom[sites.checksumBranch]).toBe(source[sites.checksumBranch]);
            expect(branchTarget(result.rom, sites.initSecond)).toBe(sites.initHandler);
        });

        test('rejects duplicate signatures and incorrect text references', () => {
            const sites = findAdpPatchSites(source),
                duplicate = new Uint8Array(source);
            duplicate.set(source.slice(sites.initFirst - 6, sites.initFirst + 36), 0x1800);
            expect(() => findAdpPatchSites(duplicate)).toThrow('mehrdeutige');
            const badText = new Uint8Array(source);
            badText[readUint32BE(source, sites.fae + 6)] = 0;
            expect(() => findAdpPatchSites(badText)).toThrow('Textreferenz');
        });
    });
}
