import { translate } from '../src/utils/translations';

describe('translate', () => {
  it('returns localized hardcoded UI strings', () => {
    expect(translate('Hindi', 'Cancel')).toBe('रद्द करें');
    expect(translate('Spanish', 'Not now')).toBe('Ahora no');
  });

  it('leaves unknown or database-provided text unchanged', () => {
    const databaseValue = 'River View Apartments';

    expect(translate('Hindi', databaseValue)).toBe(databaseValue);
    expect(translate('Hindi', 'Apartment: {name}', { name: databaseValue })).toBe(
      `Apartment: ${databaseValue}`,
    );
    expect(translate('Hindi', '{name} has been restored successfully.', { name: databaseValue })).toBe(
      `${databaseValue} को सफलतापूर्वक पुनर्स्थापित किया गया।`,
    );
  });

  it('falls back to the source string for English and unsupported languages', () => {
    expect(translate('English', 'Cancel')).toBe('Cancel');
    expect(translate('Klingon', 'Cancel')).toBe('Cancel');
  });
});
