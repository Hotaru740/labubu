import { describe, it, expect } from '@jest/globals';
import { csvToJSON } from './csvToJSON';

describe('csvToJSON', () => {
    it('должен корректно преобразовывать CSV с разделителем ";"', () => {
        const input = ["p1;p2;p3;p4", "1;A;b;c", "2;B;v;d"];
        const result = csvToJSON(input, ';');
        
        expect(result).toEqual([
            { p1: 1, p2: 'A', p3: 'b', p4: 'c' },
            { p1: 2, p2: 'B', p3: 'v', p4: 'd' }
        ]);
    });

    it('должен корректно преобразовывать CSV с разделителем ","', () => {
        const input = ["name,age,city", "John,30,New York", "Jane,25,London"];
        const result = csvToJSON(input, ',');
        
        expect(result).toEqual([
            { name: 'John', age: 30, city: 'New York' },
            { name: 'Jane', age: 25, city: 'London' }
        ]);
    });

    it('должен преобразовывать числовые строки в числа', () => {
        const input = ["id,value", "1,42", "2,3.14"];
        const result = csvToJSON(input, ',');
        
        expect(result).toEqual([
            { id: 1, value: 42 },
            { id: 2, value: 3.14 }
        ]);
    });

    it('должен выбрасывать ошибку при пустом входном массиве', () => {
        expect(() => csvToJSON([], ';')).toThrow('Входной массив не может быть пустым');
    });

    it('должен выбрасывать ошибку при пустых заголовках', () => {
        expect(() => csvToJSON([""], ';')).toThrow('Заголовки не могут быть пустыми');
    });

    it('должен выбрасывать ошибку при несоответствии количества полей', () => {
        const input = ["p1;p2;p3", "1;A", "2;B;v;d"];
        expect(() => csvToJSON(input, ';')).toThrow('Несоответствие количества полей в строке 1');
    });

    it('должен корректно обрабатывать пустые значения', () => {
        const input = ["p1;p2", "1;", "2;B"];
        const result = csvToJSON(input, ';');
        
        expect(result).toEqual([
            { p1: 1, p2: '' },
            { p1: 2, p2: 'B' }
        ]);
    });
});