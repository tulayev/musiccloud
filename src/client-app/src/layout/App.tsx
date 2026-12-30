import './index.css';
import Sidebar from './Sidebar';
import Player from './Player';
import Index from '../pages/Index';
import Search from '../pages/Search';
import TrackDetails from '../pages/tracks/TrackDetails';
import TrackForm from '../pages/tracks/TrackForm';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { observer } from 'mobx-react-lite';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.min.css';
import NotFound from '../pages/errors/NotFound';
import ServerError from '../pages/errors/ServerError';
import LoginPage from '../pages/auth/LoginPage';
import { useStore } from '../store/store';
import { useEffect } from 'react';
import Spinner from './Spinner';
import ModalContainer from '../components/modals/ModalContainer';
import RequireAuth from '../components/RequireAuth';
import YourMusic from '../pages/YourMusic';
import PlayListDetails from '../pages/playlists/PlayListDetails';

const App = () => {
	const location = useLocation();
	const {commonStore, userStore} = useStore();

	useEffect(() => {
		if (commonStore.token) {
			userStore.getUser().finally(() => commonStore.setAppLoaded());
		} else {
			commonStore.setAppLoaded();
		}
	}, [commonStore, userStore]);

	if (!commonStore.appLoaded) {
		return <Spinner />
  }

	return (
		<>
			<ToastContainer position="bottom-right" theme="dark" autoClose={3000} />
			<ModalContainer />
			<Sidebar />
			<main className="main_content">
				<Routes>
					<Route path="/" element={<Index />} />
					<Route path="/search" element={<Search />} />
					<Route path="/tracks/:id" element={<TrackDetails />} />
					<Route path="/tracks/edit/:id" element={<RequireAuth><TrackForm key={location.key} /></RequireAuth>} />
					<Route path="/upload" element={<RequireAuth><TrackForm key={location.key} /></RequireAuth>} />
					<Route path="/your-music" element={<RequireAuth><YourMusic /></RequireAuth>} />
					<Route path="/playlists/:id" element={<RequireAuth><PlayListDetails /></RequireAuth>} />
					<Route path="/login" element={<LoginPage />} />
					<Route path="/not-found" element={<NotFound />} />
					<Route path="/server-error" element={<ServerError />} />
					<Route
						path="*"
						element={<Navigate to="/not-found" replace />}
					/>
				</Routes>
			</main>
			<Player />
		</>
	)
}

export default observer(App)
