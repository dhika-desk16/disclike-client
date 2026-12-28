import type { ReactNode } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface SortableItemProps {
    id: string;
    children: (dragHandle: ReactNode) => ReactNode;
    className?: string;
    label: string;
}

export function SortableItem({
    id,
    children,
    className = '',
    label,
}: SortableItemProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        setActivatorNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id });

    const dragHandle = (
        <button
            ref={setActivatorNodeRef}
            type="button"
            {...attributes}
            {...listeners}
            aria-label={label}
            title="Geser untuk mengubah posisi"
            className="
                absolute left-0 top-1/2 z-20
                flex size-5 -translate-y-1/2
                cursor-grab touch-none items-center justify-center
                rounded text-[#666a73]
                opacity-0 transition-opacity
                group-hover:opacity-100
                group-focus-within:opacity-100
                hover:bg-[#35373c] hover:text-white
                active:cursor-grabbing
                focus-visible:opacity-100
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[#5865f2]
            "
        >
            <span aria-hidden="true">⠿</span>
        </button>
    );

    return (
        <div
            ref={setNodeRef}
            style={{
                transform: CSS.Transform.toString(transform),
                transition,
                opacity: isDragging ? 0.45 : 1,
                position: 'relative',
                zIndex: isDragging ? 10 : undefined,
            }}
            className={className}
        >
            {children(dragHandle)}
        </div>
    );
}