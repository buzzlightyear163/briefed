import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import { SiteLayout } from './layouts/SiteLayout'
import Home from './pages/Home'
import Tools from './pages/Tools'
import Guides from './pages/Guides'
import Developers from './pages/Developers'
import NotFound from './pages/NotFound'
import Brand from './pages/Brand'
import BrandVideo from './pages/BrandVideo'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || undefined}>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route index element={<Home />} />
            <Route path="tools" element={<Tools />} />
            <Route path="guides" element={<Guides />} />
            <Route path="developers" element={<Developers />} />
          </Route>
          <Route path="brand/:kind" element={<Brand />} />
          <Route path="brand-video" element={<BrandVideo />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  )
}
