import { SnakeNamingStrategy } from './snake-naming.strategy';

describe('SnakeNamingStrategy', () => {
  const strategy = new SnakeNamingStrategy();

  it('converts camelCase properties to snake_case columns', () => {
    expect(strategy.columnName('createdAt', undefined, [])).toBe('created_at');
    expect(strategy.columnName('passwordHash', undefined, [])).toBe('password_hash');
    expect(strategy.columnName('email', undefined, [])).toBe('email');
  });

  it('lets an explicit column name win', () => {
    expect(strategy.columnName('createdAt', 'created_on', [])).toBe('created_on');
  });

  it('prefixes embedded columns', () => {
    expect(strategy.columnName('street', undefined, ['homeAddress'])).toBe('home_address_street');
  });

  it('names join columns after the relation', () => {
    expect(strategy.joinColumnName('user', 'id')).toBe('user_id');
    expect(strategy.joinColumnName('replacedBy', 'id')).toBe('replaced_by_id');
  });
});
