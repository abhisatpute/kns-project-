import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCombos } from "@/hooks/useQueries";
import { useCartStore } from "@/store/cart.store";
import { PageLoader, EmptyState, Price } from "@/components/ui";
import type { Product, Combo } from "@/types";

export const ComboDetail = ({ id }: { id: string }) => {
  const navigate = useNavigate();
  const { data, isLoading } = useCombos({ limit: 1 });
  const { addProduct } = useCartStore();

  const [selectedItems, setSelectedItems] = useState<Product[]>([]);

  if (isLoading) return <PageLoader />;

  const combo = data?.data?.[0] as Combo;

  if (!combo) return <EmptyState icon="😞" title="Combo not found" />;

  const total = selectedItems.reduce((sum, p) => sum + p.prices.retail, 0);

  return (
    <div>
      <button onClick={() => navigate("/shop/combos")}>
        ← Back to Bundles
      </button>

      <h1 className="text-2xl font-bold">{combo.name}</h1>

      <Price amount={total} />

      <button
        onClick={() => selectedItems.forEach(addProduct)}
        className="btn-primary"
      >
        Add Bundle to Cart
      </button>
    </div>
  );
};