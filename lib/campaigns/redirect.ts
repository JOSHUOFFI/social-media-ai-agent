import { redirect } from "next/navigation";
import { getCampaignForUser } from "@/lib/campaigns/data";

export async function redirectAfterAuthentication(userId: string): Promise<never> {
  const campaign = await getCampaignForUser(userId);
  redirect(campaign ? "/dashboard" : "/create-campaign");
}
