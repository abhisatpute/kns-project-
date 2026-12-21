import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useCombos, useProducts } from "@/hooks/useQueries";
import { Price } from "@/components/ui";
import ProductGrid from "../components/ProductGrid";
import BannerSlider from "@/components/ui/BannerSlider";
import type { Combo } from "@/types";

export const ShopHome = () => {
  const navigate = useNavigate();

  const { data: combosData } = useCombos({
    featured: "true",
    limit: 3,
  });

  const { data: productsData } = useProducts({
    inStock: "true",
    limit: 8,
  });

  return (
    <div className="flex flex-col gap-14  -mt-8 ">

      {/* Banner Slider */}
      <BannerSlider />

      {/* Featured Combos */}
      <div className="container mx-auto px-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Featured Bundles</h2>

          <button
            onClick={() => navigate("/shop/combos")}
            className="text-red-600 font-medium hover:underline"
          >
            See all →
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {combosData?.data?.map((combo: Combo) => (
            <motion.div
              key={combo._id}
              whileHover={{ scale: 1.05 }}
              onClick={() => navigate(`/shop/combos/${combo._id}`)}
              className="bg-white rounded-2xl shadow-md p-6 cursor-pointer hover:shadow-xl transition"
            >
              <h3 className="font-bold text-lg mb-2">{combo.name}</h3>

              <Price amount={combo.pricing.comboPrice} />

              <p className="text-sm text-green-600 font-medium mt-2">
                Save ₹{combo.pricing.savingsAmount}
              </p>

              <div className="mt-4 text-sm text-gray-500">
                Click to view bundle →
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Popular Products */}
      <div className="container mx-auto px-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Popular Products</h2>

          <button
            onClick={() => navigate("/shop/products")}
            className="text-red-600 font-medium hover:underline"
          >
            View all →
          </button>
        </div>

        <ProductGrid products={productsData?.data || []} />
      </div>

    </div>
  );
};


// import { useNavigate } from "react-router-dom";
// import { motion } from "framer-motion";
// import { useCombos, useProducts } from "@/hooks/useQueries";
// import { Price } from "@/components/ui";
// import ProductGrid from "../components/ProductGrid";
// import type { Combo } from "@/types";

// export const ShopHome = () => {
//   const navigate = useNavigate();
//   const { data: combosData } = useCombos({ featured: "true", limit: 3 });
//   const { data: productsData } = useProducts({ inStock: "true", limit: 8 });

//   return (
//     <div className="flex flex-col gap-14">

//       {/* HERO SECTION */}
//       <motion.div
//         initial={{ opacity: 0, y: 30 }}
//         animate={{ opacity: 1, y: 0 }}
//         className="rounded-3xl p-12 bg-gradient-to-r from-red-500 to-orange-400 text-white shadow-xl"
//       >
//         <div className="max-w-xl">
//           <h1 className="text-5xl font-bold mb-4 leading-tight">
//             Premium Kitchen & Steel Products
//           </h1>

//           <p className="text-lg opacity-90 mb-6">
//             Discover high-quality stainless steel utensils and kitchen bundles
//             designed for durability and style.
//           </p>

//           <div className="flex gap-4">
//             <button
//               onClick={() => navigate("/shop/combos")}
//               className="bg-white text-red-600 font-semibold px-6 py-3 rounded-xl shadow hover:scale-105 transition"
//             >
//               Shop Bundles
//             </button>

//             <button
//               onClick={() => navigate("/shop/products")}
//               className="border border-white px-6 py-3 rounded-xl hover:bg-white hover:text-red-600 transition"
//             >
//               All Products →
//             </button>
//           </div>
//         </div>
//       </motion.div>

//       {/* FEATURED COMBOS */}
//       <div>
//         <div className="flex justify-between items-center mb-6">
//           <h2 className="text-2xl font-bold">Featured Bundles</h2>

//           <button
//             onClick={() => navigate("/shop/combos")}
//             className="text-red-600 font-medium hover:underline"
//           >
//             See all →
//           </button>
//         </div>

//         <div className="grid md:grid-cols-3 gap-6">
//           {combosData?.data?.map((combo: Combo) => (
//             <motion.div
//               key={combo._id}
//               whileHover={{ scale: 1.05 }}
//               onClick={() => navigate(`/shop/combos/${combo._id}`)}
//               className="bg-white rounded-2xl shadow-md p-6 cursor-pointer hover:shadow-xl transition"
//             >
//               <h3 className="font-bold text-lg mb-2">{combo.name}</h3>

//               <Price amount={combo.pricing.comboPrice} />

//               <p className="text-sm text-green-600 font-medium mt-2">
//                 Save ₹{combo.pricing.savingsAmount}
//               </p>

//               <div className="mt-4 text-sm text-gray-500">
//                 Click to view bundle →
//               </div>
//             </motion.div>
//           ))}
//         </div>
//       </div>

//       {/* POPULAR PRODUCTS */}
//       <div>
//         <div className="flex justify-between items-center mb-6">
//           <h2 className="text-2xl font-bold">Popular Products</h2>

//           <button
//             onClick={() => navigate("/shop/products")}
//             className="text-red-600 font-medium hover:underline"
//           >
//             View all →
//           </button>
//         </div>

//         <ProductGrid products={productsData?.data || []} />
//       </div>
//     </div>
//   );
// };