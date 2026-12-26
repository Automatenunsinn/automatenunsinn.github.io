import { requireSupportedHost } from '../src/abCheck';
import { Fsc } from '../src/bally';
import { patchRom } from '../src/bpatcher';
import { buildV2Eeprom } from '../src/zlk';

afterEach(() => { delete (globalThis as any).window; });

test('unsupported hosts refuse to run instead of producing wrong output', async () => {
    const eeprom = () => buildV2Eeprom('123456789', new Uint8Array([2, 0x87]));
    expect(requireSupportedHost).not.toThrow();
    expect(eeprom).not.toThrow();
    (globalThis as any).window = { location: { hostname: 'astl.example' } };
    expect(eeprom).toThrow('nicht unterstützt');
    expect(() => new Fsc().encrypt(new Uint8Array(16), 0)).toThrow('nicht unterstützt');
    await expect(patchRom(new Uint8Array(0x80000), '20300101', '212345678')).rejects.toThrow('nicht unterstützt');
});
