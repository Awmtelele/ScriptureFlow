import { BIBLE_BOOKS, Book } from '@/constants/BibleBooks';
import { differenceInDays, parseISO } from 'date-fns';

export interface ChapterRef {
    id: string; // 'GEN-1'
    bookId: string;
    chapter: number;
}

// Helper to get all chapters in standard order
export const getAllChapters = (): ChapterRef[] => {
    const chapters: ChapterRef[] = [];
    BIBLE_BOOKS.forEach((book) => {
        for (let c = 1; c <= book.chapters; c++) {
            chapters.push({
                id: `${book.id}-${c}`,
                bookId: book.id,
                chapter: c,
            });
        }
    });
    return chapters;
};

// Generator: Balanced (Mix OT and NT)
// Strategy: Interleave roughly 3 OT chapters for every 1 NT chapter to finish together.
export const generateBalancedPlan = (): ChapterRef[] => {
    const otBooks = BIBLE_BOOKS.filter((b) => b.testament === 'OT');
    const ntBooks = BIBLE_BOOKS.filter((b) => b.testament === 'NT');

    const otChapters: ChapterRef[] = [];
    otBooks.forEach((book) => {
        for (let c = 1; c <= book.chapters; c++) {
            otChapters.push({ id: `${book.id}-${c}`, bookId: book.id, chapter: c });
        }
    });

    const ntChapters: ChapterRef[] = [];
    ntBooks.forEach((book) => {
        for (let c = 1; c <= book.chapters; c++) {
            ntChapters.push({ id: `${book.id}-${c}`, bookId: book.id, chapter: c });
        }
    });

    const balanced: ChapterRef[] = [];
    let otIndex = 0;
    let ntIndex = 0;

    // Ratio approx 3.5 : 1
    while (otIndex < otChapters.length || ntIndex < ntChapters.length) {
        // Add 3 OT
        for (let i = 0; i < 3 && otIndex < otChapters.length; i++) {
            balanced.push(otChapters[otIndex++]);
        }
        // Add 1 NT
        if (ntIndex < ntChapters.length) {
            balanced.push(ntChapters[ntIndex++]);
        }
        // If NT done, finish OT
        if (ntIndex >= ntChapters.length) {
            while (otIndex < otChapters.length) balanced.push(otChapters[otIndex++]);
        }
        // If OT done, finish NT
        if (otIndex >= otChapters.length) {
            while (ntIndex < ntChapters.length) balanced.push(ntChapters[ntIndex++]);
        }
    }

    return balanced;
};

// Calculate Daily Target
export const calculateDailyTarget = (
    targetDate: Date,
    remainingChapters: number
): number => {
    const today = new Date();
    // Reset hours to compare dates only
    today.setHours(0, 0, 0, 0);
    const target = new Date(targetDate);
    target.setHours(0, 0, 0, 0);

    const daysRemaining = differenceInDays(target, today) + 1; // Include today

    if (daysRemaining <= 0) return remainingChapters; // Late!
    return Math.ceil(remainingChapters / daysRemaining);
};
