import { useEffect, useRef, useState, type FormEvent } from 'react';
import { usePortfolio } from '../PortfolioContext';
import { ArrowIcon } from './Icons';

const socialLinks = [
    { key: 'facebook', href: 'https://www.facebook.com/valguypmt', icon: 'facebook' },
    { key: 'discord', href: 'https://discord.com/users/892308773899739147', icon: 'discord' },
    { key: 'zalo', href: 'https://zalo.me/0911252707', icon: 'zalo' },
    { key: 'email', icon: 'email' }
] as const;

type SocialIconType = (typeof socialLinks)[number]['icon'];
type EmailCopyStatus = 'copied' | 'copyFailed' | null;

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

function CopyIcon({ copied }: { copied: boolean }) {
    return (
        <svg className="contact-social-copy-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            {copied
                ? <path d="m5 12 4 4L19 6" />
                : <><rect x="8" y="8" width="13" height="13" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></>}
        </svg>
    );
}

export default function ContactCard() {
    const { t } = usePortfolio();
    const [isSending, setIsSending] = useState(false);
    const [submissionStatus, setSubmissionStatus] = useState<'success' | 'error' | null>(null);
    const [emailCopyStatus, setEmailCopyStatus] = useState<EmailCopyStatus>(null);
    const emailCopyTimeoutRef = useRef<number | null>(null);

    const showEmailCopyStatus = (status: Exclude<EmailCopyStatus, null>) => {
        if (emailCopyTimeoutRef.current !== null) window.clearTimeout(emailCopyTimeoutRef.current);
        setEmailCopyStatus(status);
        emailCopyTimeoutRef.current = window.setTimeout(() => {
            setEmailCopyStatus(null);
            emailCopyTimeoutRef.current = null;
        }, 3000);
    };

    useEffect(() => () => {
        if (emailCopyTimeoutRef.current !== null) window.clearTimeout(emailCopyTimeoutRef.current);
    }, []);

    const copyEmail = async () => {
        try {
            if (!navigator.clipboard?.writeText) throw new Error('Clipboard API is unavailable.');
            await navigator.clipboard.writeText(t('contact.social.email.description'));
            showEmailCopyStatus('copied');
        } catch (error) {
            console.error('Could not copy the contact email address.', error);
            showEmailCopyStatus('copyFailed');
        }
    };

    const sendMessage = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (isSending) return;

        const form = event.currentTarget;
        const formData = new FormData(event.currentTarget);
        const name = String(formData.get('name') ?? '').trim();
        const email = String(formData.get('email') ?? '').trim();
        const subject = String(formData.get('subject') ?? '').trim();
        const message = String(formData.get('message') ?? '').trim();
        const website = String(formData.get('website') ?? '').trim();

        setIsSending(true);
        setSubmissionStatus(null);
        try {
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, subject, message, website })
            });
            if (!response.ok) throw new Error(`Contact API returned ${response.status}.`);

            form.reset();
            setSubmissionStatus('success');
        } catch (error) {
            console.error('Contact form submission failed.', error);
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
                            <div className="contact-form-honeypot" aria-hidden="true">
                                <label htmlFor="contact-website">Leave this field empty</label>
                                <input id="contact-website" type="text" name="website" tabIndex={-1} autoComplete="off" />
                            </div>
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
                                        role={submissionStatus === 'error' ? 'alert' : 'status'}
                                        aria-live={submissionStatus === 'error' ? 'assertive' : 'polite'}
                                    >
                                        {t(`contact.form.${submissionStatus}`)}
                                    </p>
                                )}
                            </div>
                        </form>

                        <aside className="contact-links" aria-label={t('contact.socialLabel')}>
                            <h3>{t('contact.socialHeading')}</h3>
                            <div className="contact-social-list">
                                {socialLinks.map(link => {
                                    const isEmail = link.key === 'email';
                                    const name = isEmail && emailCopyStatus
                                        ? t(`contact.social.email.${emailCopyStatus}`)
                                        : t(`contact.social.${link.key}.name`);
                                    const content = (
                                        <>
                                            <SocialIcon type={link.icon} />
                                            <span className="contact-social-copy">
                                                <strong aria-live={isEmail ? 'polite' : undefined}>{name}</strong>
                                                <small>{t(`contact.social.${link.key}.description`)}</small>
                                            </span>
                                            {isEmail
                                                ? <CopyIcon copied={emailCopyStatus === 'copied'} />
                                                : <ArrowIcon className="contact-social-arrow" diagonal />}
                                        </>
                                    );

                                    if (isEmail) {
                                        return (
                                            <button
                                                className="contact-social-link"
                                                type="button"
                                                aria-label={`${t('contact.social.email.name')}: ${t('contact.social.email.description')}`}
                                                onClick={copyEmail}
                                                key={link.key}
                                            >
                                                {content}
                                            </button>
                                        );
                                    }

                                    return (
                                        <a
                                            className="contact-social-link"
                                            href={link.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            key={link.key}
                                        >
                                            {content}
                                        </a>
                                    );
                                })}
                            </div>
                        </aside>
                    </div>
                </div>
            </div>
        </section>
    );
}
