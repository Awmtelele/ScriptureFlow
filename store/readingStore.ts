import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { differenceInCalendarDays, isSameDay, parseISO, startOfDay, differenceInDays, addDays } from 'date-fns';
import { getAllChapters } from '@/utils/readingAlgorithms';

export type PlanType = '1-Year' | '90-Day' | 'Custom';

export interface ReadingPlan {
    type: PlanType;
    startDate: string; // ISO string
    targetDate: string; // ISO string
    totalChapters: number;
    dailyTarget: number; // Average target, but we might calculate dynamic daily
    isActive: boolean;
}

interface ReadingState {
    plan: ReadingPlan | null;
    completedChapters: string[]; // List of IDs e.g., "GEN-1"
    chapterNotes: Record<string, string>; // chapterId -> note text
    streak: number;
    lastReadDate: string | null;

    // Actions
    createPlan: (type: PlanType, targetDate: Date) => void;
    markChapterRead: (chapterId: string) => void;
    setChapterNote: (chapterId: string, note: string) => void;
    getDailyTarget: () => number;
    getChaptersForDate: (date: Date) => any[];
    resetProgress: () => void;
    checkAndResetStreak: () => void;
}

export const useReadingStore = create<ReadingState>()(
    persist(
        (set, get) => ({
            plan: null,
            completedChapters: [],
            chapterNotes: {},
            streak: 0,
            lastReadDate: null,

            createPlan: (type, targetDate) => {
                const totalChapters = 1189;
                const startDate = startOfDay(new Date()); // Ensure start date is 00:00 local
                const days = differenceInDays(targetDate, startDate) + 1;
                const dailyTarget = Math.ceil(totalChapters / (days > 0 ? days : 1));

                set({
                    plan: {
                        type,
                        startDate: startDate.toISOString(),
                        targetDate: targetDate.toISOString(),
                        totalChapters,
                        dailyTarget, // This is the "Base" target. 
                        isActive: true,
                    },
                    completedChapters: [],
                    streak: 0,
                    lastReadDate: null,
                });
            },

            markChapterRead: (chapterId) => {
                const { completedChapters, streak, lastReadDate } = get();

                // Toggle: if already read, un-mark it (don't touch streak)
                if (completedChapters.includes(chapterId)) {
                    set({ completedChapters: completedChapters.filter(id => id !== chapterId) });
                    return;
                }

                const todayDate = startOfDay(new Date());
                const todayISO = todayDate.toISOString();
                const newCompleted = [...completedChapters, chapterId];

                let newStreak = streak;

                if (!lastReadDate) {
                    // First chapter ever
                    newStreak = 1;
                } else {
                    const lastDate = startOfDay(parseISO(lastReadDate));
                    const daysDiff = differenceInCalendarDays(todayDate, lastDate);

                    if (daysDiff === 0) {
                        // Already read today — streak stays the same
                        newStreak = streak;
                    } else if (daysDiff === 1) {
                        // Read yesterday, now reading today — extend streak
                        newStreak = streak + 1;
                    } else {
                        // Missed one or more days — reset
                        newStreak = 1;
                    }
                }

                set({
                    completedChapters: newCompleted,
                    lastReadDate: todayISO,
                    streak: newStreak,
                });
            },

            setChapterNote: (chapterId, note) => {
                const { chapterNotes } = get();
                const updated = { ...chapterNotes };
                if (note.trim() === '') {
                    delete updated[chapterId];
                } else {
                    updated[chapterId] = note.trim();
                }
                set({ chapterNotes: updated });
            },

            getDailyTarget: () => {
                const { plan } = get();
                if (!plan) return 0;
                return plan.dailyTarget;
            },

            // New Function: Get chapters specifically for a calendar date
            getChaptersForDate: (date: Date) => {
                const { plan } = get();
                if (!plan) return [];

                const allChapters = getAllChapters();
                const startDate = parseISO(plan.startDate);

                // Day Index (0-based)
                const daysDiff = differenceInDays(startOfDay(date), startOfDay(startDate));

                if (daysDiff < 0) return []; // Before start

                // Simple logic: Day 0 = 0..N, Day 1 = N..2N
                const startIndex = daysDiff * plan.dailyTarget;
                const endIndex = startIndex + plan.dailyTarget;

                return allChapters.slice(startIndex, endIndex);
            },

            checkAndResetStreak: () => {
                const { lastReadDate, streak } = get();
                if (!lastReadDate || streak === 0) return;

                const lastDate = startOfDay(parseISO(lastReadDate));
                const todayDate = startOfDay(new Date());
                const daysDiff = differenceInCalendarDays(todayDate, lastDate);

                // Missed yesterday or more — reset streak
                if (daysDiff > 1) {
                    set({ streak: 0 });
                }
            },

            resetProgress: () => set({ plan: null, completedChapters: [], streak: 0, lastReadDate: null }),
        }),
        {
            name: 'reading-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
