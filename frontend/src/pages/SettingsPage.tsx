import { useEffect, useState } from 'react';
import { fetchFaqs, fetchStoreInfo } from '../services/api';
import type { FaqItem, StoreInfoResponse } from '../types/store';

export function SettingsPage() {
  const [info, setInfo] = useState<StoreInfoResponse | null>(null);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([fetchStoreInfo(), fetchFaqs()])
      .then(([infoRes, faqRes]) => {
        if (!active) return;
        setInfo(infoRes);
        setFaqs(faqRes.faqs);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load store settings');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <div className="text-sm text-neutral-500">Loading store settings...</div>;
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Store Settings & Knowledge</h1>
        <p className="text-sm text-neutral-500 mt-1">
          Store profile, customer policies, and frequently asked questions.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-neutral-200 p-6 space-y-4">
        <h2 className="text-base font-semibold">Store Profile</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs text-neutral-500">Store Name</p>
            <p className="font-medium mt-0.5">{info?.settings?.store_name}</p>
          </div>
          <div>
            <p className="text-xs text-neutral-500">Contact Email</p>
            <p className="font-medium mt-0.5">{info?.settings?.contact_email}</p>
          </div>
          <div>
            <p className="text-xs text-neutral-500">Contact Phone</p>
            <p className="font-medium mt-0.5">{info?.settings?.contact_phone || '—'}</p>
          </div>
          <div>
            <p className="text-xs text-neutral-500">Support Hours</p>
            <p className="font-medium mt-0.5">{info?.settings?.support_hours || '—'}</p>
          </div>
          <div className="sm:col-span-2">
            <p className="text-xs text-neutral-500">Description</p>
            <p className="text-neutral-700 mt-0.5 leading-relaxed">{info?.settings?.description}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-neutral-200 p-6 space-y-4">
        <h2 className="text-base font-semibold">Store Policies</h2>
        <div className="space-y-4">
          {info?.policies.map((policy) => (
            <div key={policy.id} className="p-4 rounded-lg bg-neutral-50 border border-neutral-200">
              <h3 className="text-sm font-semibold text-neutral-900">{policy.title}</h3>
              <p className="text-sm text-neutral-600 mt-1 leading-relaxed">{policy.content}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-neutral-200 p-6 space-y-4">
        <h2 className="text-base font-semibold">Frequently Asked Questions</h2>
        <div className="divide-y divide-neutral-200">
          {faqs.map((faq) => (
            <div key={faq.id} className="py-3.5 first:pt-0 last:pb-0">
              <p className="text-sm font-medium text-neutral-900">{faq.question}</p>
              <p className="text-sm text-neutral-600 mt-1">{faq.answer}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
