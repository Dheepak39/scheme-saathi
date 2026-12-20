import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Assistant } from './pages/Assistant'
import { Evals } from './pages/Evals'
import { Home } from './pages/Home'
import { QuickCheck } from './pages/QuickCheck'
import { Roadmap } from './pages/Roadmap'
import { Schemes } from './pages/Schemes'
import { Trust } from './pages/Trust'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="assistant" element={<Assistant />} />
          <Route path="quick-check" element={<QuickCheck />} />
          <Route path="schemes" element={<Schemes />} />
          <Route path="evals" element={<Evals />} />
          <Route path="roadmap" element={<Roadmap />} />
          <Route path="trust" element={<Trust />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
