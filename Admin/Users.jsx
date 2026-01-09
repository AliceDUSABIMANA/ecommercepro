import React from "react";
import "./AdminDashboard.css"; // Use the shared CSS

const Users = () => {
  // Dummy data for now
  const users = [
    { id: 1, name: "Alice", email: "alice@mail.com", role: "customer" },
    { id: 2, name: "Bob", email: "bob@mail.com", role: "seller" },
    { id: 3, name: "Charlie", email: "charlie@mail.com", role: "customer" },
  ];

  return (
    <div>
      <h2>Users Management</h2>
      <table className="admin-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>{user.id}</td>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{user.role}</td>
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

export default Users;
