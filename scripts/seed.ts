/**
 * KAAM-SETU Standalone Demo Seed Script
 * Run via: npm run seed
 * Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local
 */
import { createClient } from "@supabase/supabase-js";
import * as fs from "fs";
import * as path from "path";

// Load .env.local manually so tsx runs cleanly without extra dotenv package
const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local"
  );
  process.exit(1);
}

const admin = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

interface DemoWorkerSeed {
  email: string;
  fullName: string;
  phone: string;
  occupation: string;
  experienceYears: number;
  city: string;
  area: string;
  pincode: string;
  available: boolean;
  preferredWorkType: "daily" | "contract" | "project" | "full_time";
  verificationStatus: "verified" | "pending";
  skills: string[];
  bio: string;
  portfolioImage: string;
  portfolioTitle: string;
}

const DEMO_WORKERS: DemoWorkerSeed[] = [
  {
    email: "ramesh.worker@kaamsetu.demo",
    fullName: "Ramesh Shinde",
    phone: "9823011001",
    occupation: "Mason",
    experienceYears: 15,
    city: "Solapur",
    area: "Jule Solapur",
    pincode: "413004",
    available: true,
    preferredWorkType: "contract",
    verificationStatus: "verified",
    skills: ["Brickwork", "Plastering", "Tile Laying", "Waterproofing"],
    bio: "15 years building residential homes, bathroom waterproofing, and precision vitrified tile work across Solapur.",
    portfolioImage: "/demo/masonry-work.svg",
    portfolioTitle: "Residential Tile & Waterproofing Finish",
  },
  {
    email: "suresh.patil@kaamsetu.demo",
    fullName: "Suresh Patil",
    phone: "9823011002",
    occupation: "Electrician",
    experienceYears: 9,
    city: "Pune",
    area: "Kothrud",
    pincode: "411038",
    available: true,
    preferredWorkType: "daily",
    verificationStatus: "verified",
    skills: ["House Wiring", "MCB & Panel", "Inverter Setup", "Fault Diagnosis"],
    bio: "Certified domestic and commercial wiring specialist experienced in 3-phase MCB boards and inverter backup systems.",
    portfolioImage: "/demo/electrical-work.svg",
    portfolioTitle: "3-Phase MCB Distribution Panel Setup",
  },
  {
    email: "ganesh.jadhav@kaamsetu.demo",
    fullName: "Ganesh Jadhav",
    phone: "9823011003",
    occupation: "Carpenter",
    experienceYears: 11,
    city: "Pimpri",
    area: "Pimpri Colony",
    pincode: "411017",
    available: true,
    preferredWorkType: "project",
    verificationStatus: "verified",
    skills: ["Door Fitting", "Modular Kitchen", "Plywood Work", "Wood Polishing"],
    bio: "Custom door frames, modular kitchen cabinets, and termite-resistant plywood fittings.",
    portfolioImage: "/demo/carpentry-work.svg",
    portfolioTitle: "Custom Modular Kitchen Cabinetry",
  },
  {
    email: "mahesh.more@kaamsetu.demo",
    fullName: "Mahesh More",
    phone: "9823011004",
    occupation: "Plumber",
    experienceYears: 7,
    city: "Talegaon",
    area: "Station Road",
    pincode: "410507",
    available: true,
    preferredWorkType: "daily",
    verificationStatus: "verified",
    skills: ["CPVC/UPVC Piping", "Bathroom Fittings", "Leak Repair", "Tank Installation"],
    bio: "Reliable CPVC/UPVC plumbing, concealed bathroom diverters, and overhead water tank piping.",
    portfolioImage: "/demo/plumbing-work.svg",
    portfolioTitle: "Concealed CPVC Bathroom Piping",
  },
  {
    email: "sunita.pawar@kaamsetu.demo",
    fullName: "Sunita Pawar",
    phone: "9823011005",
    occupation: "Painter",
    experienceYears: 8,
    city: "Pune",
    area: "Hadapsar",
    pincode: "411028",
    available: true,
    preferredWorkType: "contract",
    verificationStatus: "verified",
    skills: ["Interior Emulsion", "Wall Putty", "Texture Finish", "Exterior Weatherproof"],
    bio: "Clean interior wall putty, washable emulsion finishes, and accent wall textures for homes.",
    portfolioImage: "/demo/masonry-work.svg",
    portfolioTitle: "2BHK Interior Putty & Emulsion Paint",
  },
  {
    email: "amit.kumar@kaamsetu.demo",
    fullName: "Amit Kumar",
    phone: "9823011006",
    occupation: "Welder",
    experienceYears: 10,
    city: "Pune",
    area: "Bhosari MIDC",
    pincode: "411026",
    available: false,
    preferredWorkType: "project",
    verificationStatus: "verified",
    skills: ["Arc Welding", "MS Gate & Grill", "Roofing Shed", "Railing Fabrication"],
    bio: "MS safety grills, balcony railings, and industrial shed fabrication with rust-proof primer.",
    portfolioImage: "/demo/electrical-work.svg",
    portfolioTitle: "MS Balcony Safety Grill Fabrication",
  },
  {
    email: "rajesh.yadav@kaamsetu.demo",
    fullName: "Rajesh Yadav",
    phone: "9823011007",
    occupation: "Labourer",
    experienceYears: 4,
    city: "Solapur",
    area: "Akkalkot Road",
    pincode: "413006",
    available: true,
    preferredWorkType: "daily",
    verificationStatus: "pending",
    skills: ["Site Loading", "Concrete Mixing", "Material Handling", "Site Cleanup"],
    bio: "Dependable construction site helper experienced in concrete mixing and material logistics.",
    portfolioImage: "/demo/masonry-work.svg",
    portfolioTitle: "Residential Site Foundation Support",
  },
  {
    email: "vijay.kamble@kaamsetu.demo",
    fullName: "Vijay Kamble",
    phone: "9823011008",
    occupation: "Carpenter",
    experienceYears: 6,
    city: "Talegaon",
    area: "Dabhade",
    pincode: "410506",
    available: true,
    preferredWorkType: "daily",
    verificationStatus: "pending",
    skills: ["Door Fitting", "Repair", "Plywood Work"],
    bio: "Woodwork repair, window frames, and hinge/lock installations.",
    portfolioImage: "/demo/carpentry-work.svg",
    portfolioTitle: "Teak Main Door Frame Fitting",
  },
  {
    email: "ashok.chavan@kaamsetu.demo",
    fullName: "Ashok Chavan",
    phone: "9823011009",
    occupation: "Mason",
    experienceYears: 12,
    city: "Pimpri",
    area: "Chinchwad",
    pincode: "411019",
    available: false,
    preferredWorkType: "contract",
    verificationStatus: "verified",
    skills: ["Brickwork", "RCC Slab", "Plastering"],
    bio: "Experienced structural mason for compound walls, brickwork, and exterior plastering.",
    portfolioImage: "/demo/masonry-work.svg",
    portfolioTitle: "Compound Wall Brickwork & Plaster",
  },
  {
    email: "pooja.shinde@kaamsetu.demo",
    fullName: "Pooja Shinde",
    phone: "9823011010",
    occupation: "Electrician",
    experienceYears: 5,
    city: "Pune",
    area: "Wakad",
    pincode: "411057",
    available: true,
    preferredWorkType: "daily",
    verificationStatus: "verified",
    skills: ["LED Fixtures", "House Wiring", "Inverter Setup"],
    bio: "Appliance installation, smart switchboards, LED false-ceiling wiring, and safety checks.",
    portfolioImage: "/demo/electrical-work.svg",
    portfolioTitle: "False Ceiling LED & Switchboard Wiring",
  },
  {
    email: "nitin.pawar@kaamsetu.demo",
    fullName: "Nitin Pawar",
    phone: "9823011011",
    occupation: "Plumber",
    experienceYears: 9,
    city: "Solapur",
    area: "Saat Rasta",
    pincode: "413001",
    available: true,
    preferredWorkType: "contract",
    verificationStatus: "pending",
    skills: ["Motor Pump", "Leak Repair", "Tank Installation"],
    bio: "Borewell motor pump connections, solar water heater plumbing, and leak detection.",
    portfolioImage: "/demo/plumbing-work.svg",
    portfolioTitle: "Solar Heater & Terrace Tank Piping",
  },
  {
    email: "rahul.more@kaamsetu.demo",
    fullName: "Rahul More",
    phone: "9823011012",
    occupation: "Furniture craftsman",
    experienceYears: 14,
    city: "Pune",
    area: "Aundh",
    pincode: "411007",
    available: true,
    preferredWorkType: "project",
    verificationStatus: "verified",
    skills: ["Wardrobe Design", "Custom Bed & Sofa", "Veneer & Laminate", "Office Desk"],
    bio: "Bespoke wardrobes, storage beds, and laminated study units crafted to millimeter precision.",
    portfolioImage: "/demo/carpentry-work.svg",
    portfolioTitle: "Sliding Wardrobe with Matte Laminate",
  },
];

