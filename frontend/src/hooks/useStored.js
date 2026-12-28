import { useEffect, useState } from "react";

/**
 * Состояние, которое переживает перезагрузку. read получает строку из хранилища (или null)
 * и возвращает значение, write — строку для сохранения.
 */
export function useStored(key, read, write = JSON.stringify) {
    const [value, setValue] = useState(() => {
        try {
            return read(localStorage.getItem(key));
        } catch {
            return read(null);
        }
    });
    useEffect(() => {
        try {
            localStorage.setItem(key, write(value));
        } catch {
            /* приватный режим или нет места — живём до закрытия вкладки */
        }
    }, [key, value, write]);
    return [value, setValue];
}
