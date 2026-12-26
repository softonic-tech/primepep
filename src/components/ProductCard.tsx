import { Link } from 'react-router-dom'
import {getDefaultStorefrontDosage, type Product} from '@/products'
import {getCartUnitPrice,type StorefrontDiscountParams} from '@/utils/pricing'
import {useCurrency} from '@/context/CurrencyContext'
import ProductImage from './ProductImage'
export default function ProductCard({product,discountSettings={}}:{product:Product;discountSettings?:StorefrontDiscountParams;linkToDetail?:boolean}) {
 const dosage=getDefaultStorefrontDosage(product)
 const {format}=useCurrency()
 return <Link to={'/product/'+encodeURIComponent(product.id)} className="block p-4">
 <ProductImage src={product.image} alt={product.name} className="rounded-xl w-full"/>
 <h3 className="mt-3">{product.name}</h3>
 <p>{dosage?format(getCartUnitPrice(dosage.originalPrice,1,discountSettings)):'Sin disponibilidad'}</p>
 </Link>
}
