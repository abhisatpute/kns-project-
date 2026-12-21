import { motion } from "framer-motion";
import { useCartStore } from "@/store/cart.store";
import { Price, EmptyState } from "@/components/ui";
import type { Product } from "@/types";

const ProductGrid = ({ products }: { products: Product[] }) => {
  const { addProduct } = useCartStore();

  if (!products.length)
    return <EmptyState icon="📦" title="No products available" />;

  return (
    <div className="grid grid-cols-4 gap-4">
      {products.map((p, i) => (
        <motion.div
          key={p._id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          className="glass p-4 flex flex-col"
        >
          <div className="font-semibold text-sm mb-1">{p.name}</div>

          <Price amount={p.prices.special || p.prices.retail} />

          <button
            onClick={() => addProduct(p)}
            className="mt-3 bg-red-600/15 text-red-600 py-2 rounded"
          >
            Add to Cart
          </button>
        </motion.div>
      ))}
    </div>
  );
};

export default ProductGrid;