/** Шанырак — верх юрты, знак дома. В приложении это логотип и точка, откуда выезжают и куда возвращаются. */
export default function Shanyrak({ size = 24, className = "", dot = true }) {
    return (
        <svg viewBox="0 0 44 44" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" className={className} aria-hidden="true">
            <circle cx="22" cy="22" r="19" />
            <path d="M15 4.5Q19 22 15 39.5M29 4.5Q25 22 29 39.5M4.5 15Q22 19 39.5 15M4.5 29Q22 25 39.5 29" />
            {dot && <circle cx="22" cy="22" r="3" fill="rgb(var(--gold))" stroke="none" />}
        </svg>
    );
}
