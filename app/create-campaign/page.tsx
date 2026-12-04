import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { getCampaignForUser } from "@/lib/campaigns/data";
import { listOfficeImages } from "@/lib/campaigns/offices";
import { CreateCampaignWizard } from "@/components/campaign/create-campaign-wizard";

export default async function CreateCampaignPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/sign-in");

  const campaign = await getCampaignForUser(user.id);
  if (campaign) redirect("/dashboard");

  const offices = await listOfficeImages();

  return <CreateCampaignWizard offices={offices} />;
}
