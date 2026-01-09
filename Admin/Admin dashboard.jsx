import React, { useState } from "react";
import Sidebar from "./Sidebar";
import Users from "./Users";
import Sellers from "./Sellers";
import Products from "./Products";
import Orders from "./Orders";

const AdminDashboard = () => {
  const [page, setPage] = useState("dashboard");

  const renderPage = () => {
    switch (page) {
      case "users":
        return <Users />;
      case "sellers":
        return <Sellers />;
      case "products":
        return <Products />;
      case "orders":
        return <Orders />;
      default:
        return <h2>Welcome to ACD Admin Dashboard</h2>;
    }
  };

  return (
    <div style={{ display: "flex" }}>
      <Sidebar setPage={setPage} />
      <div style={{ padding: "20px", flex: 1 }}>{renderPage()}</div>
    </div>
  );
};

export default AdminDashboard;
