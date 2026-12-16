import { generateNsmCode } from '../src/st25code';

describe('generateNsmCode', () => {
    it.each([
        ['Rotamint Big Bang', '115507504', '2002-12', '27639101'],
        ['Rotamint Alpha', '139501604', '2005-04', '29850517'],
        ['Triomint Diablo E', '105102759', '2002-02', '44926218'],
        ['Triomint Helios', '113800126', '2001-08', '86583797'],
        ['Super Take Off E', '103900517', '2002-10', '21267329'],
        ['Triomint Dragon', '128600048', '2003-08', '33751807'],
    ])('reproduces the verified menu 173 code for %s', (_machine, registration, startMonth, code) => {
        expect(generateNsmCode(registration, startMonth)).toBe(code);
    });

    it.each([
        ['Triomint X-Eins', '224500403', '2011-05', '10304019'],
        ['Triomint Chip Runner', '206500441', '2007-03', '05092225', 'TR 3.2'],
    ])('uses the version-specific menu 173 parameters for %s', (_machine, registration, startMonth, code, trVersion = 'TR 4.0') => {
        expect(generateNsmCode(registration, startMonth, trVersion)).toBe(code);
    });

    it.todo('reproduces the reported Triomint Jumper code 11015034 for 119200077 / 2002-08');
});
