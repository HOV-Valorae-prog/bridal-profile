import PayClient from "@/components/PayClient";
export const metadata = { title: "Complete your payment — Your Bridal Profile", robots: { index: false } };
export default async function PayPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ k?: string }> }) {
  const { id } = await params;
  const { k } = await searchParams;
  return <PayClient id={id} token={k ?? ""} />;
}
