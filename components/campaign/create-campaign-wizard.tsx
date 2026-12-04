"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useState, type ChangeEvent } from "react";
import { createCampaign, type CampaignActionState } from "@/app/actions/campaign";
import { CAMPAIGN_ICONS } from "@/lib/campaigns/constants";
import type { OfficeImage } from "@/lib/campaigns/offices";

const initialState: CampaignActionState = {};
const iconNames = ["Spark", "Bloom", "Orbit", "Sunrise", "Star", "Studio", "Shine", "Vision"];

async function compressImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Choose an image file.");
  if (file.size > 8 * 1024 * 1024) throw new Error("Choose an image smaller than 8 MB.");

  const bitmap = await createImageBitmap(file);
  if (bitmap.width > 8192 || bitmap.height > 8192) {
    bitmap.close();
    throw new Error("Choose an image with dimensions smaller than 8192 by 8192 pixels.");
  }
  let scale = Math.min(1, 512 / Math.max(bitmap.width, bitmap.height));
  let blob: Blob | null = null;

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("This image couldn't be prepared. Try another file.");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.78));
    if (blob && blob.size <= 220 * 1024) break;
    scale *= 0.78;
  }
  bitmap.close();

  if (!blob || blob.size > 220 * 1024) throw new Error("This image is too detailed to use. Try a smaller icon.");

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("This image couldn't be read. Try another file."));
    reader.readAsDataURL(blob);
  });
}

