import { describe, test, expect, expectTypeOf } from "vitest";
import { query, where, sort, groupBy, having, type Group } from "../src/query";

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

// ============================================================
// Рантайм-тесты
// ============================================================

describe("Query — рантайм", () => {
    test("Пустой конвейер возвращает все данные", () => {
        const result = query<User>()(users);
        expect(result).toEqual(users);
    });

    test("where фильтрует по одному полю", () => {
        const result = query<User>(where("city", "LA"))(users);
        expect(result.length).toBe(2);
        expect(result.every((u) => u.city === "LA")).toBe(true);
    });

    test("where + where + sort", () => {
        const result = query<User>(
            where("name", "John"),
            where("surname", "Doe"),
            sort("age")
        )(users);

        expect(result.length).toBe(3);
        expect(result[0].age).toBe(33);
        expect(result[1].age).toBe(34);
        expect(result[2].age).toBe(35);
    });

    test("sort по id", () => {
        const result = query<User>(
            where("name", "John"),
            sort("id")
        )(users);

        expect(result.length).toBe(3);
        expect(result[0].id).toBe(1);
        expect(result[1].id).toBe(2);
        expect(result[2].id).toBe(3);
    });

    test("groupBy по городу", () => {
        const result = query<User>(groupBy("city"))(users);

        expect(result.length).toBe(2);
        const ny = result.find((g) => g.key === "NY");
        const la = result.find((g) => g.key === "LA");
        expect(ny!.items.length).toBe(2);
        expect(la!.items.length).toBe(2);
    });

    test("groupBy + having — фильтр групп", () => {
        const result = query<User>(
            groupBy("city"),
            having((g) => g.items.length > 1)
        )(users);

        expect(result.length).toBe(2);
        expect(result.find((g) => g.key === "NY")).toBeDefined();
        expect(result.find((g) => g.key === "LA")).toBeDefined();
    });

    test("where + groupBy + having — комбинация", () => {
        const result = query<User>(
            where("surname", "Doe"),
            groupBy("city"),
            having((g) => g.items.some((u) => u.age > 34))
        )(users);

        expect(result.length).toBe(1);
        expect(result[0].key).toBe("LA");
        expect(result[0].items.length).toBe(2);
    });

    test("groupBy по возрасту + having", () => {
        const result = query<User>(
            groupBy("age"),
            having((g) => g.items.length >= 2)
        )(users);

        expect(result.length).toBe(1);
        expect(result[0].key).toBe(35);
        expect(result[0].items.length).toBe(2);
    });
});

// ============================================================
// Тесты системы типов (expectTypeOf)
// ============================================================

describe("Query — система типов", () => {
    test("Пустой конвейер возвращает User[]", () => {
        const fn = query<User>();
        expectTypeOf(fn(users)).toEqualTypeOf<User[]>();
    });

    test("where возвращает User[]", () => {
        const fn = query<User>(where("city", "NY"));
        expectTypeOf(fn(users)).toEqualTypeOf<User[]>();
    });

    test("where + sort возвращает User[]", () => {
        const fn = query<User>(where("name", "John"), sort("age"));
        expectTypeOf(fn(users)).toEqualTypeOf<User[]>();
    });

    test("groupBy возвращает Group[]", () => {
        const fn = query<User>(groupBy("city"));
        expectTypeOf(fn(users)).toEqualTypeOf<Group<User, "city">[]>();
    });

    test("groupBy + having возвращает Group[]", () => {
        const fn = query<User>(
            groupBy("city"),
            having<User, "city">((g) => g.items.length > 0)
        );
        expectTypeOf(fn(users)).toEqualTypeOf<Group<User, "city">[]>();
    });

    test("where + groupBy + having возвращает Group[]", () => {
        const fn = query<User>(
            where("surname", "Doe"),
            groupBy("city"),
            having<User, "city">((g) => g.items.length > 0)
        );
        expectTypeOf(fn(users)).toEqualTypeOf<Group<User, "city">[]>();
    });

    // Проверки, что неверный порядок НЕ компилируется:
    // Раскомментируйте строки ниже — TS должен выдать ошибку.

    // ❌ sort до where — нарушен порядок
    // query<User>(sort("age"), where("name", "John"));

    // ❌ having без groupBy
    // query<User>(having<User, "city">((g) => g.items.length > 0));

    // ❌ where после groupBy
    // query<User>(groupBy("city"), where("name", "John"));

    // ❌ groupBy после having
    // query<User>(having<User, "city">((g) => g.items.length > 0), groupBy("city"));
});
