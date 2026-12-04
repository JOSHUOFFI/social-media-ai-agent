"use server";

import { redirect } from "next/navigation";
import { db } from "@/db";
import { campaigns } from "@/db/schema";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { CAMPAIGN_ICONS, CUSTOM_ICON_MAX_CHARS } from "@/lib/campaigns/constants";
import { getCampaignForUser } from "@/lib/campaigns/data";
import { listOfficeImages } from "@/lib/campaigns/offices";

export type CampaignActionState = { error?: string };

function isCustomIcon(value: string) {
  return value.length <= CUSTOM_ICON_MAX_CHARS &&
    /^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
}

export async function createCampaign(
  _state: CampaignActionState,
  formData: FormData,
): Promise<CampaignActionState> {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/sign-in");

  const existingCampaign = await getCampaignForUser(user.id);
  if (existingCampaign) redirect("/dashboard");

  const name = String(formData.get("name") ?? "").trim();
  const icon = String(formData.get("icon") ?? "");
  const officeImage = String(formData.get("officeImage") ?? "");
  const offices = await listOfficeImages();

  if (name.length < 2 || name.length > 60) {
    return { error: "Campaign names must be between 2 and 60 characters." };
  }

  if (!CAMPAIGN_ICONS.includes(icon as (typeof CAMPAIGN_ICONS)[number]) && !isCustomIcon(icon)) {
    return { error: "Choose one of the campaign icons or upload a valid image." };
  }

  if (!offices.some((office) => office.src === officeImage)) {
    return { error: "Choose an AI agent office before creating your campaign." };
  }

  let created: { id: string }[];
  try {
    created = await db
      .insert(campaigns)
      .values({ userId: user.id, name, icon, officeImage })
      .onConflictDoNothing({ target: campaigns.userId })
      .returning({ id: campaigns.id });
  } catch {
    return { error: "We couldn't create your campaign. Please try again." };
  }

  if (created.length === 0) redirect("/dashboard");
  redirect("/dashboard");
}
