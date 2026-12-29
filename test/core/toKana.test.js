import { toKana, splitIntoConvertedKana } from '../../src/toKana';
import { JA_PUNC, EN_PUNC } from '../helpers/conversionTables';

describe('toKana()', () => {
  it('sane defaults', () => {
    expect(toKana()).toEqual('');
    expect(toKana('')).toEqual('');
  });

  it('Lowercase characters are transliterated to hiragana.', () =>
    expect(toKana('onaji')).toBe('おなじ'));

  it('Lowercase with double consonants and double vowels are transliterated to hiragana.', () =>
    expect(toKana('buttsuuji')).toBe('ぶっつうじ'));

  it('accepts Hepburn tch without changing other tc sequences', () => {
    expect(toKana('matcha kotchi')).toBe(toKana('maccha kocchi'));
    expect(toKana('tca tci tcyu tc')).toBe('tか tき tちゅ tc');
    expect(toKana('maTCHa')).toBe('まっちゃ');
    expect(toKana('tchi', { customKanaMapping: { tchi: 'ち' } })).toBe('ち');
    expect(toKana('matcha', { customKanaMapping: { matcha: '抹茶' } })).toBe('抹茶');
    expect(toKana('match', { IMEMode: true })).toBe('まtch');
    expect(toKana('matcha', { IMEMode: true })).toBe('まっちゃ');
  });

  it('keeps the original offsets and an unfinished ch in IME mode', () => {
    expect(splitIntoConvertedKana('matchatch', { IMEMode: true })).toEqual([
      [0, 2, 'ま'],
      [2, 6, 'っちゃ'],
      [6, 7, 't'],
      [7, 9, null],
    ]);
  });

  it('Uppercase characters are transliterated to katakana.', () =>
    expect(toKana('ONAJI')).toBe('オナジ'));

  it('Uppercase with double consonants and double vowels are transliterated to katakana.', () =>
    expect(toKana('BUTTSUUJI')).toBe('ブッツウジ'));

  it('WaniKani -> わにかに - Mixed case returns hiragana (katakana only if all letters of mora are uppercased).', () =>
    expect(toKana('WaniKani')).toBe('わにかに'));

  it('Converts Ryukyuan / earlier japanese k constructions', () => {
    expect(toKana('kwi kuxi kuli kwe kuxe kule kwo kuxo kulo')).toBe(
      'くぃ くぃ くぃ くぇ くぇ くぇ くぉ くぉ くぉ'
    );
  });

  it('Non-romaji will be passed through.', () =>
    expect(toKana('ワニカニ AiUeO 鰐蟹 12345 @#$%')).toBe('ワニカニ アいウえオ 鰐蟹 12345 @#$%'));

  it('It handles mixed syllabaries', () =>
    expect(toKana('座禅‘zazen’スタイル')).toBe('座禅「ざぜん」スタイル'));

  it('Will convert short to long dashes', () => expect(toKana('batsuge-mu')).toBe('ばつげーむ'));

  it('Will convert punctuation but pass through spaces', () =>
    expect(toKana(EN_PUNC.join(' '))).toBe(JA_PUNC.join(' ')));

  describe('without IME Mode', () => {
    it("solo n's are transliterated regardless of following chars", () => {
      expect(toKana('n')).toBe('ん');
      expect(toKana('shin')).toBe('しん');
    });
    it("double n's are transliterated to double ん", () => expect(toKana('nn')).toBe('んん'));
  });

  describe('with IME Mode', () => {
    it("solo n's are not transliterated unless chars follow", () => {
      expect(toKana('n', { IMEMode: true })).toBe('n');
      expect(toKana('shin', { IMEMode: true })).toBe('しn');
      expect(toKana('shinyou', { IMEMode: true })).toBe('しにょう');
      expect(toKana("shin'you", { IMEMode: true })).toBe('しんよう');
      expect(toKana('shin you', { IMEMode: true })).toBe('しんよう');
    });
    it("double n's are transliterated to single　ん", () =>
      expect(toKana('nn', { IMEMode: true })).toBe('ん'));
  });

  describe('useObsoleteKana', () => {
    it('useObsoleteKana is false by default', () => {
      expect(toKana('wi')).toBe('うぃ');
      expect(toKana('WI')).toBe('ウィ');
    });
    it('wi = ゐ (when useObsoleteKana is true)', () =>
      expect(toKana('wi', { useObsoleteKana: true })).toBe('ゐ'));
    it('we = ゑ (when useObsoleteKana is true)', () =>
      expect(toKana('we', { useObsoleteKana: true })).toBe('ゑ'));
    it('WI = ヰ (when useObsoleteKana is true)', () =>
      expect(toKana('WI', { useObsoleteKana: true })).toBe('ヰ'));
    it('WE = ヱ (when useObsoleteKana is true)', () =>
      expect(toKana('WE', { useObsoleteKana: true })).toBe('ヱ'));
  });
});

