import "dotenv/config";

import { connectDB } from "./config/db.js";
import { Business } from "./models/Business.js";
import { Counter } from "./models/Counter.js";
import { Service } from "./models/Service.js";
import { User } from "./models/User.js";
import { ensureDefaultAdmin } from "./services/bootstrapService.js";

const seed = async () => {
  await connectDB();
  await ensureDefaultAdmin();

  const business = await Business.findOneAndUpdate(
    { slug: "sunrise-clinic" },
    {
      name: "Sunrise Clinic",
      slug: "sunrise-clinic",
      email: "hello@sunriseclinic.com",
      phone: "9876500000",
      address: "Main Road, City Center",
      description: "A demo clinic business for testing public queue joins and dashboard management.",
      status: "approved",
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    }
  );

  let owner = await User.findOne({ email: "owner@sunriseclinic.com" });

  if (!owner) {
    owner = await User.create({
      name: "Sunrise Owner",
      email: "owner@sunriseclinic.com",
      phone: "9876500001",
      password: "Queue123!",
      role: "business_admin",
      business: business._id,
      isActive: true,
    });
  } else {
    owner.name = "Sunrise Owner";
    owner.phone = "9876500001";
    owner.role = "business_admin";
    owner.business = business._id;
    owner.isActive = true;
    await owner.save();
  }

  if (!business.owner || String(business.owner) !== String(owner._id)) {
    business.owner = owner._id;
    await business.save();
  }

  const services = [];
  const serviceSeeds = [
    {
      name: "General Consultation",
      code: "GEN",
      description: "Walk-in doctor consultation queue.",
      averageServiceTime: 12,
      allowPriority: false,
      isActive: true,
    },
    {
      name: "Lab Reports",
      code: "LAB",
      description: "Reports collection and diagnostics support.",
      averageServiceTime: 7,
      allowPriority: false,
      isActive: true,
    },
  ];

  for (const serviceSeed of serviceSeeds) {
    const service = await Service.findOneAndUpdate(
      { business: business._id, code: serviceSeed.code },
      {
        business: business._id,
        ...serviceSeed,
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      }
    );
    services.push(service);
  }

  const counterSeeds = [
    {
      name: "Reception A",
      code: "A1",
      status: "open",
      assignedServices: [services[0]._id],
    },
    {
      name: "Reception B",
      code: "B1",
      status: "open",
      assignedServices: [services[1]._id, services[0]._id],
    },
  ];

  for (const counterSeed of counterSeeds) {
    await Counter.findOneAndUpdate(
      { business: business._id, code: counterSeed.code },
      {
        business: business._id,
        ...counterSeed,
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      }
    );
  }

  console.log("QueueLess multi-business seed completed.");
  process.exit(0);
};

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
