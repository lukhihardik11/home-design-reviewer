import { Switch, Route } from "wouter";
import { lazy, Suspense } from "react";
import { WishlistProvider } from "@/contexts/WishlistContext";
import { NotesProvider } from "@/contexts/NotesContext";
import { ReviewProvider } from "@/contexts/ReviewContext";
import { ComparisonProvider } from "@/contexts/ComparisonContext";
import { VariantsProvider } from "@/contexts/VariantsContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { Toaster } from "@/components/ui/sonner";
import Layout from "@/components/Layout";
import Home from "@/pages/Home";
import Gallery from "@/pages/Gallery";
import ImageReview from "@/pages/ImageReview";
import Compare from "@/pages/Compare";
import Products from "@/pages/Products";
import ItemLibrary from "@/pages/ItemLibrary";
import Budget from "@/pages/Budget";
import Wishlist from "@/pages/Wishlist";
import SmartHome from "@/pages/SmartHome";
import Measurements from "@/pages/Measurements";
import RegenQueue from "@/pages/RegenQueue";
import DecisionBoard from "@/pages/DecisionBoard";
import DataHealth from "@/pages/DataHealth";
import NotFound from "@/pages/NotFound";

function Router() {
  return (
    <Switch>
      {/* ImageReview is full-screen, outside Layout */}
      <Route path="/image/:id" component={ImageReview} />
      {/* All other routes use the sidebar Layout */}
      <Route>
        <Layout>
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/gallery" component={Gallery} />
            <Route path="/compare" component={Compare} />
            <Route path="/item-library" component={ItemLibrary} />
            <Route path="/products" component={Products} />
            <Route path="/budget" component={Budget} />
            <Route path="/wishlist" component={Wishlist} />
            <Route path="/smart-home" component={SmartHome} />
            <Route path="/measurements" component={Measurements} />
            <Route path="/regeneration-queue" component={RegenQueue} />
            <Route path="/decision-board" component={DecisionBoard} />
            <Route path="/data-health" component={DataHealth} />
            <Route component={NotFound} />
          </Switch>
        </Layout>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="light">
      <WishlistProvider>
        <ReviewProvider>
          <ComparisonProvider>
            <NotesProvider>
              <VariantsProvider>
                <Router />
                <Toaster position="bottom-right" />
              </VariantsProvider>
            </NotesProvider>
          </ComparisonProvider>
        </ReviewProvider>
      </WishlistProvider>
    </ThemeProvider>
  );
}

export default App;
