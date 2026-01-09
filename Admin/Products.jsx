import React from "react";
import "./Products.css";

const Products = () => {
  const products = [
    {
      id: 1,
      name: "Dress",
      price: 40,
      seller: "ACD Shop",
      stock: 1,
      imageUrl: "https://via.placeholder.com/60", // thumbnail URL
    },
    {
      id: 2,
      name: "Hand Bag",
      price: 25,
      seller: "ACD Shop",
      stock: 2,
      imageUrl: "https://via.placeholder.com/60",
    },
    {
      id: 3,
      name: "Shoes",
      price: 60,
      seller: "ACD Shop",
      stock: 3,
      imageUrl: "https://via.placeholder.com/60",
    },
    {
      id: 4,
      name: "croptop",
      price: 40,
      seller: "ACD Shop",
      stock: 4,
      imageUrl: "https://via.placeholder.com/60",
    },
    {
      id: 5,
      name: "pents",
      price: 60,
      seller: "ACD Shop",
      stock: 5,
      imageUrl: "https://via.placeholder.com/60",
    },
    {
      id: 6,
      name: "jackets",
      price: 80,
      seller: "ACD Shop",
      stock: 6,
      imageUrl: "https://via.placeholder.com/60",
    },
  ];

  return (
    <div className="products-container">
      <h2>Products Management</h2>
      <table className="products-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Image</th> {/* NEW COLUMN */}
            <th>Name</th>
            <th>Price ($)</th>
            <th>Seller</th>
            <th>Stock</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>
                <img
                  src={p.imageUrl}
                  alt={p.name}
                  style={{
                    width: "50px",
                    height: "50px",
                    objectFit: "cover",
                    borderRadius: "4px",
                  }}
                />
              </td>
              <td>{p.name}</td>
              <td>{p.price}</td>
              <td>{p.seller}</td>
              <td>{p.stock}</td>
              <td>
                <button className="edit-btn action-btn">Edit</button>
                <button className="delete-btn action-btn">Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Products;
