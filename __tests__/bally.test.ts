import { Fsc, parseCode, genCode, parseCodeString } from '../src/bally';

describe('Fsc parseCode und genCode', () => {
  let bcrypto: Fsc;
  beforeEach(() => {
    bcrypto = new Fsc();
  });

  it('parseCode works with a valid code', () => {
    const code = 'NEGFX-R96P5-C2QNH-8K17X-RKU2H2'.replace(/-/g, '');
    const result = bcrypto.decrypt(code);
    expect(result).toBeInstanceOf(Uint8Array);
    expect(bcrypto.Date).toEqual(new Date(2089, 10, 0)); // 2089-10-30
  });

  it('gencode result', () => {
    const code = 'NEGFX-R96P5-C2QNH-8K17X-RKU2H2'.replace(/-/g, '');
    bcrypto.decrypt(code);
    const date = new Date(2024, 4-1, 1);
    const generated = bcrypto.encryptFsc(date);
    expect(generated).toBe('BUXSE-D72C3-X2TYZ-Q8FYM-KPUGV2');
  });

  it('is not marked decoded until a valid code has been parsed', () => {
    expect(bcrypto.Decoded).toBe(false);
    bcrypto.decrypt('NEGFX-R96P5-C2QNH-8K17X-RKU2H2'.replace(/-/g, ''));
    expect(bcrypto.Decoded).toBe(true);
  });

  it.each([
    ['separators and mixed case', 'd6bg7_6kkdz-7725g e8gqf\nv8cnl6', ['D6BG7', '6KKDZ', '7725G', 'E8GQF', 'V8CNL6']],
    ['unseparated code', 't9uc5yirr2wgrsrag4dp98tqb2', ['T9UC5', 'YIRR2', 'WGRSR', 'AG4DP', '98TQB2']],
    ['ignored punctuation', 'PD9G9- M9YIM-BZBQM-Z2VBD-F7QUG3 .', ['PD9G9', 'M9YIM', 'BZBQM', 'Z2VBD', 'F7QUG3']],
  ])('parseCodeString accepts %s', (_description, input, expected) => {
    expect(parseCodeString(input)).toEqual(expected);
  });

  it.each([
    '',
    'D6BG7-6KKDZ-7725G-E8GQF',
    'D6BG7-6KKDZ-7725G-E8GQF-V8CNL!',
  ])('parseCodeString rejects invalid input %s', (input) => {
    expect(parseCodeString(input)).toBeNull();
  });

});
