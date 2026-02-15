import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * A utility to merge tailwind classes with clsx logic
 */
/**
 * Chuyển đổi chuỗi thời gian từ Backend (UTC) sang đối tượng Date cục bộ
 */
export function parseDate(dateStr) {
    if (!dateStr) return new Date();
    
    if (typeof dateStr === 'string') {
        // Nếu chuỗi ISO từ Supabase thiếu 'Z' hoặc múi giờ, ta thêm 'Z' để ép về UTC
        if (!dateStr.includes('Z') && !/[+-]\d{2}(:?\d{2})?$/.test(dateStr)) {
            return new Date(dateStr.replace(' ', 'T') + 'Z');
        }
    }
    return new Date(dateStr);
}

export function cn(...inputs) {
    return twMerge(clsx(inputs));
}
