// ============================================================
// Фазы конвейера — тегированные типы для контроля порядка
// ============================================================

/** Тег текущей фазы конвейера */
type Phase = "where" | "groupBy" | "having" | "sort" | "done";

/**
 * Допустимые следующие фазы для каждой текущей.
 * where  → where | groupBy | having | sort | done
 * groupBy→ having | sort | done
 * having → having | sort | done
 * sort   → sort | done
 * done   → done
 */
type NextPhase<P extends Phase> =
    P extends "where"   ? "where" | "groupBy" | "having" | "sort" | "done"
  : P extends "groupBy" ? "having" | "sort" | "done"
  : P extends "having"  ? "having" | "sort" | "done"
  : P extends "sort"    ? "sort" | "done"
  : "done";

// ============================================================
// Типы шагов конвейера
// ============================================================

/** Шаг, работающий с плоским массивом T[] */
export type FlatStep<T, P extends Phase> = {
    __phase: P;
    __inputKind: "flat";
    fn: (data: T[]) => T[];
};

/** Шаг groupBy — переводит T[] → Group<T, K>[] */
export type GroupByStep<T, K extends keyof T> = {
    __phase: "groupBy";
    __inputKind: "flat";
    fn: (data: T[]) => Group<T, K>[];
};

/** Шаг, работающий с массивом групп Group<T, K>[] */
export type GroupStep<T, K extends keyof T, P extends Phase> = {
    __phase: P;
    __inputKind: "grouped";
    fn: (data: Group<T, K>[]) => Group<T, K>[];
};

export type AnyStep<T> =
    | FlatStep<T, "where">
    | GroupByStep<T, keyof T>
    | GroupStep<T, keyof T, "having">
    | GroupStep<T, keyof T, "sort">; // sort после having работает с группами

// ============================================================
// Публичные типы данных
// ============================================================

export type Group<T, K extends keyof T> = {
    key: T[K];
    items: T[];
};

// ============================================================
// Рекурсивный тип для проверки порядка шагов
// ============================================================

/**
 * Проверяет, что список шагов идёт в допустимом порядке.
 * Возвращает тип результата конвейера (T[] или Group<T,K>[]).
 *
 * Steps  — кортеж шагов
 * CurP   — текущая разрешённая фаза
 * IsGrouped — стал ли поток сгруппированным после groupBy
 */
type ValidatePipeline<
    T,
    Steps extends readonly any[],
    CurP extends Phase = "where",
    IsGrouped extends boolean = false
> =
    Steps extends readonly []
        ? IsGrouped extends true ? Group<T, keyof T>[] : T[]
    : Steps extends readonly [infer Head, ...infer Tail]
        ? Head extends FlatStep<T, infer P extends Phase>
            ? P extends NextPhase<CurP>
                ? ValidatePipeline<T, Tail, P, IsGrouped>
                : never // нарушен порядок
            : Head extends GroupByStep<T, infer K extends keyof T>
                ? "groupBy" extends NextPhase<CurP>
                    ? IsGrouped extends false
                        ? ValidatePipeline<T, Tail, "groupBy", true>
                        : never // groupBy уже был
                    : never
                : Head extends GroupStep<T, keyof T, infer P extends Phase>
                    ? IsGrouped extends true
                        ? P extends NextPhase<CurP>
                            ? ValidatePipeline<T, Tail, P, true>
                            : never
                        : never // having/sort до groupBy
                    : never
        : never;

// ============================================================
// Функция query со строгой проверкой порядка
// ============================================================

export function query<T>(): (data: T[]) => T[];
export function query<T, Steps extends readonly AnyStep<T>[]>(
    ...steps: Steps & ValidatePipeline<T, Steps> extends never ? ["Ошибка: неверный порядок операторов"] : Steps
): (data: T[]) => ValidatePipeline<T, Steps>;
export function query<T>(...steps: AnyStep<T>[]): (data: T[]) => any {
    return (data: T[]): any => {
        let current: any = data;
        for (const step of steps) {
            current = step.fn(current);
        }
        return current;
    };
}

// ============================================================
// Фабричные функции операторов
// ============================================================

export function where<T, K extends keyof T>(key: K, value: T[K]): FlatStep<T, "where"> {
    return {
        __phase: "where",
        __inputKind: "flat",
        fn: (data: T[]) => data.filter((item) => item[key] === value),
    };
}

export function sort<T, K extends keyof T>(key: K): FlatStep<T, "sort"> {
    return {
        __phase: "sort",
        __inputKind: "flat",
        fn: (data: T[]) =>
            [...data].sort((a, b) => {
                const av = a[key];
                const bv = b[key];
                if (av < bv) return -1;
                if (av > bv) return 1;
                return 0;
            }),
    };
}

export function groupBy<T, K extends keyof T>(key: K): GroupByStep<T, K> {
    return {
        __phase: "groupBy",
        __inputKind: "flat",
        fn: (data: T[]): Group<T, K>[] => {
            const map = new Map<T[K], Group<T, K>>();
            for (const item of data) {
                const k = item[key];
                if (!map.has(k)) map.set(k, { key: k, items: [] });
                map.get(k)!.items.push(item);
            }
            return Array.from(map.values());
        },
    };
}

export function having<T, K extends keyof T>(
    predicate: (group: Group<T, K>) => boolean
): GroupStep<T, K, "having"> {
    return {
        __phase: "having",
        __inputKind: "grouped",
        fn: (groups: Group<T, K>[]) => groups.filter(predicate),
    };
}
