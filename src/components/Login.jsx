import { useState } from "react";
import { useNavigate } from "react-router";
import axios from "axios";
import { toast } from "react-toastify";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const submit = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/login", // ✅ FIXED URL
        { email, password }
      );

      // ✅ SUCCESS
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      toast.success("Login Successful 🎉");

      // Redirect based on role
      if (res.data.user.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/dashboard");
      }

    } catch (err) {
      toast.error(
        err.response?.data?.error || "Login failed"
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

      <div className="relative bg-black/70 backdrop-blur-lg p-10 w-[380px] rounded-xl shadow-xl border border-white/20">
        <h1 className="text-white text-3xl font-bold text-center mb-6">
          Welcome Back
        </h1>

        <form onSubmit={submit}>
          <input
            type="email"
            placeholder="Email"
            className="w-full p-3 mb-4 bg-white/10 text-white rounded outline-none border border-white/20 focus:border-red-600"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full p-3 mb-4 bg-white/10 text-white rounded outline-none border border-white/20 focus:border-red-600"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-md font-semibold"
          >
            Login
          </button>
        </form>

        <p className="text-gray-300 mt-6 text-sm text-center">
          New here?{" "}
          <span
            onClick={() => navigate("/register")}
            className="text-blue-400 cursor-pointer hover:text-blue-500"
          >
            Create Account
          </span>
        </p>
      </div>
    </div>
  );
};

export default Login;
