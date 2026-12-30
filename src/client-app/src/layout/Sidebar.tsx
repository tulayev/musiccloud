import { observer } from 'mobx-react-lite'
import { Link, NavLink } from 'react-router-dom'
import { Icon, SemanticICONS } from 'semantic-ui-react'
import LoginForm from '../pages/auth/LoginForm'
import RegisterForm from '../pages/auth/RegisterForm'
import { useStore } from '../store/store'

const NavItem = ({to, icon, text}: {to: string, icon: SemanticICONS, text: string}) => (
  <NavLink to={to} end title={text} aria-label={text} className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}>
    <Icon name={icon} /><span>{text}</span>
  </NavLink>
)

const NavButton = ({onClick, icon, text}: {onClick: () => void, icon: SemanticICONS, text: string}) => (
  <button type="button" onClick={onClick} className="nav-item" title={text} aria-label={text}>
    <Icon name={icon} /><span>{text}</span>
  </button>
)

export default observer(function Sidebar() {
  const {modalStore, userStore} = useStore();

  return (
    <aside className="sidebar_container">
      <nav className="navbar">
        <Link to="/" className="logo">
          <img src="/assets/images/logo.png" alt="" />
          <span>MusicCloud</span>
        </Link>

        <div className="group">
          <NavItem to="/" icon="home" text="Главная" />
          <NavItem to="/search" icon="search" text="Поиск" />
        </div>

        {userStore.isLoggedIn ?
          <>
            <div className="group">
              <NavItem to="/your-music" icon="music" text="Ваша музыка" />
              <NavItem to="/upload" icon="cloud upload" text="Загрузить трек" />
            </div>
            <div className="group">
              <p className="greeting">Привет, {userStore.user?.displayName}!</p>
              <NavButton onClick={userStore.logout} icon="sign-out" text="Выйти" />
            </div>
          </> :
          <div className="group">
            <NavButton onClick={() => modalStore.openModal(<LoginForm />)} icon="sign-in" text="Войти" />
            <NavButton onClick={() => modalStore.openModal(<RegisterForm />)} icon="user plus" text="Регистрация" />
          </div>
        }
      </nav>
    </aside>
  )
})
