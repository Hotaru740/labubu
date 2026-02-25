import { readFile, writeFile } from 'node:fs/promises';

/**
 * Преобразует CSV данные в массив объектов JSON
 * @param input - массив строк CSV (первая строка - заголовки)
 * @param delimiter - разделитель полей
 * @returns массив объектов
 * @throws Error при несоответствии количества полей или типов
 */
export function csvToJSON(input: string[], delimiter: string): Record<string, any>[] {
    if (!input || input.length === 0) {
        throw new Error('Входной массив не может быть пустым');
    }

    const headers = input[0].split(delimiter);
        if (headers.length === 0 || (headers.length === 1 && headers[0] === '')) {
        throw new Error('Заголовки не могут быть пустыми');
    }

    const result: Record<string, any>[] = [];

    for (let i = 1; i < input.length; i++) {
        const values = input[i].split(delimiter);
        
        if (values.length !== headers.length) {
            throw new Error(`Несоответствие количества полей в строке ${i}: ожидалось ${headers.length}, получено ${values.length}`);
        }

        const obj: Record<string, any> = {};
        for (let j = 0; j < headers.length; j++) {
            const cellValue = values[j];
            if (cellValue === '') {
                obj[headers[j]] = ''; 
            } else {
                const numValue = Number(cellValue);
                obj[headers[j]] = isNaN(numValue) ? cellValue : numValue;
            }
        }
        result.push(obj);
    }

    return result;
}

/**
 * Читает CSV файл, преобразует в JSON и записывает в другой файл
 * @param input - путь к входному CSV файлу
 * @param output - путь к выходному JSON файлу
 * @param delimiter - разделитель полей
 */
export async function formatCSVFileToJSONFile(
    input: string, 
    output: string, 
    delimiter: string
): Promise<void> {
    try {
        const data = await readFile(input, 'utf-8');
        const lines = data.split('\n').filter(line => line.trim() !== '');
        
        if (lines.length === 0) {
            throw new Error('Входной файл пуст');
        }

        const jsonData = csvToJSON(lines, delimiter);
        const jsonString = JSON.stringify(jsonData, null, 2);
        
        await writeFile(output, jsonString, 'utf-8');
    } catch (error) {
        if (error instanceof Error) {
            throw new Error(`Ошибка обработки файла: ${error.message}`);
        }
        throw error;
    }
}