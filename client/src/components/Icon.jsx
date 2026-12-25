// Lightweight inline icons; no external fonts or tracking requests.
const paths={
 search:<><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
 filter:<><path d="M3 6h18M6 12h12M10 18h4"/><circle cx="7" cy="6" r="1.5"/><circle cx="16" cy="12" r="1.5"/></>,
 bag:<><path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></>,
 cart:<><path d="M2 3h3l3 12h11l3-9H6"/><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/></>,
 arrow:<><path d="M4 12h15M13 6l6 6-6 6"/></>,
 pin:<><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
 phone:<path d="M5 3h4l2 5-3 2a16 16 0 0 0 6 6l2-3 5 2v4c0 1-1 2-2 2C10 21 3 14 3 5c0-1 1-2 2-2Z"/>,
 clock:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
 message:<><path d="M20 11a8 8 0 0 1-8 8H7l-4 2 1-5a8 8 0 1 1 16-5Z"/><path d="M8 11h8M8 14h5"/></>,
 bottles:<><path d="M8 3h8v3H8zM6 8l2-2h8l2 2v13H6z"/><path d="M9 12h6M9 15h6"/></>,
 skin:<><path d="M7 4h10l-1 7H8L7 4Z"/><rect x="6" y="11" width="12" height="9" rx="2"/><path d="M10 15h4"/></>,
 toy:<><rect x="5" y="5" width="14" height="14" rx="3"/><circle cx="9" cy="9" r=".8"/><circle cx="15" cy="15" r=".8"/></>,
 pen:<><path d="m4 16 12-12 4 4L8 20l-4 1 1-5Z"/><path d="m13 7 4 4"/></>,
 soap:<><rect x="4" y="10" width="16" height="10" rx="3"/><circle cx="8" cy="6" r="2"/><circle cx="15" cy="4" r="2"/></>,
 baby:<><circle cx="12" cy="12" r="8"/><path d="M9 10h.01M15 10h.01M9 14q3 3 6 0M12 4l-1-2"/></>,
 tooth:<path d="M5 4c3-3 5 0 7 0s4-3 7 0 1 8-1 13c-2 5-4 3-4 0 0-2-1-3-2-3s-2 1-2 3c0 3-2 5-4 0C4 12 2 7 5 4Z"/>,
 spark:<><path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z"/></>,
 box:<><path d="M3 7l9-4 9 4-9 4-9-4Z"/><path d="M3 7v10l9 4 9-4V7M12 11v10"/></>,
 list:<><path d="M9 6h12M9 12h12M9 18h12M3 6l1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2"/></>,
 check:<path d="m4 12 5 5L20 6"/>,
 mail:<><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/></>,
 heart:<path d="M20.8 5.6a5 5 0 0 0-7.1 0L12 7.3l-1.7-1.7a5 5 0 1 0-7.1 7.1L12 21l8.8-8.3a5 5 0 0 0 0-7.1Z"/>,
 home:<><path d="M3 10 12 3l9 7v10h-6v-7H9v7H3Z"/></>,
 grid:<><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
 menu:<path d="M4 6h16M4 12h16M4 18h16"/>
};
export default function Icon({name,size=22,className=""}){
 return <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]||paths.box}</svg>;
}
