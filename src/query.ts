export type Transform<T> = (data: T[]) => T[];

export type Where<T> = <K extends keyof T>(key: K, value: T[K]) => Transform<T>;

export type Sort<T> = <K extends keyof T>(key: K) => Transform<T>;

export type Group<T, K extends keyof T> = {
    key: T[K];
    items: T[];
};

export type GroupBy<T> = <K extends keyof T>(key: K) => (data: T[]) => Group<T, K>[];

export type Having<T> = <K extends keyof T>(predicate: (group: Group<T, K>) => boolean) => (groups: Group<T, K>[]) => Group<T, K>[];

// Функция query
export function query<T>(...steps: Array<(data: any) => any>): (data: T[]) => any {
    return (data: T[]): any => {
        let currentData: any = data;

        for (const step of steps) {
            currentData = step(currentData);
        }

        return currentData;
    };
}

// Вспомогательные функции
export const where: Where<any> = (key, value) => (data) =>
    data.filter((item) => item[key] === value);

export const sort: Sort<any> = (key) => (data) =>
    [...data].sort((a, b) => {
        const av = a[key];
        const bv = b[key];
        if (av < bv) return -1;
        if (av > bv) return 1;
        return 0;
    });

export const groupBy: GroupBy<any> = (key) => (data) => {
    const groupsMap = new Map<any, Group<any, any>>();

    data.forEach(item => {
        const keyValue = item[key];
        if (!groupsMap.has(keyValue)) {
            groupsMap.set(keyValue, { key: keyValue, items: [] });
        }
        groupsMap.get(keyValue)!.items.push(item);
    });

    // Возвращаем массив групп
    return Array.from(groupsMap.values());
};

export const having: Having<any> = (predicate) => (groups) => {
    return groups.filter(predicate);
};