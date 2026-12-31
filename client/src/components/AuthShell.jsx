import { Link } from 'react-router-dom'
import Icon, { LogoMark } from './ui/Icon.jsx'

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="auth-page">
      <div className="auth-shell">
        <aside className="auth-visual" aria-hidden="true">
          <Link to="/" className="auth-visual-brand" tabIndex={-1}>
            <LogoMark size={40} />
            <span>知理实验室</span>
          </Link>
          <div className="auth-visual-copy">
            <span className="auth-visual-tag">看得见的现象，记得住的知识</span>
            <h2>
              把物理、化学、生物……
              <br />
              亲手试出来。
            </h2>
            <ul>
              <li>
                <Icon name="flask" size={18} /> 互动实验与课程视频
              </li>
              <li>
                <Icon name="clipboard" size={18} /> 随堂练习与试卷中心
              </li>
              <li>
                <Icon name="trophy" size={18} /> 学习进度、勋章与奖励
              </li>
            </ul>
          </div>
          <div className="auth-visual-art">
            <span className="auth-orbit auth-orbit-a" />
            <span className="auth-orbit auth-orbit-b" />
            <span className="auth-art-dot auth-art-dot-a" />
            <span className="auth-art-dot auth-art-dot-b" />
            <span className="auth-art-dot auth-art-dot-c" />
          </div>
        </aside>

        <div className="auth-card">
          <Link to="/" className="auth-brand">
            <LogoMark size={32} />
            <span>知理实验室</span>
          </Link>
          <h1>{title}</h1>
          <p className="auth-sub">{subtitle}</p>
          {children}
          <div className="auth-footer">{footer}</div>
        </div>
      </div>
    </div>
  )
}
