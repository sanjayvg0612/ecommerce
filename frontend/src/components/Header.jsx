import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

function Header() {
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    async function fetchCartCount() {
      try {
        const response = await axios.get("http://3.110.162.5:8080/api/cart");
        setCartCount(response.data.length);
      } catch (error) {
        console.error("Error fetching cart count:", error);
      }
    }

    fetchCartCount();

    // Refresh count every 5 seconds (optional)
    const interval = setInterval(fetchCartCount, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>
      <h2>🛍️ CloudShop</h2>
      <Link to="/cart">Cart: {cartCount} items</Link>
    </header>
  );
}

export default Header;

