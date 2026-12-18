import { createContext, useContext } from 'react';

export type NavDrawerValue = {
  open: boolean;
  close: () => void;
  toggle: () => void;
};

export const NavDrawerContext = createContext<NavDrawerValue>({
  open: false,
  close: () => {},
  toggle: () => {},
});

export const useNavDrawer = () => useContext(NavDrawerContext);