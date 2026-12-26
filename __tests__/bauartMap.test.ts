import { bauartMap, loadBauartMap } from '../src/bauartMap';

test.each([
    ['network error', () => Promise.reject(new Error('offline'))],
    ['HTTP error', async () => ({ ok: false, status: 404, text: async () => 'Bauartnummer,Bauartname\n1,404' })]
])('page setup continues after a %s', async (_name, response) => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    globalThis.fetch = jest.fn(response) as any;
    await expect(loadBauartMap()).resolves.toBeUndefined();
    expect(bauartMap).toEqual({});
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
});
