import { CircleAlert, Info, TriangleAlert } from "lucide-react";

const TONES = {
    bad: { cls: "bg-bad-soft text-bad-ink", icon: CircleAlert },
    warn: { cls: "bg-warn-soft text-warn-ink", icon: TriangleAlert },
    info: { cls: "bg-surface-2 text-ink-2", icon: Info },
};

/** Подсказка к маршруту: значок, текст и, если есть что нажать, кнопка. */
export default function Flag({ tone, text, children }) {
    const { cls, icon: Icon } = TONES[tone];
    return (
        <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 rounded-inner px-3 py-2 text-sm font-medium leading-snug ${cls}`}>
            <span className="flex min-w-0 flex-1 basis-[200px] items-start gap-2">
                <Icon size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                {text}
            </span>
            {children}
        </div>
    );
}
