import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Trash2, ArrowLeft, Users, Shield, User } from "lucide-react";
import { toast } from "react-toastify";
import api from "../api/axios";

const AdminUsers = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);

  const fetchUsers = async () => {
    try {
      const res = await api.get("/admin/users");
      setUsers(res.data);
    } catch {
      toast.error("Failed to load users");
    }
  };


  useEffect(() => {
    const run = async () => {
      await fetchUsers();
    };
    run();
  }, []);


  const handleDelete = async (id) => {
    if (!window.confirm("Delete this user? This action cannot be undone.")) return;
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success("User deleted");
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete user");
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-8 py-4 bg-[#111] border-b border-white/10 fixed w-full z-30">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate("/admin/dashboard")} className="text-gray-400 hover:text-white">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-xl font-bold text-blue-400">Admin — Users</h1>
        </div>
      </nav>

      {/* Content */}
      <div className="pt-24 px-8 pb-12">
        {users.length === 0 ? (
          <p className="text-gray-400 text-center mt-20">No users found</p>
        ) : (
          <div className="bg-[#111] rounded-xl border border-white/10 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-[#181818] border-b border-white/10">
                <tr>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-400">User</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-400">Email</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-400">Role</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-400 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="border-b border-white/5 hover:bg-[#181818] transition">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="bg-gray-700 p-2 rounded-full">
                          <User size={18} />
                        </div>
                        <span className="font-medium">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-400">{u.email}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1 text-xs px-3 py-1 rounded-full font-medium ${
                          u.role === "admin"
                            ? "bg-red-600/20 text-red-400 border border-red-600/30"
                            : "bg-blue-600/20 text-blue-400 border border-blue-600/30"
                        }`}
                      >
                        {u.role === "admin" ? <Shield size={12} /> : <User size={12} />}
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDelete(u._id)}
                        className="text-gray-400 hover:text-red-500 transition p-2 hover:bg-red-600/10 rounded"
                        title="Delete user"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminUsers;

