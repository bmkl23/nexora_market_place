import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { ShopProvider } from './state/ShopState'
import RequireRole from './auth/RequireRole'
import MarketLayout from './layouts/MarketLayout'
import MarketHome from './pages/MarketHome'
import ShopsPage from './pages/ShopsPage'
import { LoginPage, RegisterPage } from './pages/AuthPages'
import { CartPage } from './pages/Misc'
import { PrivacyPage, TermsPage } from './pages/Legal'
import { PlayHub, GamesHub, GamePage } from './pages/Play'
import OffersPage from './offers/OffersPage'
import { OwnerDashboard } from './pages/Dashboards'
import StorefrontPage from './pages/StorefrontPage'
import ThemePicker from './pages/ThemePicker'
import RealmsBoard from './games/RealmsBoard'
import FullGame from './pages/FullGame'
import ManageProducts from './pages/ManageProducts'
import CreateShop from './pages/CreateShop'
import { TechGuard, TechRegister, OnlyRole } from './tech/TechPage'
import TechLogin from './tech/TechLogin'
import MarketAdmin from './admin/MarketAdmin'
import TechLayout from './tech/TechLayout'
import TechHome from './tech/TechHome'
import { TechProducts, TechProduct, TechBids } from './tech/TechPages'
import { TechOwnerHome, TechAddProduct } from './tech/TechOwner'
import TechAdmin from './tech/TechAdmin'

export default function App() {
  return (
    <AuthProvider>
      <ShopProvider>
        <Routes>
          <Route element={<MarketLayout />}>
            <Route path="/" element={<MarketHome />} />
            <Route path="/shops" element={<ShopsPage />} />
            <Route path="/c/:category" element={<ShopsPage />} />
            <Route path="/play" element={<PlayHub />} />
            <Route path="/play/games" element={<GamesHub />} />
            <Route path="/play/offers" element={<OffersPage />} />
            <Route path="/play/:id" element={<GamePage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/owner" element={<RequireRole roles={['owner']}><OwnerDashboard /></RequireRole>} />
            <Route path="/owner/shop/new" element={<RequireRole roles={['owner']}><CreateShop /></RequireRole>} />
            <Route path="/owner/shop/:shopId/products" element={<RequireRole roles={['owner']}><ManageProducts /></RequireRole>} />
            <Route path="/admin" element={<RequireRole roles={['admin']}><MarketAdmin /></RequireRole>} />
          </Route>
          {/* Tech Marketplace has its own header/footer. Pages inside TechGuard need Tech access. */}
          <Route element={<TechLayout />}>
            <Route path="/tech/login" element={<TechLogin />} />
            <Route path="/tech/register" element={<TechRegister />} />
            <Route path="/tech/admin" element={<RequireRole roles={['admin']}><TechAdmin /></RequireRole>} />
            <Route element={<TechGuard />}>
              <Route path="/tech" element={<TechHome />} />
              <Route path="/tech/products" element={<OnlyRole role="user"><TechProducts /></OnlyRole>} />
              <Route path="/tech/products/:id" element={<OnlyRole role="user"><TechProduct /></OnlyRole>} />
              <Route path="/tech/bids" element={<OnlyRole role="user"><TechBids /></OnlyRole>} />
              <Route path="/tech/owner" element={<OnlyRole role="owner"><TechOwnerHome /></OnlyRole>} />
              <Route path="/tech/owner/new" element={<OnlyRole role="owner"><TechAddProduct /></OnlyRole>} />
            </Route>
          </Route>
          {/* Shop pages use their own LLM theme, not the marketplace look */}
          <Route path="/shop/:category/:shopId" element={<StorefrontPage />} />
          <Route path="/preview" element={<StorefrontPage preview />} />
          <Route path="/owner/themes" element={<RequireRole roles={['owner', 'admin']}><ThemePicker /></RequireRole>} />
          <Route path="/play/mighty-ring/battle" element={<RealmsBoard />} />
          <Route path="/play/:id/full" element={<FullGame />} />
          <Route path="/shop" element={<Navigate to="/" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ShopProvider>
    </AuthProvider>
  )
}