describe('splitIntoConvertedKana()', () => {
  it('sane defaults', () => {
    expect(splitIntoConvertedKana()).toEqual([]);
    expect(splitIntoConvertedKana('')).toEqual([]);
  });

  it('Lowercase characters are transliterated to hiragana.', () =>
    expect(splitIntoConvertedKana('onaji')).toEqual([[0, 1, 'お'], [1, 3, 'な'], [3, 5, 'じ']]));

  it('Lowercase with double consonants and double vowels are transliterated to hiragana.', () =>
    expect(splitIntoConvertedKana('buttsuuji')).toEqual([
      [0, 2, 'ぶ'],
      [2, 6, 'っつ'],
      [6, 7, 'う'],
      [7, 9, 'じ'],
    ]));

  it('Non-romaji will be passed through.', () =>
    expect(splitIntoConvertedKana('ワニカニ AiUeO 鰐蟹 12345 @#$%')).toEqual([
      [0, 1, 'ワ'],
      [1, 2, 'ニ'],
      [2, 3, 'カ'],
      [3, 4, 'ニ'],
      [4, 5, ' '],
      [5, 6, 'あ'],
      [6, 7, 'い'],
      [7, 8, 'う'],
      [8, 9, 'え'],
      [9, 10, 'お'],
      [10, 11, ' '],
      [11, 12, '鰐'],
      [12, 13, '蟹'],
      [13, 14, ' '],
      [14, 15, '1'],
      [15, 16, '2'],
      [16, 17, '3'],
      [17, 18, '4'],
      [18, 19, '5'],
      [19, 20, ' '],
      [20, 21, '@'],
      [21, 22, '#'],
      [22, 23, '$'],
      [23, 24, '%'],
    ]));

  it('It handles mixed syllabaries', () =>
    expect(splitIntoConvertedKana('座禅‘zazen’スタイル')).toEqual([
      [0, 1, '座'],
      [1, 2, '禅'],
      [2, 3, '「'],
      [3, 5, 'ざ'],
      [5, 7, 'ぜ'],
      [7, 8, 'ん'],
      [8, 9, '」'],
      [9, 10, 'ス'],
      [10, 11, 'タ'],
      [11, 12, 'イ'],
      [12, 13, 'ル'],
    ]));

  it('Will convert short to long dashes', () =>
    expect(splitIntoConvertedKana('batsuge-mu')).toEqual([
      [0, 2, 'ば'],
      [2, 5, 'つ'],
      [5, 7, 'げ'],
      [7, 8, 'ー'],
      [8, 10, 'む'],
    ]));

  it('Will convert punctuation but pass through spaces', () =>
    expect(splitIntoConvertedKana(EN_PUNC.join(' '))).toEqual([
      [0, 1, '！'],
      [1, 2, ' '],
      [2, 3, '？'],
      [3, 4, ' '],
      [4, 5, '。'],
      [5, 6, ' '],
      [6, 7, '：'],
      [7, 8, ' '],
      [8, 9, '・'],
      [9, 10, ' '],
      [10, 11, '、'],
      [11, 12, ' '],
      [12, 13, '〜'],
      [13, 14, ' '],
      [14, 15, 'ー'],
      [15, 16, ' '],
      [16, 17, '「'],
      [17, 18, ' '],
      [18, 19, '」'],
      [19, 20, ' '],
      [20, 21, '『'],
      [21, 22, ' '],
      [22, 23, '』'],
      [23, 24, ' '],
      [24, 25, '［'],
      [25, 26, ' '],
      [26, 27, '］'],
      [27, 28, ' '],
      [28, 29, '（'],
      [29, 30, ' '],
      [30, 31, '）'],
      [31, 32, ' '],
      [32, 33, '｛'],
      [33, 34, ' '],
      [34, 35, '｝'],
    ]));
});
