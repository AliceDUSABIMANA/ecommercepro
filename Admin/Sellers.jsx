import React from "react";

const Sellers = () => {
  // Dummy sellers data
  const sellers = [
    { id: 1, storeName: "ACD Shop", email: "acd@mail.com", status: "active" },
    { id: 2, storeName: "Luxe Store", email: "luxe@mail.com", status: "pending" },
    { id: 3, storeName: "Trendy Boutique", email: "trendy@mail.com", status: "blocked" },
  ];

  return (
    <div>
      <h2>Sellers Management</h2>
      <table style={styles.table}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Store Name</th>
            <th>Email</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {sellers.map((seller) => (
            <tr key={seller.id}>
              <td>{seller.id}</td>
              <td>{seller.storeName}</td>
              <td>{seller.email}</td>
              <td>{seller.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const styles = {
  table: {
    width: "100%",
    borderCollapse: "collapse",
  },
};

export default Sellers;
