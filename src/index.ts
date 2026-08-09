export interface SallytestFixture {
    readonly name: 'sallytest';
    readonly protocol: 'sallyport/0.1';
}

export const fixture = Object.freeze({
    name: 'sallytest',
    protocol: 'sallyport/0.1',
}) satisfies SallytestFixture;
