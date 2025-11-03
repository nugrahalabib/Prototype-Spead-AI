import './globals.css'
import { Providers } from './providers';

export const metadata = {
    title: 'Grou AI',
    description: 'Your Contextual AI Work Assistant',
}

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            {/* --- PERBAIKAN ADA DI SINI --- */}
            <body suppressHydrationWarning={true}>
                <Providers>
                    {children}
                </Providers>
            </body>
        </html>
    )
}