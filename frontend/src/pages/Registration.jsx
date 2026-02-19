import { useState } from "react";
import axios from "axios";
import { FaUser, FaEnvelope, FaLock } from "react-icons/fa";

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "user",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post("http://localhost:5000/api/auth/register", form);

      setForm({
        name: "",
        email: "",
        password: "",
        role: "user",
      });

      alert("Registration Successful ✅");
    } catch (error) {
      alert(error.response?.data?.message || "Error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center h-screen bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 animate-gradient">
      <form
        onSubmit={handleSubmit}
        className="backdrop-blur-lg bg-white/20 border border-white/30 p-8 rounded-2xl shadow-2xl w-96 transition-all duration-500 hover:scale-105"
      >
        <h2 className="text-3xl font-bold mb-6 text-center text-white">
          Create Account
        </h2>

        {/* Name */}
        <div className="relative mb-4">
          <FaUser className="absolute top-3 left-3 text-gray-500" />
          <input
            type="text"
            name="name"
            placeholder="Name"
            value={form.name}
            onChange={handleChange}
            className="w-full pl-10 p-2 rounded-lg bg-white/80 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-300"
            required
          />
        </div>

        {/* Email */}
        <div className="relative mb-4">
          <FaEnvelope className="absolute top-3 left-3 text-gray-500" />
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            className="w-full pl-10 p-2 rounded-lg bg-white/80 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-300"
            required
          />
        </div>

        {/* Password */}
        <div className="relative mb-4">
          <FaLock className="absolute top-3 left-3 text-gray-500" />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            className="w-full pl-10 p-2 rounded-lg bg-white/80 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-300"
            required
          />
        </div>

        {/* Role */}
        <select
          name="role"
          value={form.role}
          onChange={handleChange}
          className="w-full mb-4 p-2 rounded-lg bg-white/80 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-300"
        >
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>

        {/* Button */}
        <button
          disabled={loading}
          className="w-full bg-white text-purple-600 font-bold py-2 rounded-lg transition-all duration-300 hover:bg-purple-600 hover:text-white flex justify-center items-center"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
          ) : (
            "Register"
          )}
        </button>
      </form>
    </div>
  );
}
