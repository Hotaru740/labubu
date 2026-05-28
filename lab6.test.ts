// Типы
type DeepReadonly<T> = {
    readonly [P in keyof T]: T[P] extends object ? DeepReadonly<T[P]> : T[P];
};

type PickedByType<T, U> = {
    [P in keyof T as T[P] extends U ? P : never]: T[P];
};

type EventHandlers<T> = {
    [K in keyof T as `on${Capitalize<string & K>}`]: (event: T[K]) => void;
};

// Тесты
describe('DeepReadonly', () => {
    it('должен делать все свойства readonly', () => {
        type Test = {
            a: number;
            b: {
                c: string;
            };
        };

        type ReadonlyTest = DeepReadonly<Test>;

        // Проверка через переменную
        const obj: ReadonlyTest = {
            a: 1,
            b: { c: 'hello' }
        };

        expect(obj.a).toBe(1);
        expect(obj.b.c).toBe('hello');
    });
});

describe('PickedByType', () => {
    it('должен выбирать свойства нужного типа', () => {
        type Data = {
            id: number;
            name: string;
            age: number;
        };

        type OnlyNumbers = PickedByType<Data, number>;

        const obj: OnlyNumbers = {
            id: 1,
            age: 25
        };

        expect(obj.id).toBe(1);
        expect(obj.age).toBe(25);
    });
});

describe('EventHandlers', () => {
    it('должен генерировать обработчики событий', () => {
        type Events = {
            click: { x: number; y: number };
            change: { value: string };
        };

        type Handlers = EventHandlers<Events>;

        const handlers: Handlers = {
            onClick: (e) => {
                return e.x + e.y;
            },
            onChange: (e) => {
                return e.value;
            }
        };

        expect(typeof handlers.onClick).toBe('function');
        expect(typeof handlers.onChange).toBe('function');
    });
});