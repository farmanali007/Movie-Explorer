import { Link } from 'react-router-dom'

function NavBar() {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          Movie Explorer
        </Link>
        <nav className="navbar-nav">
          <Link to="/" className="navbar-link">
            Home
          </Link>
        </nav>
      </div>
    </header>
  )
}

export default NavBar
