"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Download, Facebook, Filter, Instagram, Link2, Linkedin, Mail, Plus, Search, Share2, Twitter, X } from "lucide-react";
import { useRouter } from "next/navigation";
import CredentialCard from "@/components/CredentialCard";
import { CredentialDetailDialog } from "@/components/CredentialDetailDialog";
import { CredentialDetail, CredentialItem } from "@/modules/credentials/domain/credential.types";
import { withBackendAuthHeaders } from "@/shared/auth/backend-access-token.client";
import { apiPath } from "@/shared/constants/routes";

export function CredentialEventScreen({ credentialId }: { credentialId: string }) {
  const router = useRouter();
  const [detail, setDetail] = useState<CredentialDetail | null>(null);
  const [items, setItems] = useState<CredentialItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 12;
  const [openCredentialId, setOpenCredentialId] = useState<string | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        setLoading(true);

        const [detailResponse, listResponse] = await Promise.all([
          fetch(apiPath(`/api/credentials/${credentialId}`), {
            signal: controller.signal,
            cache: "no-store",
            headers: withBackendAuthHeaders(),
          }),
          fetch(apiPath("/api/credentials?search=&tab=all&page=1&pageSize=200"), {
            signal: controller.signal,
            cache: "no-store",
            headers: withBackendAuthHeaders(),
          }),
        ]);

        const detailPayload = await detailResponse.json().catch(() => null);
        const listPayload = await listResponse.json().catch(() => null);

        if (detailResponse.ok && detailPayload?.success && detailPayload?.data) {
          setDetail(detailPayload.data as CredentialDetail);
        }

        if (listResponse.ok && listPayload?.success && listPayload?.data?.items) {
          setItems(listPayload.data.items as CredentialItem[]);
        }
      } catch (error) {
        const isAbort =
          error instanceof DOMException &&
          (error.name === "AbortError" || error.message === "signal is aborted without reason");
        if (!isAbort) {
          setDetail(null);
          setItems([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();
    return () => controller.abort();
  }, [credentialId]);

  const eventTitle = detail?.credential.title ?? "Event";
  const selectedEvent = useMemo(
    () => items.find((item) => item.id === credentialId),
    [items, credentialId],
  );
  const eventCoverImage =
    selectedEvent?.coverImage || detail?.credential.coverImage || "/assets/icons/cone.svg";
  const filteredByEvent = useMemo(() => {
    const byEvent = items.filter((item) => item.title === eventTitle);
    const q = search.trim().toLowerCase();
    if (!q) {
      return byEvent;
    }
    return byEvent.filter((item) =>
      `${item.title} ${item.organization}`.toLowerCase().includes(q),
    );
  }, [items, eventTitle, search]);

  const totalPages = Math.max(1, Math.ceil(filteredByEvent.length / PAGE_SIZE));
  const pagedItems = filteredByEvent.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const shareUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/credentials-cloud/credentials/${credentialId}`;

  if (loading) {
    return (
      <div className="space-y-4 p-2">
        <div className="h-14 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        <section className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
            <div className="h-[220px] animate-pulse rounded-2xl bg-slate-200" />
            <div className="space-y-3">
              <div className="h-9 w-2/3 animate-pulse rounded bg-slate-200" />
              <div className="h-16 w-full animate-pulse rounded bg-slate-200" />
              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="h-12 animate-pulse rounded bg-slate-200" />
                <div className="h-12 animate-pulse rounded bg-slate-200" />
                <div className="h-12 animate-pulse rounded bg-slate-200" />
                <div className="h-12 animate-pulse rounded bg-slate-200" />
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="md:space-y-4 md:p-2">
      {/* Back / Share bar — desktop only */}
      <div className="hidden items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 md:flex">
        <button
          type="button"
          onClick={() => router.push("/credentials-cloud/credentials?tab=events")}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700"
        >
          <ArrowLeft size={14} />
          Back
        </button>
        <button
          type="button"
          onClick={() => setShowShareModal(true)}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700"
        >
          <Share2 size={14} />
          Share
        </button>
      </div>

      {/* Event info card */}
      <section className="bg-white md:rounded-2xl md:border md:border-slate-200 md:p-4">

        {/* Mobile: full-bleed hero image */}
        <div className="md:hidden">
          <img
            src={eventCoverImage}
            alt={eventTitle}
            className="h-52 w-full object-cover"
          />
          {/* Thumbnail strip */}
          <div className="flex gap-2 overflow-x-auto px-4 py-3">
            {[eventCoverImage, eventCoverImage, eventCoverImage, eventCoverImage].map((src, i) => (
              <img
                key={i}
                src={src}
                alt=""
                className="h-16 w-16 shrink-0 rounded-xl object-cover"
              />
            ))}
          </div>
        </div>

        {/* Desktop: side-by-side grid */}
        <div className="hidden gap-4 lg:grid lg:grid-cols-[280px_1fr]">
          <div>
            <img
              src={eventCoverImage}
              alt={eventTitle}
              className="h-[220px] w-full rounded-2xl object-cover"
            />
          </div>
          <div className="space-y-3">
            <h1 className="text-4xl font-semibold text-slate-800">{eventTitle}</h1>
            <p className="text-slate-600">{detail?.credential.description}</p>
            <div className="grid grid-cols-2 gap-4 border-t border-slate-200 pt-4 text-sm">
              <div>
                <p className="text-slate-400">Held during</p>
                <p className="font-semibold text-slate-700">{detail?.issueDate || "-"}</p>
              </div>
              <div>
                <p className="text-slate-400">Venue</p>
                <p className="font-semibold text-slate-700">Central World Bangkok</p>
              </div>
              <div>
                <p className="text-slate-400">Organization</p>
                <p className="font-semibold text-slate-700">{detail?.organizationName || "-"}</p>
              </div>
              <div>
                <p className="text-slate-400">Competition level</p>
                <p className="font-semibold text-slate-700">Regional/state</p>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile: event text info below image */}
        <div className="px-4 pb-4 md:hidden">
          <h1 className="text-2xl font-semibold text-slate-800">{eventTitle}</h1>
          <p className="mt-1 text-sm text-slate-500">{detail?.credential.description}</p>
          <div className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-sm">
            <div>
              <p className="text-xs text-slate-400">Held during</p>
              <p className="font-semibold text-slate-700">{detail?.issueDate || "-"}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Venue</p>
              <p className="font-semibold text-slate-700">Central World Bangkok</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Organization</p>
              <p className="font-semibold text-slate-700">{detail?.organizationName || "-"}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Competition level</p>
              <p className="font-semibold text-slate-700">Regional/state</p>
            </div>
          </div>
        </div>
      </section>

      {/* Credentials section */}
      <section className="bg-white px-4 py-4 md:rounded-2xl md:border md:border-slate-200 md:p-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-800 md:text-4xl">Credentials</h2>
          <button
            type="button"
            className="inline-flex h-10 items-center gap-2 rounded-2xl bg-slate-900 px-4 text-sm font-semibold text-white md:h-11 md:rounded-xl"
          >
            <Plus size={16} />
            Add Credentials
          </button>
        </div>

        <div className="mb-4 flex gap-2">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3">
            <Search size={18} className="shrink-0 text-slate-400" />
            <input
              value={search}
              onChange={(event) => { setSearch(event.target.value); setPage(1); }}
              placeholder="Search Event"
              className="h-11 w-full border-0 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
            />
          </div>
          <button
            type="button"
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 hover:bg-slate-50"
          >
            <Filter size={16} />
            Filter
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {pagedItems.length > 0 ? (
            pagedItems.map((item) => (
              <CredentialCard
                key={item.id}
                onClick={() => setOpenCredentialId(item.id)}
                data={{
                  type: item.type,
                  title: item.title,
                  description: item.description,
                  issuedOn: item.issuedOn,
                  organization: item.organization,
                  isVerified: item.isVerified,
                }}
              />
            ))
          ) : (
            <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
              No credentials found for this event.
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="mt-4 grid grid-cols-1 items-center gap-2 rounded-2xl border border-[#d5e2f0] bg-white px-5 py-2.5 text-slate-500 sm:grid-cols-[1fr_auto_1fr]">
            <span className="text-center text-body-sm-regular text-text-secondary sm:text-left">
              Page {page} of {totalPages}
            </span>
            <div className="flex items-center justify-center gap-2 text-sm">
              <button
                className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-slate-100 disabled:opacity-40"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
              >
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  className={`h-8 w-8 rounded-full text-body-sm-semibold ${p === page ? "bg-[#EEF5FC] text-[#3C7ACB]" : "hover:bg-slate-100"}`}
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              ))}
              <button
                className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-slate-100 disabled:opacity-40"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
              >
                <ChevronRight size={16} />
              </button>
            </div>
            <div className="hidden sm:block" />
          </div>
        )}
      </section>

      {showShareModal && (
        <>
          <div className="fixed inset-0 z-[9000] bg-black/50" onClick={() => setShowShareModal(false)} />
          <div className="fixed inset-x-0 bottom-0 z-[9001] overflow-hidden rounded-t-3xl bg-white">
            {/* Image with overlay header */}
            <div className="relative">
              <img
                src={eventCoverImage}
                alt={eventTitle}
                className="h-56 w-full object-cover"
              />
              <div className="absolute inset-0 bg-black/30" />
              <div className="absolute inset-x-0 top-0 flex items-center justify-between px-4 py-4">
                <span className="text-lg font-semibold text-white">Share Event</span>
                <button
                  type="button"
                  onClick={() => setShowShareModal(false)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 text-white backdrop-blur-sm"
                >
                  <X size={16} />
                </button>
              </div>
              {/* Regional/State badge */}
              <div className="absolute bottom-3 right-3 flex items-center gap-2">
                <span className="rounded-full bg-black/50 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                  Regional/State
                </span>
                <div className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
                  <Share2 size={14} className="text-white" />
                </div>
              </div>
            </div>

            {/* Event info */}
            <div className="px-4 pt-4 pb-3">
              <h2 className="text-xl font-bold text-slate-900">{eventTitle}</h2>
              <p className="mt-1 text-sm text-slate-500 line-clamp-2">{detail?.credential.description}</p>
              <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-600">Workshop</span>
                <span className="rounded-full border border-green-200 bg-green-50 px-3 py-1 text-xs font-medium text-green-600">Hackathon</span>
                <span className="rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-medium text-orange-500">On Vacation board another country</span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <div>
                  <p className="text-xs text-slate-400">Event Date</p>
                  <p className="font-semibold text-slate-800">{detail?.issueDate || "Oct 1, 2024"}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Organization</p>
                  <p className="font-semibold text-slate-800">{detail?.organizationName || "Medalverze"}</p>
                </div>
              </div>
            </div>

            {/* Social share icons */}
            <div className="flex items-center justify-around border-t border-slate-100 px-2 py-3 pb-8">
              {[
                { icon: <Link2 size={20} />, label: "Copy link", action: () => navigator.clipboard.writeText(shareUrl) },
                { icon: <Download size={20} />, label: "Save", action: () => {} },
                { icon: <Mail size={20} />, label: "Email", action: () => window.open(`mailto:?body=${encodeURIComponent(shareUrl)}`) },
                { icon: <Linkedin size={20} />, label: "LinkedIn", action: () => {} },
                { icon: <Twitter size={20} />, label: "X", action: () => {} },
                { icon: <Instagram size={20} />, label: "Instagram", action: () => {} },
                { icon: <Facebook size={20} />, label: "Facebook", action: () => {} },
              ].map(({ icon, label, action }) => (
                <button
                  key={label}
                  type="button"
                  onClick={action}
                  className="flex flex-col items-center gap-1"
                >
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-700">
                    {icon}
                  </div>
                  <span className="text-[10px] text-slate-500">{label}</span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      <CredentialDetailDialog
        open={Boolean(openCredentialId)}
        credentialId={openCredentialId}
        onClose={() => setOpenCredentialId(null)}
        onSaved={() => {}}
        onToast={() => {}}
      />
    </div>
  );
}
