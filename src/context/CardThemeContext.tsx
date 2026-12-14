import { createContext, useContext } from 'react';
import { CardTheme } from '../engine/types';

export const CardThemeContext = createContext<CardTheme>('night');

export function useCardTheme(): CardTheme {
  return useContext(CardThemeContext);
}
