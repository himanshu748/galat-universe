import './globals.css'
import './galat/galat.css'
const title='Galat Universe · What if your wrong answer were right?'
const description='Say how you think things fall or move. A 3D village follows your idea, even if it is wrong. Then you find out what is really true. Free, in English and Hindi, for one person or a whole class.'
export const metadata={title,description,
  metadataBase:new URL(process.env.SITE_URL||'https://preview-wyu3--galat-universe.amplify.app'),
  openGraph:{title,description,type:'website',images:[{url:'/share.jpg',width:1200,height:630,alt:'A low-poly Indian village where an elephant has just fallen off the school roof'}]},
  twitter:{card:'summary_large_image'}}
export default function Layout({children}:{children:React.ReactNode}){
  return <html lang="en"><head>
    <link rel="preload" as="font" href="/jakarta.woff2" type="font/woff2" crossOrigin="anonymous"/>
  </head><body>{children}</body></html>
}
