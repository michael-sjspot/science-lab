import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="page not-found">
      <h1>404</h1>
      <p>这个页面走丢了，是不是地址写错了？</p>
      <Link to="/" className="btn primary">
        返回首页
      </Link>
    </div>
  )
}
