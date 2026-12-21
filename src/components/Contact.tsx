import emailjs from '@emailjs/browser';
import { useState, type FormEvent } from 'react';
import { usePortfolio } from '../PortfolioContext';
import { ArrowIcon } from './Icons';

const CONTACT_EMAIL = 'valguypmt@gmail.com';
const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

const socialLinks = [
    { key: 'facebook', href: 'https://www.facebook.com/valguypmt', icon: 'facebook' },
    { key: 'discord', href: 'https://discord.com/users/892308773899739147', icon: 'discord' },
    { key: 'zalo', href: 'https://zalo.me/0911252707', icon: 'zalo' },
    { key: 'email', href: `mailto:${CONTACT_EMAIL}`, icon: 'email' }
] as const;

type SocialIconType = (typeof socialLinks)[number]['icon'];

function SocialIcon({ type }: { type: SocialIconType }) {
    if (type === 'zalo') return <span className="contact-social-icon contact-icon-zalo" aria-hidden="true">Za</span>;
    if (type === 'facebook') {
        return (
            <span className="contact-social-icon contact-icon-facebook" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.4 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.5v2.1H7v3.2h2.7V21h3.7Z" /></svg>
            </span>
        );
    }
    if (type === 'discord') {
        return (
            <span className="contact-social-icon contact-icon-discord" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.7 5.3A18.2 18.2 0 0 0 15.2 4l-.6 1.2a16.8 16.8 0 0 0-5.2 0L8.8 4a18.2 18.2 0 0 0-4.5 1.3C1.5 9.5.7 13.6 1.1 17.7a18.2 18.2 0 0 0 5.5 2.8l1.2-2a11.8 11.8 0 0 1-1.9-.9l.5-.4a13 13 0 0 0 11.2 0l.5.4a11.8 11.8 0 0 1-1.9.9l1.2 2a18.2 18.2 0 0 0 5.5-2.8c.5-4.8-.8-8.9-3.2-12.4ZM8.7 14.8c-1.1 0-2-1-2-2.2s.9-2.2 2-2.2 2 .9 2 2.2-.9 2.2-2 2.2Zm6.6 0c-1.1 0-2-1-2-2.2s.9-2.2 2-2.2 2 .9 2 2.2-.9 2.2-2 2.2Z" /></svg>
            </span>
        );
    }
    if (type === 'email') {
        return (
            <span className="contact-social-icon contact-icon-email" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>
            </span>
        );
    }
    return null;
}

export default function ContactCard() {
    const { t } = usePortfolio();
    const [isSending, setIsSending] = useState(false);
    const [submissionStatus, setSubmissionStatus] = useState<'success' | 'error' | 'configurationError' | null>(null);

    const sendMessage = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (isSending) return;

        const form = event.currentTarget;
        const formData = new FormData(form);
        const name = String(formData.get('name') ?? '').trim();
        const email = String(formData.get('email') ?? '').trim();
        const subject = String(formData.get('subject') ?? '').trim();
        const message = String(formData.get('message') ?? '').trim();

        const missingSettings = [
            !EMAILJS_SERVICE_ID && 'VITE_EMAILJS_SERVICE_ID',
            !EMAILJS_TEMPLATE_ID && 'VITE_EMAILJS_TEMPLATE_ID',
            !EMAILJS_PUBLIC_KEY && 'VITE_EMAILJS_PUBLIC_KEY'
        ].filter((setting): setting is string => Boolean(setting));

        if (!EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID || !EMAILJS_PUBLIC_KEY) {
            console.error('Contact form is missing EmailJS configuration:', missingSettings);
            setSubmissionStatus('configurationError');
            return;
        }

        setIsSending(true);
        setSubmissionStatus(null);
        try {
            await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
                from_name: name,
                from_email: email,
                reply_to: email,
                subject,
                message
            }, {
                publicKey: EMAILJS_PUBLIC_KEY
            });
            form.reset();
            setSubmissionStatus('success');
        } catch (error) {
            console.error('Contact form submission failed through EmailJS.', error);
            setSubmissionStatus('error');
        } finally {
            setIsSending(false);
        }
    };

    return (
        <section id="contact" className="contact-section" aria-labelledby="contact-title">
            <div className="focus-scene-frame">
                <div className="contact-panel">
                    <div className="contact-heading">
                        <h2 id="contact-title">{t('contact.title')}</h2>
                        <p className="contact-eyebrow">{t('contact.intro')}</p>
                        <p />
                    </div>
                    <div className="contact-layout">
                        <form className="contact-form" onSubmit={sendMessage}>
                            <div className="contact-fields">
                                <label className="contact-field">
                                    <span>{t('contact.form.name')}</span>
                                    <div className="contact-field-control">
                                        <input type="text" name="name" autoComplete="name" placeholder={t('contact.form.namePlaceholder')} required />
                                    </div>
                                </label>
                                <label className="contact-field">
                                    <span>{t('contact.form.email')}</span>
                                    <div className="contact-field-control">
                                        <input type="email" name="email" autoComplete="email" placeholder={t('contact.form.emailPlaceholder')} required />
                                    </div>
                                </label>
                                <label className="contact-field contact-field-wide">
                                    <span>{t('contact.form.subject')}</span>
                                    <div className="contact-field-control">
                                        <input type="text" name="subject" placeholder={t('contact.form.subjectPlaceholder')} required />
                                    </div>
                                </label>
                                <label className="contact-field contact-field-wide">
                                    <span>{t('contact.form.message')}</span>
                                    <div className="contact-field-control">
                                        <textarea name="message" rows={5} placeholder={t('contact.form.messagePlaceholder')} required />
                                    </div>
                                </label>
                            </div>
                            <div className="contact-form-footer">
                                <button className="contact-submit hero-button" type="submit" disabled={isSending}>
                                    <span>{t(isSending ? 'contact.form.sending' : 'contact.form.submit')}</span>
                                    <ArrowIcon />
                                </button>
                                {submissionStatus && (
                                    <p
                                        className={`contact-form-status is-${submissionStatus}`}
                                        role={submissionStatus === 'error' || submissionStatus === 'configurationError' ? 'alert' : 'status'}
                                        aria-live={submissionStatus === 'error' || submissionStatus === 'configurationError' ? 'assertive' : 'polite'}
                                    >
                                        {t(`contact.form.${submissionStatus}`)}
                                    </p>
                                )}
                            </div>
                        </form>

                        <aside className="contact-links" aria-label={t('contact.socialLabel')}>
                            <h3>{t('contact.socialHeading')}</h3>
                            <div className="contact-social-list">
                                {socialLinks.map(link => (
                                    <a
                                        className="contact-social-link"
                                        href={link.href}
                                        target={link.key === 'email' ? undefined : '_blank'}
                                        rel={link.key === 'email' ? undefined : 'noopener noreferrer'}
                                        key={link.key}
                                    >
                                        <SocialIcon type={link.icon} />
                                        <span className="contact-social-copy">
                                            <strong>{t(`contact.social.${link.key}.name`)}</strong>
                                            <small>{t(`contact.social.${link.key}.description`)}</small>
                                        </span>
                                        <ArrowIcon className="contact-social-arrow" diagonal />
                                    </a>
                                ))}
                            </div>
                        </aside>
                    </div>
                </div>
            </div>
        </section>
    );
}
