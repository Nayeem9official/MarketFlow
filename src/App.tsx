import React, { useState } from 'react';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/marketplace/CartDrawer';
import { CheckoutModal } from './components/marketplace/CheckoutModal';
import { Header } from './components/marketplace/Header';
import { MarketplaceView } from './components/marketplace/MarketplaceView';
import { MobileBottomNav } from './components/marketplace/MobileBottomNav';
import { ProductDetailModal } from './components/marketplace/ProductDetailModal';
import { UtilityBar } from './components/marketplace/UtilityBar';
import { SellerDashboard } from './components/seller/SellerDashboard';
import { ToastContainer } from './components/ui/Primitives';
import { StoreProvider, useStore } from './context/StoreContext';
import { MarketplaceTab, Product } from './types';

const MarketFlowShell: React.FC = () => {
  const { role, toasts, dismissToast } = useStore();
  const [marketplaceTab, setMarketplaceTab] = useState<MarketplaceTab>('home');
  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const handleSelectTab = (tab: MarketplaceTab) => {
    setSelectedStoreId(null);
    setMarketplaceTab(tab);
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <UtilityBar />

      {role === 'customer' && (
        <div className="flex flex-1 flex-col pb-14 md:pb-0">
          <Header
            activeTab={marketplaceTab}
            onSelectTab={handleSelectTab}
            onOpenCart={() => setCartOpen(true)}
          />
          <main className="flex-1">
            <MarketplaceView
              activeTab={marketplaceTab}
              selectedStoreId={selectedStoreId}
              onSelectStore={(id) => {
                setSelectedStoreId(id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onSelectTab={handleSelectTab}
              onOpenProduct={(product) => setSelectedProduct(product)}
            />
          </main>
          <Footer onSelectTab={handleSelectTab} />
          <MobileBottomNav
            activeTab={marketplaceTab}
            selectedStoreId={selectedStoreId}
            cartOpen={cartOpen}
            onSelectTab={handleSelectTab}
            onOpenCart={() => setCartOpen(true)}
          />
        </div>
      )}

      {role === 'seller' && (
        <div className="flex-1">
          <SellerDashboard />
        </div>
      )}

      {role === 'admin' && (
        <div className="flex-1">
          <AdminDashboard />
        </div>
      )}

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onBuyNow={() => setCheckoutOpen(true)}
        onOpenStore={(storeId) => {
          setSelectedStoreId(storeId);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        onViewOrders={() => {
          setSelectedStoreId(null);
          setMarketplaceTab('orders');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <MarketFlowShell />
    </StoreProvider>
  );
}
