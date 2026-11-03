import Img from './Img'

// Layered 3D scene. Layers shift at different depths via --mx/--my set by useParallax on a parent.
export default function Stage({ image, imageMid, chip, chipSub }) {
  return (
    <div className="stage" aria-hidden="true">
      <div className="st st-back"><Img src={image} seed={1} /></div>
      <div className="st st-mid"><Img src={imageMid} seed={3} /></div>
      <div className="st st-chip"><b>{chip}</b><span>{chipSub}</span></div>
    </div>
  )
}
