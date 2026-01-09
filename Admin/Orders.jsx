import React from "react";

const Orders = () => {
  // Dummy orders data
  const orders = [
    { id: 1, customer: "Alice", total: 65, status: "PAID", shipping: "IN_TRANSIT" },
    { id: 2, customer: "Bob", total: 40, status: "PENDING", shipping: "NOT_SHIPPED" },
    { id: 3, customer: "Charlie", total: 85, status: "DELIVERED", shipping: "DELIVERED" },
  ];

  return (
    <div>
      <h2>Orders Management</h2>
      <table style={styles.table}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Customer</th>
            <th>Total ($)</th>
            <th>Status</th>
            <th>Shipping</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td>{order.id}</td>
              <td>{order.customer}</td>
              <td>{order.total}</td>
              <td>{order.status}</td>
              <td>{order.shipping}</td>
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

export default Orders;
