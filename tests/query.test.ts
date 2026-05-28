import { query, where, sort, groupBy, having } from '../src/query';

type User = {
    id: number;
    name: string;
    surname: string;
    age: number;
    city: string;
};

const users: User[] = [
    { id: 1, name: "John", surname: "Doe", age: 34, city: "NY" },
    { id: 2, name: "John", surname: "Doe", age: 33, city: "NY" },
    { id: 3, name: "John", surname: "Doe", age: 35, city: "LA" },
    { id: 4, name: "Mike", surname: "Doe", age: 35, city: "LA" },
];

describe("Query Tests", () => {
    test("Фильтрация и сортировка", () => {
        const search = query<User>(
            where("name", "John"),
            where("surname", "Doe"),
            sort("age")
        );

        const result = search(users) as User[];

        expect(result.length).toBe(3);
        expect(result[0].age).toBe(33);
        expect(result[1].age).toBe(34);
        expect(result[2].age).toBe(35);
        expect(result[0].city).toBe("NY");
        expect(result[1].city).toBe("NY");
        expect(result[2].city).toBe("LA");
    });

    test("Группировка по городу", () => {
        const groupAndFilter = query<User>(
            groupBy("city"),
            having((group: any) => group.items.length > 1)
        );

        const result = groupAndFilter(users) as Array<{ key: string; items: User[] }>;

        expect(result.length).toBe(2);

        const nyGroup = result.find(g => g.key === "NY");
        const laGroup = result.find(g => g.key === "LA");

        expect(nyGroup).toBeDefined();
        expect(nyGroup!.items.length).toBe(2);
        expect(nyGroup!.items[0].id).toBe(1);
        expect(nyGroup!.items[1].id).toBe(2);

        expect(laGroup).toBeDefined();
        expect(laGroup!.items.length).toBe(2);
        expect(laGroup!.items[0].id).toBe(3);
        expect(laGroup!.items[1].id).toBe(4);
    });

    test("Комбинированный конвейер", () => {
        const pipeline = query<User>(
            where("surname", "Doe"),
            groupBy("city"),
            having((group: any) => group.items.some((u: User) => u.age > 34))
        );

        const result = pipeline(users) as Array<{ key: string; items: User[] }>;

        expect(result.length).toBe(1);
        expect(result[0].key).toBe("LA");
        expect(result[0].items.length).toBe(2);
    });

    test("Сортировка по разным полям", () => {
        const search = query<User>(
            where("name", "John"),
            sort("id")
        );

        const result = search(users) as User[];

        expect(result.length).toBe(3);
        expect(result[0].id).toBe(1);
        expect(result[1].id).toBe(2);
        expect(result[2].id).toBe(3);
    });

    test("Пустой запрос возвращает все данные", () => {
        const emptyQuery = query<User>();
        const result = emptyQuery(users) as User[];

        expect(result).toEqual(users);
    });

    test("Группировка по возрасту", () => {
        const groupByAge = query<User>(
            groupBy("age"),
            having((group: any) => group.items.length >= 2)
        );

        const result = groupByAge(users) as Array<{ key: number; items: User[] }>;

        expect(result.length).toBe(1);
        expect(result[0].key).toBe(35);
        expect(result[0].items.length).toBe(2);
        expect(result[0].items[0].name).toBe("John");
        expect(result[0].items[1].name).toBe("Mike");
    });

    test("Комплексный конвейер с группировкой и сортировкой", () => {
        const complex = query<User>(
            groupBy("city"),
            having((group: any) => group.items.length >= 2),
            (groups: any[]) => [...groups].sort((a, b) => {
                if (a.key < b.key) return -1;
                if (a.key > b.key) return 1;
                return 0;
            })
        );

        const result = complex(users) as Array<{ key: string; items: User[] }>;

        expect(result.length).toBe(2);
        expect(result[0].key).toBe("LA");
        expect(result[1].key).toBe("NY");
    });

    test("Фильтрация по городу LA", () => {
        const filterByCity = query<User>(
            where("city", "LA")
        );

        const result = filterByCity(users) as User[];

        expect(result.length).toBe(2);
        expect(result[0].city).toBe("LA");
        expect(result[1].city).toBe("LA");
        expect(result[0].id).toBe(3);
        expect(result[1].id).toBe(4);
    });
});

test("Простая группировка без фильтрации", () => {
    const groupByCity = query<User>(
        groupBy("city")
    );

    const result = groupByCity(users) as Array<{ key: string; items: User[] }>;

    expect(result.length).toBe(2);

    const nyGroup = result.find(g => g.key === "NY");
    const laGroup = result.find(g => g.key === "LA");

    expect(nyGroup).toBeDefined();
    expect(nyGroup!.items.length).toBe(2);
    expect(laGroup).toBeDefined();
    expect(laGroup!.items.length).toBe(2);
});