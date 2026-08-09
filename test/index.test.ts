import { describe, expect, expectTypeOf, it } from 'vitest';

import { fixture, type SallytestFixture } from '../src/index.ts';

describe('typed acceptance fixture', () => {
    it('exposes the sallyport protocol identity', () => {
        expect(fixture).toEqual({
            name: 'sallytest',
            protocol: 'sallyport/0.1',
        });
        expect(Object.isFrozen(fixture)).toBe(true);
    });

    it('retains literal types for clean consumers', () => {
        expectTypeOf(fixture).toExtend<SallytestFixture>();
        expectTypeOf(fixture.name).toEqualTypeOf<'sallytest'>();
        expectTypeOf(fixture.protocol).toEqualTypeOf<'sallyport/0.1'>();
    });
});
