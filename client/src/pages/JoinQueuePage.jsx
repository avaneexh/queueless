import { AlertCircle, QrCode, Ticket } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";

import SectionCard from "../components/SectionCard";
import { formatMinutes } from "../lib/formatters";
import { useQueueStore } from "../store/queueStore";

export default function JoinQueuePage() {
  const navigate = useNavigate();
  const { slug, serviceId } = useParams();
  const [searchParams] = useSearchParams();
  const { currentBusiness, fetchBusiness, joinQueue, actionLoading, error } = useQueueStore();
  const [joinedToken, setJoinedToken] = useState(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      serviceId: serviceId || "",
      customerName: "",
      customerPhone: "",
    },
  });

  useEffect(() => {
    fetchBusiness(slug);
  }, [fetchBusiness, slug]);

  const services = currentBusiness?.services?.filter((entry) => entry.service.isActive) || [];
  const selectedServiceId = watch("serviceId");
  const selectedService = services.find((entry) => entry.service._id === selectedServiceId) || services[0];

  useEffect(() => {
    if (selectedService) {
      setValue("serviceId", serviceId || selectedService.service._id);
    }
  }, [selectedService, serviceId, setValue]);

  const onSubmit = async (values) => {
    const response = await joinQueue({
      ...values,
      joinedVia: searchParams.get("via") === "qr" ? "qr" : "web",
    });

    if (response.ok) {
      setJoinedToken(response.token);
      setTimeout(() => navigate(`/track/${response.token._id}`), 900);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
      <SectionCard title="Join Queue Without Login" eyebrow={currentBusiness?.business?.name || "Customer Check-In"}>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label className="label">Select Service</label>
            <select className="field" {...register("serviceId", { required: "Please choose a service" })}>
              {services.map((entry) => (
                <option key={entry.service._id} value={entry.service._id}>
                  {entry.service.name}
                </option>
              ))}
            </select>
            {errors.serviceId ? <p className="mt-2 text-xs text-rose-600">{errors.serviceId.message}</p> : null}
          </div>

          <div>
            <label className="label">Your Name</label>
            <input className="field" placeholder="Enter your full name" {...register("customerName", { required: "Name is required" })} />
            {errors.customerName ? <p className="mt-2 text-xs text-rose-600">{errors.customerName.message}</p> : null}
          </div>

          <div>
            <label className="label">Phone Number</label>
            <input className="field" placeholder="Enter your phone number" {...register("customerPhone", { required: "Phone number is required" })} />
            {errors.customerPhone ? <p className="mt-2 text-xs text-rose-600">{errors.customerPhone.message}</p> : null}
          </div>

          {searchParams.get("via") === "qr" ? (
            <div className="flex items-center gap-3 rounded-2xl bg-orange-50 px-4 py-3 text-sm text-orange-700">
              <QrCode className="h-4 w-4" />
              QR based join detected for this business visit.
            </div>
          ) : null}

          {error ? (
            <div className="flex items-start gap-3 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4" />
              <p>{error}</p>
            </div>
          ) : null}

          {joinedToken ? (
            <div className="rounded-3xl bg-emerald-50 px-4 py-4 text-sm text-emerald-700">
              Token {joinedToken.displayCode} created. Redirecting to your live tracking page.
            </div>
          ) : null}

          <button type="submit" disabled={actionLoading} className="btn-primary w-full sm:w-auto">
            {actionLoading ? "Joining queue..." : "Generate Token"}
            <Ticket className="ml-2 h-4 w-4" />
          </button>
        </form>
      </SectionCard>

      <div className="space-y-6">
        {selectedService ? (
          <SectionCard title={selectedService.service.name} eyebrow={selectedService.service.code}>
            <p className="text-sm leading-7 text-slate-600">{selectedService.service.description}</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl bg-blue-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">Waiting</p>
                <p className="mt-2 text-2xl font-bold text-blue-900">{selectedService.stats.waiting}</p>
              </div>
              <div className="rounded-2xl bg-orange-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-700">Serving</p>
                <p className="mt-2 text-2xl font-bold text-orange-700">{selectedService.stats.serving}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Estimated Wait</p>
                <p className="mt-2 text-2xl font-bold text-slate-800">{formatMinutes(selectedService.stats.estimatedJoinWaitMinutes)}</p>
              </div>
            </div>
            <div className="mt-5 rounded-3xl bg-slate-50 p-4 text-sm text-slate-600">
              Average service time for this queue is {selectedService.service.averageServiceTime} minutes.
            </div>
          </SectionCard>
        ) : null}

        <SectionCard title="Already Joined?" eyebrow="Track Token">
          <p className="text-sm leading-7 text-slate-600">
            Open the tracking page anytime to see queue position, people ahead, and next-turn notifications.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to="/history" className="btn-secondary">
              Search by Phone Number
            </Link>
            <Link to={`/business/${slug}`} className="btn-secondary">
              Back to Business
            </Link>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
