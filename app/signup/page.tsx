"use client"
import { useState, FormEvent } from "react";
import { SignupForm } from "@/components/signup-form"
import { GalleryVerticalEndIcon } from "lucide-react"
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
interface RegisterForm {
  username: string;
  email: string;
  password: string;
  date: string;
  address: string;
  postcode: string;
  city: string;
  country: string;
}

const COUNTRIES = [
  { code: "FR", name: "France" },
  { code: "DE", name: "Germany" },
  { code: "IT", name: "Italy" },
  { code: "ES", name: "Spain" },
  { code: "GB", name: "United Kingdom" },
  { code: "US", name: "United States" },
  { code: "CA", name: "Canada" },
  { code: "AU", name: "Australia" },
  { code: "JP", name: "Japan" },
  { code: "CN", name: "China" },
  { code: "IN", name: "India" },
  { code: "BR", name: "Brazil" },
  { code: "MX", name: "Mexico" },
  { code: "NL", name: "Netherlands" },
  { code: "BE", name: "Belgium" },
  { code: "CH", name: "Switzerland" },
  { code: "SE", name: "Sweden" },
  { code: "NO", name: "Norway" },
  { code: "DK", name: "Denmark" },
  { code: "PL", name: "Poland" },
];
export default function SignupPage() {
  const [form, setForm] = useState<RegisterForm>({
    username: "",
    email: "",
    password: "",
    date: "",
    address: "",
    postcode: "",
    city: "",
    country: "",
   });
   const [error, setError] = useState<string | null>(null);

   const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
     const { name, value } = e.target;
     setForm({ ...form, [name]: value });
   };

   const handleCountryChange = (value: string) => {
     setForm({ ...form, country: value });
   };



   const handleSubmit = async (e: FormEvent) => {
     e.preventDefault();
     setError(null);
     try {
       const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/register`, {
         method: "POST",
         headers: {
           "Content-Type": "application/json",
         },
         body: JSON.stringify({
           username: form.username,
           email: form.email,
           password: form.password,
           confirmPassword: form.password,
           birthdate: form.date,
           address: form.address,
           postalCode: form.postcode,
           city: form.city,
         }),
         credentials: "include" 
       });
       if (!res.ok) {
         const data = await res.json().catch(() => null);
         throw new Error(data?.message ?? "Failed to sign up");
       }
       window.location.href = "/login";
     }
       catch (error) {
         console.error(error);
         setError(error instanceof Error ? error.message : "Failed to sign up");
       }
     }
 
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <a href="#" className="flex items-center gap-2 font-medium">
            <div className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <GalleryVerticalEndIcon className="size-4" />
            </div>
            SouflyHub.dev
          </a>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <h1 className="text-2xl font-bold text-center">Sign Up</h1>
            <p className="text-sm text-balance text-muted-foreground text-center mb-4">
              Create your account by entering your email and password below
            </p>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input type="text" name="username" value={form.username} onChange={handleChange} placeholder="Username" required />
            <Input type="email" name="email" value={form.email} onChange={handleChange} placeholder="Email" required />
            <Input type="password" name="password" value={form.password} onChange={handleChange} placeholder="Password" required />
            <Input type="date" name="date" value={form.date} onChange={handleChange} placeholder="Date of Birth" required />
            <Input type="text" name="address" value={form.address} onChange={handleChange} placeholder="Address" required />

            <div className="grid grid-cols-2 gap-3">
              <Select value={form.country} onValueChange={handleCountryChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Country" />
                </SelectTrigger>
                <SelectContent>
                  {COUNTRIES.map((country) => (
                    <SelectItem key={country.code} value={country.code}>
                      {country.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                type="text"
                name="postcode"
                value={form.postcode}
                onChange={handleChange}
                placeholder="Post Code"
                required
              />
            </div>

            <Input
              type="text"
              name="city"
              value={form.city}
              onChange={handleChange}
              placeholder="City"
              required
            />
            <Button type="submit">Sign Up</Button>
            {error && <p className="text-red-500">{error}</p>}
            </form>
          </div>
        </div>
        <div className="flex justify-center gap-2 md:justify-start">
          <p className="text-sm text-balance text-muted-foreground">
            Already have an account?{" "}
            <a href="/login" className="underline underline-offset-4">
              Login
            </a>
          </p>
        </div>
      </div>
      <div className="relative hidden bg-muted lg:block">
        <img
          src="https://assets.souflyhub.dev/images/upload/souflydev.webp"
          alt="Image"
          className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
        />
      </div>
    </div>
  )
}
