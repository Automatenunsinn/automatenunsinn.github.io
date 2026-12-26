import { EventEmitter } from 'node:events';
import { uploadEeprom, verifyEeprom } from '../src/stk500utils';

/** ArduinoISP stand-in with an EEPROM that still holds old data. */
class FakeProgrammer extends EventEmitter {
    memory = new Uint8Array(256).fill(0x55);
    address = 0;
    writes = 0;

    write(command: Uint8Array): void {
        const length = command[2];
        let reply = [0x14, 0x10];
        if (command[0] === 0x64) {
            this.writes++;
            this.memory.set(command.slice(4, 4 + length), this.address);
        } else {
            reply = [0x14, ...this.memory.slice(this.address, this.address + length), 0x10];
        }
        queueMicrotask(() => this.emit('data', Buffer.from(reply)));
    }
}

const image = Buffer.alloc(256, 0xFF);
image.fill(1, 0, 16);

function setup() {
    const programmer = new FakeProgrammer();
    const stk = {
        loadAddress: (_: unknown, address: number, _timeout: number, done: () => void) => {
            programmer.address = address * 2;
            done();
        }
    };
    return { programmer, stk };
}

test('EEPROM upload overwrites old data with 0xFF when the chip was not erased', async () => {
    const { programmer, stk } = setup();
    await uploadEeprom(programmer as any, stk, image);
    await verifyEeprom(programmer as any, stk, image);
    expect(Array.from(programmer.memory)).toEqual(Array.from(image));
});

test('EEPROM upload skips blank pages after an erase', async () => {
    const { programmer, stk } = setup();
    programmer.memory.fill(0xFF);
    await uploadEeprom(programmer as any, stk, image, undefined, true);
    expect(programmer.writes).toBe(4);
    expect(Array.from(programmer.memory)).toEqual(Array.from(image));
});
