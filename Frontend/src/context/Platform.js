export const isWeb = () => {
  if (typeof navigator === 'undefined') return false;
  // React web uses window.
  return typeof window !== 'undefined' && typeof navigator !== 'undefined';
};

export const isDesktop = () => {
  if (typeof window === 'undefined') return false;
  return window.innerWidth >= 768;
};

