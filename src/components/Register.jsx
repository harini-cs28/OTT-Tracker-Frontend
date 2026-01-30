import { useState } from "react";
import { useNavigate } from "react-router";
import axios from "axios";
import { toast } from "react-toastify";

const Register = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");

  const submit = async (e) => {
    e.preventDefault();

    if (!email || !name || !password) {
      toast.error("All fields are required");
      return;
    }

    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/register", // ✅ FIXED
        { email, name, password }
      );

      toast.success("Account created successfully 🎉");
      navigate("/login");

    } catch (err) {
      toast.error(
        err.response?.data?.error || "Registration failed"
      );
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-black relative"
      style={{
        backgroundImage:
          "url('https://i.pinimg.com/1200x/64/74/8b/64748bdd741f01260d545fe869cbc83e.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        filter: "brightness(0.90)",
      }}
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px]" />

      <div className="relative bg-black/70 backdrop-blur-md p-10 w-[380px] rounded-xl shadow-lg border border-white/10">
        <h1 className="text-white text-3xl font-bold text-center mb-6">
          Create Account
        </h1>

        <form onSubmit={submit}>
          <input
            type="text"
            placeholder="Name"
            className="w-full p-3 mb-4 bg-black/40 text-white rounded outline-none border border-white/10 focus:border-red-600"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            type="email"
            placeholder="Email"
            className="w-full p-3 mb-4 bg-black/40 text-white rounded outline-none border border-white/10 focus:border-red-600"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full p-3 mb-4 bg-black/40 text-white rounded outline-none border border-white/10 focus:border-red-600"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-md font-semibold"
          >
            Sign Up
          </button>
        </form>

        <p className="text-gray-400 mt-6 text-sm text-center">
          Already have an account?{" "}
          <span
            onClick={() => navigate("/login")}
            className="text-blue-400 cursor-pointer hover:text-blue-500"
          >
            Login
          </span>
        </p>
      </div>
    </div>
  );
};

export default Register;
