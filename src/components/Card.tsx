import { ReactNode } from 'react';
import { cn } from '@/lib/utils/format';

interface CardProps {
    children: ReactNode;
    className?: string;
    onClick?: () => void;
    hoverable?: boolean;
}

export function Card({ children, className, onClick, hoverable = false }: CardProps) {
    return (
        <div
            className={cn(
                'bg-white rounded-lg shadow-md p-4',
                hoverable && 'hover:shadow-lg transition-shadow duration-200',
                onClick && 'cursor-pointer active:scale-[0.98] transition-transform',
                className
            )}
            onClick={onClick}
        >
            {children}
        </div>
    );
}

interface CardHeaderProps {
    children: ReactNode;
    className?: string;
}

export function CardHeader({ children, className }: CardHeaderProps) {
    return (
        <div className={cn('mb-3', className)}>
            {children}
        </div>
    );
}

interface CardTitleProps {
    children: ReactNode;
    className?: string;
}

export function CardTitle({ children, className }: CardTitleProps) {
    return (
        <h3 className={cn('text-lg font-semibold text-gray-900', className)}>
            {children}
        </h3>
    );
}

interface CardContentProps {
    children: ReactNode;
    className?: string;
}

export function CardContent({ children, className }: CardContentProps) {
    return (
        <div className={cn('text-gray-700', className)}>
            {children}
        </div>
    );
}
