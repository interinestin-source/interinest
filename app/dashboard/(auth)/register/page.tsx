"use client";

import React, { FormEvent, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { auth, db, storage } from "@/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import {
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { FirebaseError } from "firebase/app";

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const [projectImages, setProjectImages] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const MAX_FILES = 5;
  const MIN_FILES = 2;
  const MAX_SIZE = 10 * 1024 * 1024;

  const addFiles = (files: FileList | null) => {
    if (!files) return;
    setFileError(null);
    let next = [...projectImages];
    for (const f of Array.from(files)) {
      if (next.length >= MAX_FILES) break;
      if (!f.type.startsWith("image/")) {
        const message = "Only image files are allowed.";
        setFileError(message);
        toast.error(message);
        continue;
      }
      if (f.size > MAX_SIZE) {
        const message = `"${f.name}" exceeds 10 MB.`;
        setFileError(message);
        toast.error(message);
        continue;
      }
      const dup = next.some(
        (e) => e.name === f.name && e.size === f.size && e.lastModified === f.lastModified
      );
      if (!dup) next.push(f);
    }
    setProjectImages(next);
  };

  const removeFile = (idx: number) => {
    setProjectImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const uploadImages = async (uid: string) => {
    const urls: string[] = [];
    for (const file of projectImages) {
      const path = `designers/${uid}/${crypto.randomUUID()}-${file.name}`;
      const storageRef = ref(storage, path);
      const metadata = { contentType: file.type || "image/*", cacheControl: "public,max-age=3600" };
      await uploadBytes(storageRef, file, metadata);
      const url = await getDownloadURL(storageRef);
      urls.push(url);
    }
    return urls;
  };

  const getRegistrationErrorMessage = (error: unknown) => {
    if (error instanceof FirebaseError) {
      switch (error.code) {
        case "auth/email-already-in-use":
          return "This email is already registered. Try logging in instead.";
        case "auth/invalid-email":
          return "Please enter a valid email address.";
        case "auth/weak-password":
          return "Password is too weak. Use at least 6 characters.";
        case "auth/operation-not-allowed":
          return "Email/password sign-up is currently disabled.";
        default:
          return "Registration failed. Please try again.";
      }
    }
    return "Registration failed. Please try again.";
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setFileError(null);
    const form = e.currentTarget;

    try {
      if (projectImages.length < MIN_FILES || projectImages.length > MAX_FILES) {
        const message = "Please upload 2–5 images (max 10 MB each).";
        setFileError(message);
        toast.error(message);
        setLoading(false);
        return;
      }

      const data = new FormData(form);
      const email = String(data.get("email") || "").trim();
      const password = String(data.get("password") || "");
      const phone = String(data.get("phone") || "").trim();

      const phoneQuery = query(
        collection(db, "interinestUsers"),
        where("phone", "==", phone)
      );
      const phoneSnapshot = await getDocs(phoneQuery);
      if (!phoneSnapshot.empty) {
        toast.error("This phone number is already registered.");
        setLoading(false);
        return;
      }

      const cred = await createUserWithEmailAndPassword(auth, email, password);
      const uid = cred.user.uid;
      const imageUrls = await uploadImages(uid);

      const services = data.getAll("services").map(String);
      const styles = data.getAll("styles").map(String);
      const docData = {
        email,
        fullName: (data.get("fullName") || "") as string,
        phone,
        city: (data.get("city") || "") as string,
        role: "designer",
        experience: (data.get("experience") || "") as string,
        services,
        budgetRange: (data.get("budgetRange") || "") as string,
        portfolio: (data.get("portfolio") || "") as string,
        instagram: (data.get("instagram") || "") as string,
        website: (data.get("website") || "") as string,
        styles,
        leadsPreference: (data.get("leadsPreference") || "") as string,
        notes: (data.get("notes") || "") as string,
        imageUrls,
        createdAt: serverTimestamp(),
      };

      await setDoc(doc(db, "interinestUsers", uid), docData);

      const token = await cred.user.getIdToken();
      const maxAge = 3 * 24 * 60 * 60;
      const secureFlag = window.location.protocol === "https:" ? "; secure" : "";
      document.cookie = `authToken=${token}; path=/; max-age=${maxAge}; samesite=lax${secureFlag}`;
      document.cookie = `role=designer; path=/; max-age=${maxAge}; samesite=lax${secureFlag}`;
      document.cookie = `uid=${uid}; path=/; max-age=${maxAge}; samesite=lax${secureFlag}`;

      form?.reset();
      setProjectImages([]);
      setFileError(null);
      setLoading(false);
      toast.success("Registration submitted successfully.");
      router.push("/dashboard/designer-dashboard");
    } catch (err) {
      console.error(err);
      setLoading(false);
      toast.error(getRegistrationErrorMessage(err));
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#f8f4ec]">

      {/* Left brand / visual panel — sticky, never scrolls */}
      <div
        className="relative hidden h-screen w-1/2 flex-shrink-0 flex-col justify-between overflow-hidden border-r border-[#e2d6c3] text-[#f8f4ec] lg:flex"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1600&q=80&auto=format&fit=crop')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0">
          <div className="h-full w-full bg-black/55" />
          <div className="pointer-events-none absolute inset-0 opacity-40">
            <div className="absolute -left-10 top-10 h-64 w-64 rounded-full bg-white/25 blur-3xl" />
            <div className="absolute -right-16 bottom-0 h-72 w-72 rounded-full bg-amber-100/40 blur-3xl" />
          </div>
        </div>

        <header className="relative z-10 flex items-center gap-2 px-10 pt-9">
          <Link href="/">
            <div style={{ background: "rgba(255,255,255,0.92)", borderRadius: 12, padding: "6px 16px" }}>
              <Image
                width={160}
                height={50}
                src="/images/logo-interinest.png"
                alt="Interinest"
                className="object-contain"
                style={{ mixBlendMode: "multiply" }}
              />
            </div>
          </Link>
        </header>

        <main className="relative z-10 px-10 pb-16 pt-6">
          <div className="max-w-xl rounded-3xl bg-black/55 p-6 backdrop-blur-md sm:p-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#f8f4ec]/80">
              Designer Registration
            </p>
            <h1 className="mt-3 text-3xl font-semibold leading-tight">
              Join the Interinest
              <br />
              Designer Network
            </h1>
            <p className="mt-3 text-sm text-[#f8f4ec]/85">
              Share a few details about your practice so we can match you with the right homeowners and projects across India.
            </p>
            <div className="mt-6 space-y-2.5 text-sm text-[#f8f4ec]/90">
              {[
                "Get real client inquiries",
                "Showcase your portfolio",
                "Get discovered in your city",
                "Build your design brand",
              ].map((point) => (
                <div key={point} className="flex items-center gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/20 text-[11px] font-bold text-white">
                    ✔
                  </span>
                  <span className="text-sm font-medium text-[#fefbf7]">{point}</span>
                </div>
              ))}
            </div>
          </div>
        </main>

        <footer className="relative z-10 px-10 pb-9 text-[11px] text-[#f8f4ec]/80">
          © {new Date().getFullYear()} Interinest — Interior Designers Marketplace India
        </footer>
      </div>

      {/* Right form panel — scrolls independently */}
      <div className="h-screen w-full overflow-y-auto lg:w-1/2">
        <div className="flex min-h-full items-center justify-center px-4 py-8 sm:px-8">
        <div className="w-full max-w-xl rounded-3xl border border-[#e2d6c3] bg-white/90 p-6 shadow-sm backdrop-blur sm:p-8">

          <div className="mb-6 space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9b8c77]">Join Interinest</p>
            <h2 className="text-xl font-semibold text-slate-900">Tell us about your design practice</h2>
            <p className="text-xs text-slate-500">
              This helps us understand your studio and share relevant client leads. Already registered?{" "}
              <Link href="/dashboard/login" className="font-medium text-[#7593b4] hover:underline">
                Log in
              </Link>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-7 text-sm text-slate-900">

            {/* About you */}
            <section className="space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7593b4]">About you</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email *</Label>
                  <Input id="email" name="email" type="email" required className="h-10 rounded-xl border-[#e2d6c3] bg-[#fdf9f2] text-sm focus-visible:ring-[#7593b4]" placeholder="you@studio-name.com" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="fullName">Full Name *</Label>
                  <Input id="fullName" name="fullName" required className="h-10 rounded-xl border-[#e2d6c3] bg-[#fdf9f2] text-sm focus-visible:ring-[#7593b4]" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="phone">Phone Number (WhatsApp preferred) *</Label>
                  <Input id="phone" name="phone" required className="h-10 rounded-xl border-[#e2d6c3] bg-[#fdf9f2] text-sm focus-visible:ring-[#7593b4]" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="city">City you are based in *</Label>
                  <Input id="city" name="city" required className="h-10 rounded-xl border-[#e2d6c3] bg-[#fdf9f2] text-sm focus-visible:ring-[#7593b4]" />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="password">Password *</Label>
                  <div className="relative">
                    <Input id="password" name="password" type={showPassword ? "text" : "password"} required className="h-10 rounded-xl border-[#e2d6c3] bg-[#fdf9f2] pr-10 text-sm focus-visible:ring-[#7593b4]" placeholder="Enter a secure password" />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                        </svg>
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Are you a: *</Label>
                  <Select name="role" required>
                    <SelectTrigger className="h-10 rounded-xl border-[#e2d6c3] bg-[#fdf9f2] text-xs sm:text-sm">
                      <SelectValue placeholder="Select your role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="solo">Solo Interior Designer</SelectItem>
                      <SelectItem value="studio">Design Studio / Firm</SelectItem>
                      <SelectItem value="student">Interior Design Student / Fresher</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </section>

            {/* Experience & services */}
            <section className="space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7593b4]">Experience & services</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Years of Experience *</Label>
                  <Select name="experience" required>
                    <SelectTrigger className="h-10 rounded-xl border-[#e2d6c3] bg-[#fdf9f2] text-xs sm:text-sm">
                      <SelectValue placeholder="Select experience" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0-1">0–1 years</SelectItem>
                      <SelectItem value="1-3">1–3 years</SelectItem>
                      <SelectItem value="3-5">3–5 years</SelectItem>
                      <SelectItem value="5+">5+ years</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Services You Offer *</Label>
                  <div className="space-y-2 rounded-2xl border border-[#e2d6c3] bg-[#fdf9f2] px-4 py-3">
                    {["Full Home Interior Design","Kitchen Design","Living Room / Bedroom Styling","Commercial / Office Interiors","Cafe / Restaurant Interiors","Consultation Only"].map((opt) => (
                      <label key={opt} className="flex cursor-pointer items-center gap-2 text-sm">
                        <input type="checkbox" name="services" value={opt} className="h-3.5 w-3.5 accent-[#7593b4]" />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Typical Project Budget Range *</Label>
                <Select name="budgetRange" required>
                  <SelectTrigger className="h-10 rounded-xl border-[#e2d6c3] bg-[#fdf9f2] text-xs sm:text-sm">
                    <SelectValue placeholder="Select budget range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="below1">Below ₹1 Lakhs</SelectItem>
                    <SelectItem value="under5">Under ₹5 Lakhs</SelectItem>
                    <SelectItem value="5-10">₹5–10 Lakhs</SelectItem>
                    <SelectItem value="10-20">₹10–20 Lakhs</SelectItem>
                    <SelectItem value="20+">₹20 Lakhs+</SelectItem>
                    <SelectItem value="depends">Depends on project</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </section>

            {/* Online presence */}
            <section className="space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7593b4]">Online presence</h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="portfolio">Portfolio Link (if any)</Label>
                  <Input id="portfolio" name="portfolio" placeholder="Website / Behance / PDF link" className="h-10 rounded-xl border-[#e2d6c3] bg-[#fdf9f2] text-sm focus-visible:ring-[#7593b4]" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="instagram">Instagram Handle</Label>
                  <Input id="instagram" name="instagram" placeholder="@yourstudio" className="h-10 rounded-xl border-[#e2d6c3] bg-[#fdf9f2] text-sm focus-visible:ring-[#7593b4]" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="website">Website (if any)</Label>
                  <Input id="website" name="website" className="h-10 rounded-xl border-[#e2d6c3] bg-[#fdf9f2] text-sm focus-visible:ring-[#7593b4]" />
                </div>
              </div>
            </section>

            {/* Style & leads */}
            <section className="space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7593b4]">Style & leads</h3>
              <div className="space-y-2">
                <Label>Design Styles You Specialize In *</Label>
                <div className="space-y-2 rounded-2xl border border-[#e2d6c3] bg-[#fdf9f2] px-4 py-3">
                  {["Modern","Minimalist","Contemporary","Traditional","Industrial","Budget Homes","Luxury Spaces"].map((opt) => (
                    <label key={opt} className="flex cursor-pointer items-center gap-2 text-sm">
                      <input type="checkbox" name="styles" value={opt} className="h-3.5 w-3.5 accent-[#7593b4]" />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Are you open to receiving client leads from Interinest? *</Label>
                <Select name="leadsPreference" required>
                  <SelectTrigger className="h-10 rounded-xl border-[#e2d6c3] bg-[#fdf9f2] text-xs sm:text-sm">
                    <SelectValue placeholder="Select an option" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="yes">Yes</SelectItem>
                    <SelectItem value="yes-selectively">Yes, but selectively</SelectItem>
                    <SelectItem value="not-now">Not right now</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="notes">Anything you&apos;d like us to know?</Label>
                <Textarea id="notes" name="notes" rows={4} className="rounded-2xl border-[#e2d6c3] bg-[#fdf9f2] text-sm focus-visible:ring-[#7593b4]" />
              </div>
            </section>

            {/* Project images */}
            <section className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7593b4]">Project images</h3>
              <div className="rounded-2xl border border-[#e2d6c3] bg-[#fdf9f2] p-4">
                <div className="flex items-baseline justify-between">
                  <Label className="text-slate-800">Upload 2–5 Project Images <span className="text-rose-600">*</span></Label>
                  <span className="text-[11px] text-slate-500">Max 10 MB per file</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {projectImages.map((file, idx) => (
                    <div key={file.name + idx} className="group inline-flex items-center gap-2 rounded-xl border border-[#e2d6c3] bg-white px-3 py-1.5 text-xs shadow-sm">
                      <span className="inline-block h-4 w-4 rounded-sm bg-[#e7eef6]" />
                      <span className="max-w-[180px] truncate">{file.name}</span>
                      <button type="button" aria-label={`Remove ${file.name}`} onClick={() => removeFile(idx)} className="ml-1 rounded-md px-1.5 py-0.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700">×</button>
                    </div>
                  ))}
                </div>
                <div className="mt-3">
                  <input ref={fileInputRef} type="file" multiple accept="image/*" className="hidden" onChange={(e) => { addFiles(e.currentTarget.files); e.currentTarget.value = ""; }} />
                  <button type="button" onClick={() => fileInputRef.current?.click()} disabled={projectImages.length >= MAX_FILES} className="inline-flex items-center gap-2 rounded-xl border border-[#e2d6c3] bg-white px-3 py-2 text-sm text-slate-700 hover:bg-[#f3eee6] disabled:cursor-not-allowed disabled:opacity-60">
                    <span className="inline-block h-4 w-4 rounded-sm bg-[#e7eef6]" />
                    Add file
                  </button>
                  {fileError && <p className="mt-2 text-xs text-rose-600">{fileError}</p>}
                </div>
              </div>
            </section>

            {/* Consent */}
            <section className="space-y-3 border-t border-[#efe3d3] pt-4">
              <label className="flex cursor-pointer items-start gap-2 text-xs text-slate-600">
                <input type="checkbox" name="consent" required className="mt-0.5 h-3.5 w-3.5 accent-[#7593b4]" />
                <span>
                  I confirm that the information shared is accurate and I agree to Interinest&apos;s onboarding and communication process.
                </span>
              </label>
            </section>

            <Button
              type="submit"
              disabled={loading}
              className="mt-1 h-10 w-full rounded-xl bg-[#7593b4] text-xs font-medium tracking-wide text-[#f8f4ec] shadow-sm hover:bg-[#607da0]"
            >
              {loading ? "Submitting…" : "Submit application"}
            </Button>

            <p className="text-center text-[11px] text-slate-500">
              Already have an account?{" "}
              <Link href="/dashboard/login" className="font-medium text-[#7593b4] hover:underline">
                Log in
              </Link>
            </p>
          </form>

          <p className="mt-6 text-[11px] leading-relaxed text-slate-500">
            By continuing, you agree to Interinest&apos;s{" "}
            <Link href="/terms" target="_blank" className="font-medium text-[#7593b4] hover:underline">Terms</Link>{" "}
            and{" "}
            <Link href="/privacy" target="_blank" className="font-medium text-[#7593b4] hover:underline">Privacy Policy</Link>.
          </p>
        </div>
        </div>
      </div>
    </div>
  );
}
