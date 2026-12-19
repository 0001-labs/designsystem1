export const WINDOW_RATIO = 4 / 3;
export const WIDEST_WINDOW_RATIO = 16 / 10;
export const WIDEST_IMAGE_RATIO = 16 / 9;
export const PHONE_WINDOW_RATIO = 4 / 5;
export const PHONE_WIDTH = 600;
export const NARROWEST_PHONE = 320;
export const TALLEST_WINDOW_RATIO = 1;

export const windowRatioFloor = (pageWidth: number) => pageWidth <= PHONE_WIDTH ? PHONE_WINDOW_RATIO : TALLEST_WINDOW_RATIO;

export const READABLE_SCALE = 0.6;
export const unreadable = (pageWidth: number, room: number, appWidth: number) =>
  pageWidth <= PHONE_WIDTH && room > 0 && appWidth > 0 && room / appWidth < READABLE_SCALE;
