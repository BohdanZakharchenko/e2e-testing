import { substring, slice, indexOf } from './sample.js';


// ТЕСТИ ДЛЯ ФУНКЦІЇ substring
describe('Тестування функції substring', () => {
  
  test('1. Має вирізати правильну частину рядка за звичайних індексів', () => {
    expect(substring('JavaScript', 0, 4)).toBe('Java');
  });

  test('2. Має поміняти індекси місцями, якщо start > end', () => {
    expect(substring('Hello', 3, 1)).toBe('el'); // з 1 по 3 індекс
  });

  test('3. Має вирізати текст до кінця рядка, якщо параметр end відсутній', () => {
    expect(substring('Frontend', 4)).toBe('tend');
  });

  test('4. Має трактувати відʼємні індекси як 0', () => {
    expect(substring('Code', -2, 2)).toBe('Co'); // перетворюється на (0, 2)
  });

  test('5. Має повернути порожній рядок, якщо індекси однакові', () => {
    expect(substring('React', 2, 2)).toBe('');
  });
});


// ТЕСТИ ДЛЯ ФУНКЦІЇ slice
describe('Тестування функції slice', () => {

  test('1. Має вирізати частину рядка за звичайних позитивних індексів', () => {
    expect(slice('Developer', 0, 4)).toBe('Deve');
  });

  test('2. Має повернути порожній рядок, якщо start > end (на відміну від substring)', () => {
    expect(slice('JavaScript', 4, 1)).toBe('');
  });

  test('3. Має рахувати позицію з кінця рядка, якщо передано відʼємний старт', () => {
    expect(slice('Framework', -4)).toBe('work');
  });

  test('4. Має успішно комбінувати позитивний старт та відʼємний енд', () => {
    expect(slice('Application', 0, -3)).toBe('Applicat');
  });

  test('5. Має повернути копію всього рядка, якщо параметри не передані', () => {
    
    expect(slice('Vue', undefined, undefined)).toBe('Vue');
  });
});


// ТЕСТИ ДЛЯ ФУНКЦІЇ indexOf

describe('Тестування функції indexOf', () => {

  test('1. Має повернути індекс першого входження підрядка', () => {
    expect(indexOf('Hello World', 'World')).toBe(6);
  });

  test('2. Має повернути -1, якщо підрядок не знайдено', () => {
    expect(indexOf('Programming', 'java')).toBe(-1);
  });

  test('3. Має бути чутливою до регістру', () => {
    expect(indexOf('Apple', 'apple')).toBe(-1);
  });

  test('4. Має повернути індекс найпершого входження, якщо символів декілька', () => {
    expect(indexOf('banana', 'a')).toBe(1);
  });

  test('5. Має повернути 0, якщо шукаємо порожній рядок', () => {
    expect(indexOf('Anything', '')).toBe(0);
  });
});