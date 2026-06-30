import { Building2, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import SectionCard from "../components/SectionCard";
import { useQueueStore } from "../store/queueStore";

export default function BusinessRegisterPage() {
  const { registerBusiness, actionLoading, error } = useQueueStore();
  const [submitted, setSubmitted] = useState(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      businessName: "",
      businessEmail: "",
      businessPhone: "",
      address: "",
      description: "",
      ownerName: "",
      ownerEmail: "",
      ownerPhone: "",
      ownerPassword: "",
    },
  });

  const onSubmit = async (values) => {
    const response = await registerBusiness(values);

    if (response.ok) {
      setSubmitted(response.data);
      reset();
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
      <SectionCard title="Register Your Business" eyebrow="Business Onboarding">
        <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label className="label">Business Name</label>
            <input className="field" {...register("businessName", { required: "Business name is required" })} />
            {errors.businessName ? <p className="mt-2 text-xs text-rose-600">{errors.businessName.message}</p> : null}
          </div>
          <div>
            <label className="label">Business Email</label>
            <input className="field" type="email" {...register("businessEmail", { required: "Business email is required" })} />
            {errors.businessEmail ? <p className="mt-2 text-xs text-rose-600">{errors.businessEmail.message}</p> : null}
          </div>
          <div>
            <label className="label">Business Phone</label>
            <input className="field" {...register("businessPhone", { required: "Business phone is required" })} />
            {errors.businessPhone ? <p className="mt-2 text-xs text-rose-600">{errors.businessPhone.message}</p> : null}
          </div>
          <div>
            <label className="label">Address</label>
            <input className="field" {...register("address")} />
          </div>
          <div className="md:col-span-2">
            <label className="label">Description</label>
            <textarea className="field min-h-24" {...register("description")} />
          </div>
          <div>
            <label className="label">Owner Name</label>
            <input className="field" {...register("ownerName", { required: "Owner name is required" })} />
            {errors.ownerName ? <p className="mt-2 text-xs text-rose-600">{errors.ownerName.message}</p> : null}
          </div>
          <div>
            <label className="label">Owner Email</label>
            <input className="field" type="email" {...register("ownerEmail", { required: "Owner email is required" })} />
            {errors.ownerEmail ? <p className="mt-2 text-xs text-rose-600">{errors.ownerEmail.message}</p> : null}
          </div>
          <div>
            <label className="label">Owner Phone</label>
            <input className="field" {...register("ownerPhone")} />
          </div>
          <div>
            <label className="label">Owner Password</label>
            <input className="field" type="password" {...register("ownerPassword", { required: "Owner password is required" })} />
            {errors.ownerPassword ? <p className="mt-2 text-xs text-rose-600">{errors.ownerPassword.message}</p> : null}
          </div>
          {error ? <p className="md:col-span-2 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
          <div className="md:col-span-2">
            <button type="submit" disabled={actionLoading} className="btn-primary">
              {actionLoading ? "Submitting..." : "Register Business"}
              <Building2 className="ml-2 h-4 w-4" />
            </button>
          </div>
        </form>
      </SectionCard>

      <div className="space-y-6">
        <SectionCard title="What Happens Next?" eyebrow="Registration Flow">
          <div className="space-y-4 text-sm leading-7 text-slate-600">
            <p>1. Your business account is created with an owner login.</p>
            <p>2. The super admin can review, approve, suspend, and manage the registered business.</p>
            <p>3. After approval, customers can browse your business on the homepage and join your queues without login.</p>
            <p>4. You can sign in to add services, counters, and serve customers live.</p>
          </div>
        </SectionCard>

        {submitted ? (
          <SectionCard title="Registration Submitted" eyebrow="Success">
            <div className="rounded-3xl bg-emerald-50 px-5 py-5 text-sm text-emerald-700">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5" />
                <div>
                  <p className="font-semibold">{submitted.business.name} has been registered.</p>
                  <p className="mt-2">Business slug: {submitted.business.slug}</p>
                  <p className="mt-1">Owner login email: {submitted.owner.email}</p>
                </div>
              </div>
            </div>
          </SectionCard>
        ) : null}
      </div>
    </div>
  );
}
