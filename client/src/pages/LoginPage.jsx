import { ShieldCheck } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useLocation, useNavigate } from "react-router-dom";

import SectionCard from "../components/SectionCard";
import { useAuthStore } from "../store/authStore";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loading, error, token } = useAuthStore();
  const { register, handleSubmit } = useForm({
    defaultValues: {
      email: "admin@queueless.com",
      password: "Queue123!",
    },
  });

  useEffect(() => {
    if (token) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate, token]);

  const onSubmit = async (values) => {
    const result = await login(values);

    if (result.ok) {
      navigate(location.state?.from || "/dashboard", { replace: true });
    }
  };

  return (
    <div className="mx-auto max-w-lg">
      <SectionCard title="Business / Admin Login" eyebrow="Secure Access">
        <div className="mb-6 rounded-3xl bg-blue-50 px-5 py-4 text-sm text-blue-700">
          Super admin can manage all businesses here, and every registered business owner can sign in to handle their own queues.
        </div>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label className="label">Email</label>
            <input className="field" type="email" {...register("email", { required: true })} />
          </div>
          <div>
            <label className="label">Password</label>
            <input className="field" type="password" {...register("password", { required: true })} />
          </div>
          {error ? <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? "Signing in..." : "Open Dashboard"}
            <ShieldCheck className="ml-2 h-4 w-4" />
          </button>
        </form>
      </SectionCard>
    </div>
  );
}
