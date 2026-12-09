const P = (d: string, fill = true) => ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill ? 'currentColor' : 'none'} stroke={fill ? 'none' : 'currentColor'} stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d={d} /></svg>
);
export const Play = P('M8 5v14l11-7z');
export const Pause = P('M6 5h4v14H6zM14 5h4v14h-4z');
export const Next = P('M6 18l8.5-6L6 6v12zM16 6h2v12h-2z');
export const Prev = P('M6 6h2v12H6zM9.5 12l8.5 6V6z');
export const Shuffle = P('M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5', false);
export const Repeat = P('M17 1l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3', false);
export const Heart = ({ on, size = 20 }: { on?: boolean; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={on ? 'currentColor' : 'none'} stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z" /></svg>
);
export const Download = P('M12 3v12M7 11l5 5 5-5M5 21h14', false);
export const Check = P('M5 12.5l4.5 4.5L19 7.5', false);
export const Pencil = P('M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4zM13.5 6.5l4 4', false);
export const Reorder = P('M5 9h14M5 15h14', false);
export const Wave = P('M2 12h3l3-7 4 14 3-10 2 3h5', false);
export const Home = P('M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10', false);
export const Music = P('M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z', false);
export const Disc = P('M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', false);
export const User = P('M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', false);
export const List = P('M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01', false);
export const Search = P('M11 3a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM21 21l-4.3-4.3', false);
export const Gear = P('M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z', false);
export const Plus = P('M12 5v14M5 12h14', false);
export const Down = P('M6 9l6 6 6-6', false);
export const Dots = P('M12 5h.01M12 12h.01M12 19h.01', false);
export const Up = P('M12 19V5M5 12l7-7 7 7', false);
export const Trash = P('M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6', false);
export const X = P('M18 6 6 18M6 6l12 12', false);
export const Grip = P('M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01', false);
export const Queue = P('M3 6h13M3 12h13M3 18h7M18 15v6M15 18h6', false);
export const Chat = P('M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z', false);
export const Volume = P('M11 5 6 9H3v6h3l5 4V5zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13', false);
export const Mute = P('M11 5 6 9H3v6h3l5 4V5zM16 9l5 6M21 9l-5 6', false);
