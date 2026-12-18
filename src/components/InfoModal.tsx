import React, { useEffect, useState } from 'react';
import { useCatalog } from '../context/CatalogContext';
import { submitContactMessage } from '../lib/api';
import type { InfoModalTopic } from '../types/store';

interface InfoModalProps {
  topic: InfoModalTopic;
  onClose: () => void;
  onToast: (msg: string) => void;
}

const POLICY_COPY: Record<
  Exclude<NonNullable<InfoModalTopic>, 'faqs' | 'contact'>,
  { title: string; paragraphs: string[] }
> = {
  privacy: {
    title: 'Privacy Policy',
    paragraphs: [
      'Beauty Bloom Pvt. Ltd. respects your personal privacy. Contact, shipping, and skin-preference details are used solely to fulfill orders and tailor skincare support.',
      'Payment transactions are processed using encrypted UPI and card gateways. We never sell or rent customer details to third parties.',
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    paragraphs: [
      'All prices displayed on Beauty Bloom are in Indian Rupees (INR) and inclusive of applicable GST.',
      'Promotional codes such as BLOOM10 apply once per order on full-price or select curated formulations unless otherwise noted.',
    ],
  },
  shipping: {
    title: 'Shipping Policy',
    paragraphs: [
      'Orders above ₹999 qualify for complimentary pan-India shipping across 18,000+ PIN codes. Orders below ₹999 carry a flat ₹79 shipping fee.',
      'Dispatches leave our Mumbai and Bengaluru fulfilment studios within 24 business hours in recyclable, plastic-neutral packaging.',
    ],
  },
  returns: {
    title: 'Return & Exchange Policy',
    paragraphs: [
      'We offer a 14-day easy return or shade exchange on unopened products and on items that cause unexpected skin sensitivity.',
      'To initiate a pickup, share your Order ID via our Contact form and our skincare concierge will arrange reverse collection within 48 hours.',
    ],
  },
};

export const InfoModal: React.FC<InfoModalProps> = ({ topic, onClose, onToast }) => {
  const { faqs: FAQS } = useCatalog();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);

  useEffect(() => {
    setSent(false);
    setContactError(null);
  }, [topic]);

  useEffect(() => {
    if (!topic) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [topic, onClose]);

  if (!topic) return null;

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setContactError(null);
    setSending(true);
    try {
      await submitContactMessage({
        name: contactName.trim(),
        email: contactEmail.trim(),
        message: contactMessage.trim(),
      });
      setSent(true);
      onToast('Message sent to Beauty Bloom Skincare Concierge');
      setContactName('');
      setContactEmail('');
      setContactMessage('');
    } catch (err) {
      setContactError(err instanceof Error ? err.message : 'Unable to send message right now.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl bg-light-surface border border-light-outline-variant/60 shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-gutter-lg py-4 border-b border-light-outline-variant/50 bg-light-surface-container-lowest">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            {topic === 'faqs'
              ? 'Frequently Asked Questions'
              : topic === 'contact'
                ? 'Contact Beauty Bloom Concierge'
                : POLICY_COPY[topic].title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:text-light-primary cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="p-gutter-lg max-h-[70vh] overflow-y-auto">
          {topic === 'faqs' ? (
            <div className="divide-y divide-light-outline-variant/50">
              {FAQS.map((item, idx) => (
                <div key={item.q} className="py-3">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left font-title text-title-md text-light-on-surface cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <span className="material-symbols-outlined text-[20px] text-light-primary shrink-0">
                      {openFaq === idx ? 'expand_less' : 'expand_more'}
                    </span>
                  </button>
                  {openFaq === idx && (
                    <p className="mt-2 font-body text-body-md text-light-on-surface-variant">
                      {item.a}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : topic === 'contact' ? (
            <div className="flex flex-col gap-gutter-md">
              <p className="font-body text-body-md text-light-on-surface-variant">
                Our skincare advisors are available 7 days a week (9 AM – 8 PM IST) at{' '}
                <span className="font-medium text-light-on-surface">care@beautybloom.in</span>.
              </p>
              {sent ? (
                <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant/50 p-gutter-md text-center flex flex-col items-center gap-2">
                  <span className="material-symbols-outlined text-[28px] text-light-tertiary">
                    check_circle
                  </span>
                  <p className="font-title text-title-md text-light-on-surface">
                    Thank you for reaching out
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    A Beauty Bloom advisor will respond to your inbox within 4 hours.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="flex flex-col gap-gutter-sm">
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Your name"
                    className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                  />
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="Email address"
                    className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                  />
                  <textarea
                    required
                    rows={3}
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder="Ask about your skin routine, shade matching, or an order..."
                    className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                  />
                  {contactError && (
                    <p className="font-body text-body-sm text-light-error">{contactError}</p>
                  )}
                  <button
                    type="submit"
                    disabled={sending}
                    className="mt-1 rounded-full bg-light-primary text-light-on-primary py-2.5 font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {sending ? 'Sending...' : 'Send Message'}
                  </button>
                </form>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-md">
              {POLICY_COPY[topic].paragraphs.map((text, idx) => (
                <p key={idx} className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
                  {text}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