async function getOrCreateUser(params: {
  email: string;
  password: string;
  fullName: string;
  phone: string;
  role: "worker" | "customer" | "admin";
}): Promise<string> {
  const { data: listData } = await admin.auth.admin.listUsers({ perPage: 200 });
  const existing = listData?.users?.find(
    (u) => u.email?.toLowerCase() === params.email.toLowerCase()
  );

  if (existing) {
    await admin
      .from("profiles")
      .update({
        full_name: params.fullName,
        phone: params.phone,
        role: params.role,
      })
      .eq("id", existing.id);
    return existing.id;
  }

  const { data, error } = await admin.auth.admin.createUser({
    email: params.email,
    password: params.password,
    email_confirm: true,
    user_metadata: {
      full_name: params.fullName,
      phone: params.phone,
      role: params.role === "admin" ? "customer" : params.role,
      preferred_language: "en",
    },
  });

  if (error || !data.user) {
    throw new Error(`Failed creating user ${params.email}: ${error?.message}`);
  }

  if (params.role === "admin") {
    await admin
      .from("profiles")
      .update({ role: "admin" })
      .eq("id", data.user.id);
  }

  return data.user.id;
}

async function main() {
  console.log("Seeding KAAM-SETU demo database...");

  // 1. Admin & Customer demo accounts
  const adminId = await getOrCreateUser({
    email: "admin@kaamsetu.demo",
    password: "KaamSetuAdmin@2026",
    fullName: "KAAM-SETU Admin",
    phone: "9800000001",
    role: "admin",
  });

  const customerId = await getOrCreateUser({
    email: "anjali.customer@kaamsetu.demo",
    password: "KaamSetu@2026",
    fullName: "Anjali Deshmukh",
    phone: "9823099001",
    role: "customer",
  });

  console.log("Admin & Customer ready:", { adminId, customerId });

  // 2. Seed 12 Workers + skills + portfolio
  const seededWorkers: Array<{ id: string; userId: string; name: string; trade: string }> = [];

  for (const w of DEMO_WORKERS) {
    const userId = await getOrCreateUser({
      email: w.email,
      password: "KaamSetu@2026",
      fullName: w.fullName,
      phone: w.phone,
      role: "worker",
    });

    const { data: existingWorker } = await admin
      .from("workers")
      .select("id, worker_code")
      .eq("user_id", userId)
      .maybeSingle();

    let workerId = existingWorker?.id;

    if (!workerId) {
      const { data: inserted, error } = await admin
        .from("workers")
        .insert({
          user_id: userId,
          display_name: w.fullName,
          occupation: w.occupation,
          experience_years: w.experienceYears,
          city: w.city,
          area: w.area,
          pincode: w.pincode,
          available: w.available,
          preferred_work_type: w.preferredWorkType,
          verification_status: w.verificationStatus,
          verified_at:
            w.verificationStatus === "verified" ? new Date().toISOString() : null,
          bio: w.bio,
        })
        .select("id, worker_code")
        .single();

      if (error) throw error;
      workerId = inserted.id;
      console.log(`Created worker ${w.fullName} -> ${inserted.worker_code}`);
    }

    // Skills
    await admin.from("worker_skills").delete().eq("worker_id", workerId);
    await admin.from("worker_skills").insert(
      w.skills.map((skillName) => ({
        worker_id: workerId,
        skill_name: skillName,
        proficiency: "expert",
      }))
    );

    // Portfolio item if none exists
    const { count: pfCount } = await admin
      .from("portfolio_items")
      .select("*", { count: "exact", head: true })
      .eq("worker_id", workerId);

    if ((pfCount ?? 0) === 0) {
      await admin.from("portfolio_items").insert({
        worker_id: workerId,
        category: w.occupation,
        title: w.portfolioTitle,
        description: w.bio,
        image_url: w.portfolioImage,
      });
    }

    seededWorkers.push({
      id: workerId,
      userId,
      name: w.fullName,
      trade: w.occupation,
    });
  }

  // 3. Seed 5+ Demo Jobs & Completed Reviews
  const { count: existingJobsCount } = await admin
    .from("jobs")
    .select("*", { count: "exact", head: true })
    .eq("customer_id", customerId);

  if ((existingJobsCount ?? 0) === 0) {
    const sampleJobs = [
      {
        title: "Bathroom Tile Laying & Waterproofing",
        description:
          "Need an experienced mason for anti-skid floor tiles and chemical waterproofing in 2 bathrooms.",
        trade: "Mason",
        required_skills: ["Tile Laying", "Waterproofing", "Plastering"],
        location: "Solapur",
        pincode: "413004",
        budget_min: 6000,
        budget_max: 9500,
        duration: "4 days",
        status: "completed",
      },
      {
        title: "3BHK MCB Panel Upgrade & Inverter Wiring",
        description:
          "Install new 8-way MCB distribution box and connect 1.5kVA home inverter.",
        trade: "Electrician",
        required_skills: ["MCB & Panel", "Inverter Setup", "House Wiring"],
        location: "Pune",
        pincode: "411038",
        budget_min: 3000,
        budget_max: 4500,
        duration: "2 days",
        status: "completed",
      },
      {
        title: "Modular Kitchen Loft Cabinets",
        description:
          "Fabricate and install waterproof marine plywood overhead cabinets in kitchen.",
        trade: "Carpenter",
        required_skills: ["Modular Kitchen", "Plywood Work"],
        location: "Pimpri",
        pincode: "411017",
        budget_min: 14000,
        budget_max: 20000,
        duration: "6 days",
        status: "open",
      },
      {
        title: "Terrace Water Tank & CPVC Line Replacement",
        description:
          "Replace old rusted GI pipe with 1-inch CPVC line and install 1000L overhead tank.",
        trade: "Plumber",
        required_skills: ["CPVC/UPVC Piping", "Tank Installation"],
        location: "Talegaon",
        pincode: "410507",
        budget_min: 3500,
        budget_max: 5500,
        duration: "2 days",
        status: "open",
      },
      {
        title: "2BHK Interior Repainting & Wall Putty",
        description:
          "Two coats of acrylic wall putty and washable interior emulsion across living room and 2 bedrooms.",
        trade: "Painter",
        required_skills: ["Interior Emulsion", "Wall Putty"],
        location: "Pune",
        pincode: "411028",
        budget_min: 12000,
        budget_max: 18000,
        duration: "5 days",
        status: "open",
      },
    ];

    for (let i = 0; i < sampleJobs.length; i += 1) {
      const jobData = sampleJobs[i];
      const { data: job, error: jobErr } = await admin
        .from("jobs")
        .insert({
          customer_id: customerId,
          ...jobData,
        })
        .select("*")
        .single();

      if (jobErr) throw jobErr;

      // Attach completed application + verified review to first two jobs
      if (jobData.status === "completed" && seededWorkers[i]) {
        const w = seededWorkers[i];
        await admin.from("applications").insert({
          job_id: job.id,
          worker_id: w.id,
          message: "Completed similar residential projects with 100% waterproofing warranty.",
          status: "completed",
        });

        await admin.from("reviews").insert({
          job_id: job.id,
          worker_id: w.id,
          customer_id: customerId,
          rating: 5,
          comment:
            i === 0
              ? "Ramesh finished the tile alignment and waterproofing neatly within 4 days. Highly trustworthy."
              : "Suresh neatly labeled every MCB circuit and tested the inverter load thoroughly.",
        });
      }
    }
    console.log("Seeded 5 demo jobs + verified completion reviews.");
  }

  console.log("KAAM-SETU seed complete!");
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});

