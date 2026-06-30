import { useEffect } from "react";
import { useForm } from "react-hook-form";

export default function ServiceForm({ initialValues, onSubmit, loading }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      code: "",
      description: "",
      averageServiceTime: 10,
      allowPriority: true,
      isActive: true,
    },
  });

  useEffect(() => {
    if (initialValues) {
      reset({
        ...initialValues,
      });
      return;
    }

    reset({
      name: "",
      code: "",
      description: "",
      averageServiceTime: 10,
      allowPriority: true,
      isActive: true,
    });
  }, [initialValues, reset]);

  return (
    <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit(onSubmit)}>
      <div>
        <label className="label">Service Name</label>
        <input className="field" placeholder="General Support" {...register("name", { required: "Service name is required" })} />
        {errors.name ? <p className="mt-2 text-xs text-rose-600">{errors.name.message}</p> : null}
      </div>
      <div>
        <label className="label">Code</label>
        <input className="field uppercase" placeholder="GEN" maxLength={4} {...register("code", { required: "Code is required" })} />
        {errors.code ? <p className="mt-2 text-xs text-rose-600">{errors.code.message}</p> : null}
      </div>
      <div className="md:col-span-2">
        <label className="label">Description</label>
        <textarea className="field min-h-24" placeholder="Describe what happens in this queue..." {...register("description")} />
      </div>
      <div>
        <label className="label">Average Service Time (minutes)</label>
        <input className="field" type="number" min="1" {...register("averageServiceTime", { valueAsNumber: true, min: 1 })} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700">
          <input type="checkbox" {...register("allowPriority")} />
          Allow priority queue
        </label>
        <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700">
          <input type="checkbox" {...register("isActive")} />
          Service active
        </label>
      </div>
      <div className="md:col-span-2">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? "Saving..." : initialValues ? "Update Service" : "Create Service"}
        </button>
      </div>
    </form>
  );
}

