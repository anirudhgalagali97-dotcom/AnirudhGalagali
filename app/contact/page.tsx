import type { Metadata } from "next";
import ContactPage from "@/components/contact-page";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Let's discuss your project: websites, custom applications, AI/RAG tools and business automation with Anirudh Galagali.",
};

export default function Page() {
  return <ContactPage direct={Boolean(process.env.RESEND_API_KEY)} />;
}
