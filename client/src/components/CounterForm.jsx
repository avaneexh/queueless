import { useEffect } from "react";
import { useForm } from "react-hook-form";

export default function CounterForm({ services, initialValues, onSubmit, loading }) {
  const {
    register,
    handleSubmit,
    reset,
  } = useForm({
    defaultValues: {
      name: "",
      code: "",
      status: "closed",
      assignedServices: [],
    },
  });

  useEffect(() => {
    if (initialValues) {
      reset({
        ...initialValues,
        assignedServices: initialValues.assignedServices?.map((service) => service._id) || [],
      });
      return;
    }

    reset({
      name: "",
      code: "",
      status: "closed",
      assignedServices: [],
    });
  }, [initialValues, reset]);

  return (
    <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit(onSubmit)}>
      <div>
        <label className="label">Counter Name</label>
        <input className="field" placeholder="Counter A" {...register("name", { required: true })} />
      </div>
      <div>
        <label className="label">Counter Code</label>
        <input className="field uppercase" placeholder="A1" {...register("code", { required: true })} />
      </div>
      <div>
        <label className="label">Status</label>
        <select className="field" {...register("status")}>
          <option value="open">Open</option>
          <option value="closed">Closed</option>
          <option value="break">Break</option>
        </select>
      </div>
      <div>
        <label className="label">Assigned Services</label>
        <select className="field min-h-32" multiple {...register("assignedServices")}>
          {services.map((service) => (
            <option key={service._id} value={service._id}>
              {service.name}
            </option>
          ))}
        </select>
      </div>
      <div className="md:col-span-2">
        <button type="submit" disabled={loading} className="btn-secondary">
          {loading ? "Saving..." : initialValues ? "Update Counter" : "Create Counter"}
        </button>
      </div>
    </form>
  );
}

