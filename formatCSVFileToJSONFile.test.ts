import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import { formatCSVFileToJSONFile } from './csvToJSON'; 

jest.mock('node:fs/promises', () => ({
    readFile: jest.fn(),
    writeFile: jest.fn()
}));

import { readFile, writeFile } from 'node:fs/promises';

const mockReadFile = readFile as jest.MockedFunction<typeof readFile>;
const mockWriteFile = writeFile as jest.MockedFunction<typeof writeFile>;

describe('formatCSVFileToJSONFile', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('должен корректно читать CSV файл и записывать JSON', async () => {
        mockReadFile.mockResolvedValue('p1;p2;p3\n1;A;b\n2;B;v');

        await formatCSVFileToJSONFile('input.csv', 'output.json', ';');

        expect(mockReadFile).toHaveBeenCalledWith('input.csv', 'utf-8');
        
        expect(mockWriteFile).toHaveBeenCalledWith(
            'output.json',
            JSON.stringify([
                { p1: 1, p2: 'A', p3: 'b' },
                { p1: 2, p2: 'B', p3: 'v' }
            ], null, 2),
            'utf-8'
        );
    });

    it('должен выбрасывать ошибку при чтении несуществующего файла', async () => {
        mockReadFile.mockRejectedValue(new Error('File not found'));

        await expect(formatCSVFileToJSONFile('nonexistent.csv', 'output.json', ';'))
            .rejects
            .toThrow('Ошибка обработки файла: File not found');
        
        expect(mockWriteFile).not.toHaveBeenCalled();
    });

    it('должен выбрасывать ошибку при пустом файле', async () => {
        mockReadFile.mockResolvedValue('');

        await expect(formatCSVFileToJSONFile('empty.csv', 'output.json', ';'))
            .rejects
            .toThrow('Входной файл пуст');
        
        expect(mockWriteFile).not.toHaveBeenCalled();
    });

    it('должен корректно обрабатывать файл с несколькими строками и пробелами', async () => {
        mockReadFile.mockResolvedValue('name,age\nJohn,30\nJane,25\n');

        await formatCSVFileToJSONFile('input.csv', 'output.json', ',');

        expect(mockWriteFile).toHaveBeenCalledWith(
            'output.json',
            JSON.stringify([
                { name: 'John', age: 30 },
                { name: 'Jane', age: 25 }
            ], null, 2),
            'utf-8'
        );
    });

    it('должен выбрасывать ошибку при несоответствии количества полей в CSV', async () => {
        mockReadFile.mockResolvedValue('p1;p2\n1;A;b\n2;B');

        await expect(formatCSVFileToJSONFile('input.csv', 'output.json', ';'))
            .rejects
            .toThrow('Несоответствие количества полей в строке 1');
        
        expect(mockWriteFile).not.toHaveBeenCalled();
    });

    it('должен корректно обрабатывать числовые значения', async () => {
        mockReadFile.mockResolvedValue('id;value;active\n1;42;true\n2;3.14;false');

        await formatCSVFileToJSONFile('input.csv', 'output.json', ';');

        expect(mockWriteFile).toHaveBeenCalledWith(
            'output.json',
            JSON.stringify([
                { id: 1, value: 42, active: 'true' },
                { id: 2, value: 3.14, active: 'false' }
            ], null, 2),
            'utf-8'
        );
    });
});
it('должен перевыбрасывать ошибку, если это не экземпляр Error', async () => {
    mockReadFile.mockRejectedValue('Строковая ошибка');
    
    await expect(formatCSVFileToJSONFile('input.csv', 'output.json', ';'))
        .rejects
        .toBe('Строковая ошибка');
});