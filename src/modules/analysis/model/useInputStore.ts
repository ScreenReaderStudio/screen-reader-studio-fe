import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type InputMode = 'url' | 'code';

export interface InputState {
  code: string;
  url: string;
  mode: InputMode;
  setCode: (code: string) => void;
  setUrl: (url: string) => void;
  setMode: (mode: InputMode) => void;
}

export const useInputStore = create<InputState>()(
  persist(
    (set) => ({
      code: '',
      url: '',
      mode: 'url',

      setCode: (code) => set({ code }),

      setUrl: (url) => set({ url }),

      setMode: (mode) => set({ mode }),
    }),
    {
      name: 'input-storage',
    }
  )
);
