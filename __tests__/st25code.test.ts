import { generateNsmCode } from '../src/st25code';

describe('generateNsmCode', () => {
    it.each([
        ['Rotamint Big Bang', '115507504', '2002-12', '27639101'],
        ['Rotamint Alpha', '139501604', '2005-04', '29850517'],
        ['Triomint Diablo E', '105102759', '2002-02', '44926218'],
        ['Triomint Helios', '113800126', '2001-08', '86583797'],
        ['Super Take Off E', '103900517', '2002-10', '21267329'],
    ])('reproduces the verified menu 173 code for %s', (_machine, registration, startMonth, code) => {
        expect(generateNsmCode(registration, startMonth)).toBe(code);
    });
});
