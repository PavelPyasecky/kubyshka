import { createStore } from './store.ts';

export type Notice = { text: string; undo?: () => void };

export const noticeStore = createStore<Notice | null>(null);

export const showNotice = (text: string): void => noticeStore.set({ text });

export const closeNotice = (): void => noticeStore.set(null);
