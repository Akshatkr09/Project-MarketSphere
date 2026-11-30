import './globals.css';import type {Metadata} from 'next';
export const metadata:Metadata={title:'MarketSphere | Marketplace',description:'A multi-vendor commerce and inventory platform'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