export function CreateCampaignWizard({ offices }: { offices: OfficeImage[] }) {
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState<string>(CAMPAIGN_ICONS[0]);
  const [uploadedName, setUploadedName] = useState("");
  const [selectedOffice, setSelectedOffice] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [state, action, pending] = useActionState(createCampaign, initialState);

  async function handleIconUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;

    try {
      const image = await compressImage(file);
      setIcon(image);
      setUploadedName(file.name);
      setUploadError("");
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "This image couldn't be uploaded.");
    }
  }

  const canContinue = name.trim().length >= 2 && name.trim().length <= 60;

  return (
    <main className="campaign-setup-page">
      <header className="campaign-setup-header">
        <Link href="/" className="brand-lockup">
          <span className="brand-mark" aria-hidden="true">s</span>
          <span>socially</span>
        </Link>
        <span className="setup-saved-note"><span aria-hidden="true">●</span> Your workspace starts here</span>
      </header>

      <div className="campaign-setup-wrap">
        <nav className="setup-progress" aria-label="Campaign setup progress">
          <div className={`setup-progress-step ${step === 1 ? "is-current" : "is-complete"}`}>
            <span className="setup-step-number">{step === 1 ? "01" : "✓"}</span>
            <span><b>Campaign details</b><small>Name and identity</small></span>
          </div>
          <span className={`setup-progress-line ${step === 2 ? "is-complete" : ""}`} />
          <div className={`setup-progress-step ${step === 2 ? "is-current" : ""}`}>
            <span className="setup-step-number">02</span>
            <span><b>Choose your office</b><small>Set the scene</small></span>
          </div>
        </nav>

        {step === 1 ? (
          <section className="campaign-setup-card">
            <div className="campaign-form-column">
              <span className="campaign-kicker">A FRESH START</span>
              <h1>Give your campaign a name</h1>
              <p className="campaign-step-copy">Create a home for your ideas. You can always fine-tune the details later.</p>

              <label className="campaign-field-label" htmlFor="campaign-name">Campaign name</label>
              <input
                id="campaign-name"
                className="campaign-name-input"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={60}
                placeholder="e.g. Spring launch"
                autoFocus
              />
              <div className="campaign-input-meta"><span>Make it easy to recognize</span><span>{name.length}/60</span></div>

              <div className="campaign-icon-heading">
                <div><label className="campaign-field-label">Choose an icon</label><span className="campaign-muted">Give it a little personality</span></div>
                <span className="campaign-icon-preview" aria-label="Selected campaign icon">
                  {icon.startsWith("data:image/") ? <img src={icon} alt="" /> : icon}
                </span>
              </div>
              <div className="campaign-icon-grid" role="group" aria-label="Campaign icon">
                {CAMPAIGN_ICONS.map((symbol, index) => (
                  <button
                    key={symbol}
                    type="button"
                    className={`campaign-icon-option ${icon === symbol ? "is-selected" : ""}`}
                    aria-label={`${iconNames[index]} icon`}
                    aria-pressed={icon === symbol}
                    onClick={() => { setIcon(symbol); setUploadedName(""); setUploadError(""); }}
                  >
                    {symbol}
                  </button>
                ))}
                <label className={`campaign-icon-option campaign-upload-option ${icon.startsWith("data:image/") ? "is-selected" : ""}`}>
                  <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleIconUpload} aria-label="Upload a custom campaign icon" />
                  {icon.startsWith("data:image/") ? <img src={icon} alt="" /> : <span aria-hidden="true">＋</span>}
                </label>
              </div>
              {uploadedName && <p className="campaign-upload-name">Custom icon: {uploadedName}</p>}
              {uploadError && <p className="campaign-action-error" role="alert">{uploadError}</p>}

              <button className="campaign-primary-button" type="button" disabled={!canContinue} onClick={() => setStep(2)}>
                Next <span aria-hidden="true">→</span>
              </button>
            </div>

            <aside className="campaign-preview-column">
              <div className="campaign-preview-glow" />
              <span className="preview-caption">YOUR CAMPAIGN, AT A GLANCE</span>
              <div className="campaign-preview-card">
                <span className="campaign-preview-avatar">
                  {icon.startsWith("data:image/") ? <img src={icon} alt="" /> : icon}
                </span>
                <span className="preview-card-copy"><small>CAMPAIGN</small><b>{name.trim() || "Your next big idea"}</b><span>Ready to take shape</span></span>
                <span className="preview-card-menu">•••</span>
              </div>
              <div className="campaign-preview-note"><span aria-hidden="true">✦</span><p>Bring all your social ideas together in one bright, organized space.</p></div>
              <div className="preview-orbit orbit-one" /><div className="preview-orbit orbit-two" />
            </aside>
          </section>
        ) : (
          <section className="campaign-office-section">
            <div className="office-section-heading">
              <button className="campaign-back-button" type="button" onClick={() => setStep(1)}><span aria-hidden="true">←</span> Back</button>
              <div className="office-heading-copy">
                <span className="campaign-kicker">MAKE YOURSELF AT HOME</span>
                <h1>Choose your AI agent office</h1>
                <p>Pick a space that feels right. Your agents will be waiting there.</p>
              </div>
            </div>

            {offices.length > 0 ? (
              <div className={`office-choice-grid ${offices.length === 1 ? "has-single-office" : ""}`}>
                {offices.map((office) => (
                  <button
                    key={office.src}
                    type="button"
                    className={`office-choice-card ${selectedOffice === office.src ? "is-selected" : ""}`}
                    aria-pressed={selectedOffice === office.src}
                    onClick={() => setSelectedOffice(office.src)}
                  >
                    <span className="office-image-wrap"><Image src={office.src} alt={office.name} fill sizes="(max-width: 760px) 100vw, 780px" /></span>
                    <span className="office-choice-meta"><span><b>{office.name}</b><small>AI Agent Office</small></span><span className="office-select-check">{selectedOffice === office.src ? "✓" : ""}</span></span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="campaign-action-error" role="alert">No office images are available yet. Add an image to public/offices and refresh.</p>
            )}

            {state.error && <p className="campaign-action-error" role="alert">{state.error}</p>}

            <form action={action} className="campaign-create-footer">
              <input type="hidden" name="name" value={name} />
              <input type="hidden" name="icon" value={icon} />
              <input type="hidden" name="officeImage" value={selectedOffice} />
              <span className="campaign-footer-summary">{name.trim() || "Untitled campaign"}<span aria-hidden="true">·</span>{selectedOffice ? "Office selected" : "Choose an office to continue"}</span>
              <button className="campaign-primary-button" type="submit" disabled={!selectedOffice || !canContinue || pending}>
                {pending ? "Creating campaign…" : "Create Campaign"}<span aria-hidden="true">→</span>
              </button>
            </form>
          </section>
        )}

        <p className="campaign-setup-footer">A thoughtful start for everything you want to create.</p>
      </div>
    </main>
  );
}
