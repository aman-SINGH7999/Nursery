import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Home, Store } from "lucide-react";
import { FaSeedling, FaTools } from "react-icons/fa";
import { GiPlantWatering } from "react-icons/gi";
import { useNavigate } from "react-router-dom";

export default function NotFound404() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FCF9] px-4 py-12">
      <div className="max-w-3xl w-full text-center">
        {/* Icon Circle */}
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 flex items-center justify-center bg-white rounded-full shadow">
            <GiPlantWatering className="text-orange-400" size={30} />
          </div>
        </div>

        {/* Heading */}
        <h1 className="text-7xl font-black leading-none">404</h1>
        <h2 className="text-2xl md:text-3xl font-semibold mt-4">
          Oops! Looks like this plant hasn&apos;t grown yet.
        </h2>

        <p className="text-gray-600 max-w-xl mx-auto mt-3">
          The page you are looking for might have been moved, deleted, or
          possibly never existed. Let&apos;s get you back to our garden.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6">
          <Button
            className="bg-green-500 hover:bg-green-600 text-white px-6 py-5 rounded-lg"
            onClick={() => navigate("/")}
          >
            <Home className="mr-2" size={18} /> Go to Homepage
          </Button>

          <Button
            variant="outline"
            className="px-6 py-5 rounded-lg"
            onClick={() => navigate("/shop")}
          >
            <Store className="mr-2" size={18} /> Browse Shop
          </Button>

          <Button
            variant="ghost"
            className="px-6 py-5 rounded-lg"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="mr-2" size={18} /> Go Back
          </Button>
        </div>

        {/* Categories */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-12">
          <Card
            onClick={() => navigate("/shop?type=plant")}
            className="p-4 flex flex-col items-center cursor-pointer hover:border-green-400 transition"
          >
            <FaSeedling className="text-green-500" size={28} />
            <h3 className="font-semibold mt-2">Indoor Plants</h3>
            <p className="text-sm text-gray-500">
              Bring nature inside your home.
            </p>
          </Card>

          <Card
            onClick={() => navigate("/shop?type=seed")}
            className="p-4 flex flex-col items-center cursor-pointer hover:border-green-400 transition"
          >
            <GiPlantWatering className="text-green-500" size={28} />
            <h3 className="font-semibold mt-2">Seeds & Care</h3>
            <p className="text-sm text-gray-500">Grow from the roots up.</p>
          </Card>

          <Card
            onClick={() => navigate("/shop?type=pot")}
            className="p-4 flex flex-col items-center cursor-pointer hover:border-green-400 transition"
          >
            <FaTools className="text-green-500" size={28} />
            <h3 className="font-semibold mt-2">Pots & Planters</h3>
            <p className="text-sm text-gray-500">
              Essentials for your garden.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
