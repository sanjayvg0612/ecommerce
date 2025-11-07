import { useEffect, useState } from "react";
import axios from "axios";

function HomePage() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    axios.get("http://3.110.162.5:8080/api/products")
      .then((res) => setProducts(res.data))
      .catch((err) => console.error("Error fetching products:", err));
  }, []);

  const handleAddToCart = async (id) => {
    try {
      await axios.post("http://3.110.162.5:8080/api/cart", { id });
      alert("✅ Added to cart!");
    } catch (err) {
      console.error("Error adding to cart:", err);
    }
  };

  return (
    <div className="container mt-4">
      <h2 className="mb-3">Available Products</h2>
      <div style={{ display: "flex", gap: "20px" }}>
        {products.map((product) => (
          <div key={product.id} style={{ border: "1px solid #ddd", padding: "20px", borderRadius: "10px", width: "200px", textAlign: "center" }}>
            <img src={product.image_url} alt={product.name} style={{ width: "100%", borderRadius: "10px" }} />
            <h4 className="mt-2">{product.name}</h4>
            <p>${product.price}</p>
            <button onClick={() => handleAddToCart(product.id)} className="btn btn-primary">Add to Cart</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default HomePage;

