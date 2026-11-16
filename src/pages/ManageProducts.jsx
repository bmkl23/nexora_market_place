import { Link, useParams } from 'react-router-dom'
import ManagePanel from '../owner/ManagePanel'

// Direct link /owner/shop/:shopId/products still works; the same panel also opens inside the dashboard.
export default function ManageProducts() {
  const { shopId } = useParams()
  return (
    <div className="container section page-top">
      <Link to="/owner" className="sec-sub">← Back to your shops</Link>
      <ManagePanel shopId={shopId} />
    </div>
  )
}
