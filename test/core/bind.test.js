/**
 * @jest-environment jsdom
 */

import bind from '../../src/bind';
import unbind from '../../src/unbind';

describe('bind during IME composition', () => {
  let input;

  beforeEach(() => {
    input = document.createElement('textarea');
    bind(input);
  });

  afterEach(() => {
    unbind(input);
    jest.restoreAllMocks();
  });

  function update(data) {
    input.dispatchEvent(new CompositionEvent('compositionupdate', { data }));
    input.value = data;
    input.dispatchEvent(new InputEvent('input', { data, isComposing: true }));
  }

  it('leaves a Latin candidate alone until Japanese composition ends', () => {
    input.dispatchEvent(new CompositionEvent('compositionstart'));
    update('えいご');
    update('A5');
    expect(input.value).toBe('A5');

    update('英語');
    input.dispatchEvent(new CompositionEvent('compositionend', { data: '英語' }));
    input.value += 'ka';
    input.dispatchEvent(new InputEvent('input'));
    expect(input.value).toBe('英語か');
  });

  it('still converts romaji when Gboard repeats the converted text', () => {
    jest.spyOn(window.navigator, 'userAgent', 'get').mockReturnValue('Android');
    update('か');
    update('かna');
    expect(input.value).toBe('かな');
  });
});
