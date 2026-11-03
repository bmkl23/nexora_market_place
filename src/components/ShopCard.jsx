import { Link } from 'react-router-dom'
import Tilt from './Tilt'
import Img from './Img'
import Icon from './Icon'
import { shopId } from '../hooks/useShops'
import { shopImage } from '../market/showcase'

const hash = (s = '') => [...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0)

export default function ShopCard({ shop }) {
  const id = shopId(shop)
  return (
    <Tilt as={Link} to={`/shop/${encodeURIComponent(shop.category)}/${id}`} max={5} className="shop-card">
      <div className="shop-art"><Img src={shopImage(shop, hash(id))} alt={shop.name} seed={hash(id)} /><span className="shop-cat">{shop.category}</span></div>
      <div className="shop-body">
        <h3>{shop.name}</h3>
        <p>{shop.description || 'Visit the shop to see what is new.'}</p>
        <span className="shop-go">Visit shop <Icon name="arrow" size={16} /></span>
      </div>
    </Tilt>
  )
}
