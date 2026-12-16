import { HashRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Browse from './pages/Browse';
import Detail from './pages/Detail';
import FreeLibrary, { Watch } from './pages/Free';
import { About, MyList, Person, Search, Settings } from './pages/Misc';
import { StoreProvider } from './lib/store';

export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="browse/:cat" element={<Browse />} />
            <Route path="title/:type/:id" element={<Detail />} />
            <Route path="person/:id" element={<Person />} />
            <Route path="free" element={<FreeLibrary />} />
            <Route path="watch/:id" element={<Watch />} />
            <Route path="search" element={<Search />} />
            <Route path="my-list" element={<MyList />} />
            <Route path="settings" element={<Settings />} />
            <Route path="about" element={<About />} />
            <Route path="*" element={<Home />} />
          </Route>
        </Routes>
      </HashRouter>
    </StoreProvider>
  );
}
