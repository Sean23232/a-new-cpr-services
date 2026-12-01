import AuthCard from "@/components/AuthCard";
import { redirect } from "next/navigation";
export const metadata = { title: "Student Sign In | ANEW CPR Services" };
export default function Page() { return <AuthCard mode="register" />; }
