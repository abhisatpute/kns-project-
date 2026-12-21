import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useCombos, useProducts } from "@/hooks/useQueries";
import { Price } from "@/components/ui";
import ProductGrid from "../components/ProductGrid";
import type { Combo } from "@/types";

export const ShopCombos = () => {
  const navigate = useNavigate();
  const { data: combosData } = useCombos({ featured: "true", limit: 3 });
  const { data: productsData } = useProducts({ inStock: "true", limit: 8 });

  return (
    <div className="flex flex-col gap-10">
      
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl p-10"
      >
        <h1 className="text-4xl font-bold mb-4">
          Premium Kitchen & Steel Products
        </h1>

        <div className="flex gap-3">
          <button onClick={() => navigate("/shop/combos")} className="btn-primary">
            Shop Bundles
          </button>

          <button onClick={() => navigate("/shop/products")} className="btn-ghost">
            All Products →
          </button>
        </div>
      </motion.div>

      {/* Featured Combos */}
      <div>
        <div className="flex justify-between mb-4">
          <h2 className="section-title">Featured Bundles</h2>
          <button
            onClick={() => navigate("/shop/combos")}
            className="text-red-600 text-sm"
          >
            See all →
          </button>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {combosData?.data?.map((combo: Combo) => (
            <div
              key={combo._id}
              onClick={() => navigate(`/shop/combos/${combo._id}`)}
              className="glass p-5 cursor-pointer"
            >
              <h3 className="font-bold">{combo.name}</h3>

              <Price amount={combo.pricing.comboPrice} />

              <p className="text-xs text-emerald">
                Save ₹{combo.pricing.savingsAmount}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Products */}
      <div>
        <div className="flex justify-between mb-4">
          <h2 className="section-title">Popular Products</h2>
          <button
            onClick={() => navigate("/shop/products")}
            className="text-red-600 text-sm"
          >
            View all →
          </button>
        </div>

        <ProductGrid products={productsData?.data || []} />
      </div>
    </div>
  );
};