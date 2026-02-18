//  1. User 
interface User {
    id: number;
    name: string;
    email?: string;
    isActive: boolean;
}

function createUser(id: number, name: string, email?: string, isActive: boolean = true): User {
    return { id, name, email, isActive };
}

//  2. Book 
interface Book {
    title: string;
    author: string;
    year?: number;
    genre: 'fiction' | 'non-fiction';
}

function createBook(book: Book): Book {
    return book;
}

//  3. calculateArea 
function calculateArea(shape: 'circle', radius: number): number;
function calculateArea(shape: 'square', side: number): number;
function calculateArea(shape: 'circle' | 'square', value: number): number {
    if (shape === 'circle') {
        return Math.PI * value * value;
    } else {
        return value * value;
    }
}

//  4. Status 
type Status = 'active' | 'inactive' | 'new';

function getStatusColor(status: Status): string {
    switch (status) {
        case 'active': return 'green';
        case 'inactive': return 'gray';
        case 'new': return 'blue';
        default: return 'black';
    }
}

// 5. StringFormatter 
type StringFormatter = (str: string, uppercase?: boolean) => string;

const capitalizeFirst: StringFormatter = (str, uppercase = false) => {
    let result = str.charAt(0).toUpperCase() + str.slice(1);
    return uppercase ? result.toUpperCase() : result;
};

const trimAndUpper: StringFormatter = (str, uppercase = false) => {
    let result = str.trim();
    return uppercase ? result.toUpperCase() : result;
};

//  6. getFirstElement 
function getFirstElement<T>(arr: T[]): T | undefined {
    return arr.length > 0 ? arr[0] : undefined;
}

//  7. findById 
interface HasId {
    id: number;
}

function findById<T extends HasId>(items: T[], id: number): T | undefined {
    return items.find(item => item.id === id);
}
// ТЕСТИРОВАНИЕ 
console.log('=== 1. User ===');
console.log(createUser(1, 'Ivan'));
console.log(createUser(2, 'Anna', 'anna@mail.ru', false));

console.log('\n=== 2. Book ===');
console.log(createBook({ title: 'TypeScript Guide', author: 'John Doe', genre: 'non-fiction' }));
console.log(createBook({ title: 'Novel', author: 'Jane Doe', year: 2022, genre: 'fiction' }));

console.log('\n=== 3. calculateArea ===');
console.log('Площадь круга (r=5):', calculateArea('circle', 5));
console.log('Площадь квадрата (s=4):', calculateArea('square', 4));

console.log('\n=== 4. Status ===');
console.log('Цвет для active:', getStatusColor('active'));
console.log('Цвет для new:', getStatusColor('new'));

console.log('\n=== 5. StringFormatter ===');
console.log('capitalizeFirst(" hello ", true):', capitalizeFirst(' hello ', true));
console.log('trimAndUpper("  world ", false):', trimAndUpper('  world ', false));

console.log('\n=== 6. getFirstElement ===');
console.log('Массив чисел:', getFirstElement([1, 2, 3]));
console.log('Массив строк:', getFirstElement(['a', 'b', 'c']));
console.log('Пустой массив:', getFirstElement([]));

console.log('\n=== 7. findById ===');
// Создаём интерфейс, расширяющий HasId
interface UserWithId extends HasId {
    name: string;
    email?: string;
}

const users: UserWithId[] = [
    { id: 1, name: 'Ivan' },
    { id: 2, name: 'Anna' },
    { id: 3, name: 'Petr' }
];

console.log('Найти id=2:', findById(users, 2));  // { id: 2, name: 'Anna' }
console.log('Найти id=5:', findById(users, 5));  // undefined