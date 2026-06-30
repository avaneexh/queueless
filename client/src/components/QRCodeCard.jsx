import { useEffect, useState } from "react";

import { api } from "../lib/api";

export default function QRCodeCard({ service }) {
  const [qrCode, setQrCode] = useState("");

  useEffect(() => {
    let active = true;

    api.get(`/public/services/${service._id}/qr`).then(({ data }) => {
      if (active) {
        setQrCode(data.qrCode);
      }
    });

    return () => {
      active = false;
    };
  }, [service._id]);

  return (
    <div className="rounded-3xl border border-orange-100 bg-orange-50/80 p-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="font-semibold text-blue-900">{service.name}</p>
          <p className="text-xs text-slate-500">Scan at the business or from home</p>
        </div>
        <a href={service.joinUrl} target="_blank" rel="noreferrer" className="text-sm font-semibold text-orange-700">
          Open link
        </a>
      </div>
      {qrCode ? <img src={qrCode} alt={`${service.name} QR code`} className="mx-auto h-40 w-40 rounded-2xl bg-white p-3" /> : <div className="h-40 rounded-2xl bg-white/70" />}
    </div>
  );
}
