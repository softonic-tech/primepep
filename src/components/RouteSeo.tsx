import {useLocation} from 'react-router-dom'
import {SEO} from './SEO'
import {isNoIndexPath} from '@/lib/seo-pages'
const titulos:Record<string,string>={'/':'Péptidos para investigación','/shop':'Catálogo','/contact':'Contacto','/checkout':'Finalizar pedido','/faq':'Preguntas frecuentes','/login':'Mi cuenta','/shipping':'Envíos','/track-order':'Seguimiento de pedidos'}
export default function RouteSeo(){
 const {pathname}=useLocation()
 const nombre=titulos[pathname]|| (pathname.startsWith('/product/')?pathname.split('/').pop()?.toUpperCase():'')
 return <SEO title={nombre?nombre+' | PRIMEPEP':'PRIMEPEP'} path={pathname} noIndex={!import.meta.env.VITE_API_URL||isNoIndexPath(pathname)} description="Catálogo de PRIMEPEP para investigación científica. Uso exclusivo en laboratorio." keywords="PRIMEPEP, péptidos, investigación" ogImage="/assets/portada.png"/>
}
