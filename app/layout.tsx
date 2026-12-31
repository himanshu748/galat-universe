import './globals.css'
import './galat/galat.css'
const title='Galat Universe · What if your wrong answer were right?'
const description='Say what you believe about motion. A 3D village obeys it, a newspaper reports the damage and then you put your law on trial. Free, in English and Hindi, with a live classroom.'
export const metadata={title,description,
  metadataBase:new URL(process.env.SITE_URL||'https://preview-wyu3--galat-universe.amplify.app'),
  openGraph:{title,description,type:'website',images:[{url:'/share.jpg',width:1200,height:630,alt:'A low-poly Indian village where an elephant has just fallen off the school roof'}]},
  twitter:{card:'summary_large_image'}}
export default function Layout({children}:{children:React.ReactNode}){
  return <html lang="en"><head>
    <link rel="preload" as="font" href="/jakarta.woff2" type="font/woff2" crossOrigin="anonymous"/>
  </head><body>{children}</body></html>
}
