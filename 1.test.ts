import { describe, it, expect } from 'vitest';
import { 
  createUser, 
  createBook, 
  calculateArea, 
  getStatusColor, 
  capitalizeFirst, 
  trimAndUpper, 
  getFirstElement, 
  findById,
  type User,
  type Book,
  type HasId
} from './1';

describe('Задание 1: createUser', () => {
  it('должен создавать пользователя с обязательными полями', () => {
    const user = createUser(1, 'Ivan');
    expect(user).toEqual({
      id: 1,
      name: 'Ivan',
      isActive: true
    });
    expect(user.email).toBeUndefined();
  });

  it('должен создавать пользователя со всеми полями', () => {
    const user = createUser(2, 'Anna', 'anna@mail.ru', false);
    expect(user).toEqual({
      id: 2,
      name: 'Anna',
      email: 'anna@mail.ru',
      isActive: false
    });
  });

  it('должен проверять тип isActive как boolean', () => {
    const user = createUser(3, 'Petr');
    expect(typeof user.isActive).toBe('boolean');
  });
});

describe('Задание 2: createBook', () => {
  it('должен создавать книгу без года издания', () => {
    const book: Book = {
      title: 'TypeScript Guide',
      author: 'John Doe',
      genre: 'non-fiction'
    };
    const result = createBook(book);
    expect(result).toEqual(book);
    expect(result.year).toBeUndefined();
  });

  it('должен создавать книгу с годом издания', () => {
    const book: Book = {
      title: 'Novel',
      author: 'Jane Doe',
      year: 2022,
      genre: 'fiction'
    };
    const result = createBook(book);
    expect(result).toEqual(book);
    expect(result.year).toBe(2022);
  });

  it('должен проверять, что genre может быть только fiction или non-fiction', () => {
    const book1: Book = { title: 'Test', author: 'Author', genre: 'fiction' };
    const book2: Book = { title: 'Test', author: 'Author', genre: 'non-fiction' };
    
    expect(createBook(book1).genre).toBe('fiction');
    expect(createBook(book2).genre).toBe('non-fiction');
  });
});

describe('Задание 3: calculateArea', () => {
  it('должен правильно вычислять площадь круга', () => {
    expect(calculateArea('circle', 5)).toBeCloseTo(Math.PI * 25);
    expect(calculateArea('circle', 0)).toBe(0);
    expect(calculateArea('circle', 2.5)).toBeCloseTo(Math.PI * 6.25);
  });

  it('должен правильно вычислять площадь квадрата', () => {
    expect(calculateArea('square', 4)).toBe(16);
    expect(calculateArea('square', 0)).toBe(0);
    expect(calculateArea('square', 2.5)).toBe(6.25);
  });

  it('должен обрабатывать разные числовые значения', () => {
    expect(calculateArea('square', -4)).toBe(16); // В JS (-4)^2 = 16
    expect(calculateArea('circle', -5)).toBeCloseTo(Math.PI * 25);
  });
});

describe('Задание 4: getStatusColor', () => {
  it('должен возвращать правильный цвет для active', () => {
    expect(getStatusColor('active')).toBe('green');
  });

  it('должен возвращать правильный цвет для inactive', () => {
    expect(getStatusColor('inactive')).toBe('gray');
  });

  it('должен возвращать правильный цвет для new', () => {
    expect(getStatusColor('new')).toBe('blue');
  });

  it('должен возвращать black для неизвестного статуса', () => {
    // @ts-expect-error - проверка на непредусмотренный статус
    expect(getStatusColor('unknown')).toBe('black');
  });
});

describe('Задание 5: StringFormatter', () => { 
  describe('capitalizeFirst', () => {
    it('должен делать первую букву заглавной', () => {
      expect(capitalizeFirst('hello')).toBe('Hello');
      expect(capitalizeFirst('world')).toBe('World');
    });

    it('должен обрабатывать пустую строку', () => {
      expect(capitalizeFirst('')).toBe('');
    });

    it('должен переводить в верхний регистр при uppercase=true', () => {
      expect(capitalizeFirst('hello', true)).toBe('HELLO');
    });

    it('не должен изменять пробелы', () => {
      expect(capitalizeFirst('hello ', false)).toBe('Hello ');
    });
  });

  describe('trimAndUpper', () => {
    it('должен удалять пробелы по краям', () => {
      expect(trimAndUpper('  hello  ')).toBe('hello');
      expect(trimAndUpper('\tworld\n')).toBe('world');
    });

    it('должен переводить в верхний регистр при uppercase=true', () => {
      expect(trimAndUpper('  hello  ', true)).toBe('HELLO');
    });

    it('должен обрабатывать пустую строку', () => {
      expect(trimAndUpper('')).toBe('');
      expect(trimAndUpper('   ')).toBe('');
    });
  });
});

describe('Задание 6: getFirstElement', () => {
  it('должен возвращать первый элемент массива чисел', () => {
    expect(getFirstElement([1, 2, 3])).toBe(1);
    expect(getFirstElement([5])).toBe(5);
  });

  it('должен возвращать первый элемент массива строк', () => {
    expect(getFirstElement(['a', 'b', 'c'])).toBe('a');
    expect(getFirstElement(['hello'])).toBe('hello');
  });

  it('должен возвращать undefined для пустого массива', () => {
    expect(getFirstElement([])).toBeUndefined();
  });

  it('должен работать с массивами разных типов', () => {
    expect(getFirstElement([true, false])).toBe(true);
    expect(getFirstElement([{ id: 1 }, { id: 2 }])).toEqual({ id: 1 });
  });
});

describe('Задание 7: findById', () => {
  interface TestItem extends HasId {
    name: string;
  }

  const testItems: TestItem[] = [
    { id: 1, name: 'Item 1' },
    { id: 2, name: 'Item 2' },
    { id: 3, name: 'Item 3' }
  ];

  it('должен находить объект по существующему id', () => {
    const result = findById(testItems, 2);
    expect(result).toEqual({ id: 2, name: 'Item 2' });
  });

  it('должен возвращать undefined для несуществующего id', () => {
    const result = findById(testItems, 5);
    expect(result).toBeUndefined();
  });

  it('должен работать с пустым массивом', () => {
    expect(findById([], 1)).toBeUndefined();
  });

  it('должен работать с объектами, имеющими дополнительные поля', () => {
    interface ExtendedItem extends HasId {
      name: string;
      email?: string;
    }
    
    const extendedItems: ExtendedItem[] = [
      { id: 1, name: 'User 1', email: 'user1@test.com' },
      { id: 2, name: 'User 2' }
    ];
    
    expect(findById(extendedItems, 1)).toEqual({ id: 1, name: 'User 1', email: 'user1@test.com' });
    expect(findById(extendedItems, 2)).toEqual({ id: 2, name: 'User 2' });
  });
});