"use client";

import { useEffect, useMemo, useState } from "react";
import { CredentialDetail } from "@/modules/credentials/domain/credential.types";
import { withBackendAuthHeaders } from "@/shared/auth/backend-access-token.client";
import { apiPath } from "@/shared/constants/routes";

function parseSharedCredentialDetail(sharedData?: string): CredentialDetail | null {
  if (!sharedData) {
    return null;
  }
  try {
    const json = decodeURIComponent(escape(atob(decodeURIComponent(sharedData))));
    const parsed = JSON.parse(json) as CredentialDetail;
    if (!parsed?.credential?.id) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function CredentialDetailScreen({
  credentialId,
  sharedData,
}: {
  credentialId: string;
  sharedData?: string;
}) {
  const sharedDetail = useMemo(() => parseSharedCredentialDetail(sharedData), [sharedData]);
  const [detail, setDetail] = useState<CredentialDetail | null>(null);
  const [loading, setLoading] = useState(!sharedDetail);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"credential" | "event">("credential");

  useEffect(() => {
    if (sharedDetail) {
      setDetail(sharedDetail);
      setLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(apiPath(`/api/credentials/${credentialId}`), {
          signal: controller.signal,
          cache: "no-store",
          headers: withBackendAuthHeaders(),
        });

        if (!response.ok) {
          const payload = await response.json().catch(() => null);
          const message =
            payload && typeof payload.error === "string"
              ? payload.error
              : "Failed to load credential detail";
          setError(message);
          setDetail(null);
          return;
        }

        const payload = await response.json().catch(() => null);
        if (payload?.success && payload?.data) {
          setDetail(payload.data as CredentialDetail);
          return;
        }

        setError("Credential not found");
        setDetail(null);
      } catch {
        if (!controller.signal.aborted) {
          setError("Failed to load credential detail");
          setDetail(null);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();
    return () => controller.abort();
  }, [credentialId, sharedDetail]);

  if (loading) {
    return (
      <div className="min-h-full bg-white md:rounded-3xl md:bg-gradient-to-br md:from-[#cfe4f8] md:to-[#dff2e9] md:p-5">
        <div className="mx-auto max-w-[1120px] overflow-hidden rounded-3xl bg-white md:border md:border-slate-200/80 md:shadow-[0_16px_36px_rgba(15,23,42,0.08)]">
          <div className="flex flex-col items-center px-6 pt-10 pb-4">
            <div className="h-28 w-28 animate-pulse rounded-full bg-slate-200" />
            <div className="mt-4 h-5 w-32 animate-pulse rounded bg-slate-200" />
          </div>
          <div className="space-y-3 px-6 pb-8">
            <div className="h-6 w-1/2 animate-pulse rounded bg-slate-200" />
            <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200" />
            <div className="h-20 animate-pulse rounded bg-slate-200" />
            <div className="h-20 animate-pulse rounded bg-slate-200" />
            <div className="h-24 animate-pulse rounded bg-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="min-h-full bg-white md:rounded-3xl md:bg-gradient-to-br md:from-[#cfe4f8] md:to-[#dff2e9] md:p-5">
        <section className="mx-auto max-w-[1120px] rounded-3xl border border-rose-200 bg-rose-50/70 p-8 text-center">
          <h2 className="text-lg font-semibold text-rose-700">Unable to load credential</h2>
          <p className="mt-2 text-sm text-rose-600">{error ?? "Credential not found"}</p>
        </section>
      </div>
    );
  }

  return (
    <>
      {/* ── MOBILE LAYOUT ── */}
      <div className="flex min-h-full flex-col bg-white md:hidden">
        {/* Credential avatar */}
        <div className="flex justify-center bg-white px-6 pt-8 pb-4">
          <div className="inline-flex h-32 w-32 items-center justify-center rounded-full bg-[#94bce4]">
            <img src="/assets/icons/cone.svg" alt="Credential" className="h-16 w-16" />
          </div>
        </div>

        {/* Tab bar */}
        <div className="flex border-b border-slate-200">
          <button
            type="button"
            onClick={() => setActiveTab("credential")}
            className={`flex-1 py-3 text-sm font-medium transition ${
              activeTab === "credential"
                ? "border-b-2 border-[#3C7ACB] text-[#3C7ACB]"
                : "text-slate-400"
            }`}
          >
            Credential Details
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("event")}
            className={`flex-1 py-3 text-sm font-medium transition ${
              activeTab === "event"
                ? "border-b-2 border-[#3C7ACB] text-[#3C7ACB]"
                : "text-slate-400"
            }`}
          >
            Event Details
          </button>
        </div>

        {/* Tab content */}
        {activeTab === "credential" ? (
          <div className="flex-1 overflow-y-auto px-5 py-4">
            {detail.credentialId && (
              <span className="mb-3 inline-block rounded-md bg-[#EEF5FC] px-2 py-1 text-xs font-medium text-[#3C7ACB]">
                {detail.credentialId}
              </span>
            )}
            <h1 className="mb-4 text-xl font-semibold leading-snug text-slate-800">
              {detail.credential.title}
            </h1>

            <MobileRow label="Recipient Name" value={detail.recipientName} />
            <MobileRow label="Credential Category" value={detail.credentialCategory} />
            <MobileRow label="Organization Abbreviation" value={detail.organizationAbbreviation} />
            <MobileRow label="Organization Name" value={detail.organizationName} />
            <MobileRow label="Rank" value={detail.rank} />
            <MobileRow label="Issue Date" value={detail.issueDate} />

            {detail.keyLearning && (
              <div className="border-b border-[#dbe4ed] py-3">
                <p className="text-xs text-slate-400">Key Learning</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-700">{detail.keyLearning}</p>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto px-5 py-4">
            <MobileRow label="Event Date" value={detail.issueDate} />
            <MobileRow label="Organization" value={detail.organizationName} />
            <MobileRow label="Expiry Date" value={detail.expiryDate ?? "No Expiration"} />
          </div>
        )}
      </div>

      {/* ── DESKTOP LAYOUT (unchanged) ── */}
      <div className="hidden min-h-full rounded-3xl bg-gradient-to-br from-[#cfe4f8] to-[#dff2e9] p-5 md:block">
        <section className="mx-auto max-w-[1120px] overflow-hidden rounded-3xl border border-slate-200/80 bg-[#f9fbfd]/95 p-3 shadow-[0_16px_36px_rgba(15,23,42,0.08)]">
          <div className="rounded-3xl bg-white p-4">
            <div className="relative">
              <div className="h-[220px] rounded-[28px] bg-[#d8e5f4]" />
              <div className="absolute -bottom-14 left-8 z-20 inline-flex h-[132px] w-[132px] items-center justify-center rounded-full border-[5px] border-white bg-[#94bce4] text-slate-700">
                <img src="/assets/icons/cone.svg" alt="Cone" className="h-[66px] w-[66px]" />
              </div>
            </div>

            <div className="px-6 pb-5 pt-20">
              <h1 className="text-[24px] font-semibold leading-tight text-slate-800">
                {detail.credential.title}
              </h1>

              <div className="mt-2 border-b border-[#dbe4ed] pb-3">
                <p className="text-[14px] text-slate-400">Recipient Name</p>
                <p className="mt-1 text-[18px] font-semibold leading-tight text-slate-800">
                  {detail.recipientName}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-x-4 border-b border-[#dbe4ed]">
                <InfoRow label="Credential Category" value={detail.credentialCategory} />
                <InfoRow label="Organization Abbreviation" value={detail.organizationAbbreviation} />
                <InfoRow className="col-span-2" label="Organization Name" value={detail.organizationName} />
              </div>

              <div className="grid grid-cols-2 gap-x-4 border-b border-[#dbe4ed]">
                <InfoRow label="Rank" value={detail.rank} />
                <InfoRow label="Issue Date" value={detail.issueDate} />
              </div>

              <div className="pt-3">
                <p className="text-[14px] text-slate-400">Key Learning</p>
                <p className="mt-1 text-[16px] font-medium leading-[1.7] text-slate-700">
                  {detail.keyLearning}
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

function MobileRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-[#dbe4ed] py-3">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-slate-800">{value}</p>
    </div>
  );
}

function InfoRow({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={`border-b border-[#dbe4ed] py-3 last:border-b-0 ${className ?? ""}`}>
      <p className="text-[14px] text-slate-400">{label}</p>
      <p className="mt-1 text-[18px] font-semibold leading-tight text-slate-800">{value}</p>
    </div>
  );
}
