import { NavLink } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { ROLE_LABELS } from '../constants/roles'
import routesConfig from '../routes/routesConfig'

function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth()

  const links = routesConfig.filter(
    (r) => r.showInSidebar && r.allowedRoles.includes(user.role)
  )

  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <span className="logo-mark">W</span>
          <span>
            workforce<b>AI</b>
          </span>
        </div>

        <div className="sidebar-section">WORKSPACE</div>

        <nav className="sidebar-nav">
          {links.map((link) => (
            <NavLink key={link.path} to={link.path} onClick={onClose}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-user">
          <span className="avatar">{initials}</span>
          <div className="sidebar-user-info">
            <span>{user.name}</span>
            <span>{ROLE_LABELS[user.role]}</span>
          </div>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
