export const DASH_HOST = 'dash.designsystem1.com';
export const DASH_SECTIONS = ['Feedback', 'Live', 'Architecture', 'Examples', 'Constraints'] as const;
export const DASH_PAGES = ['/', ...DASH_SECTIONS.map(name => '/' + name.toLowerCase())];
export interface ProductVersion { name: string; version: string }
