import { type FormEvent } from 'react';
import { usePortfolio } from '../PortfolioContext';
import { ArrowIcon } from './Icons';

const socialLinks = [
    { key: 'facebook', href: 'https://www.facebook.com/valguypmt', icon: 'facebook' },
    { key: 'discord', href: 'https://discord.com/users/892308773899739147', icon: 'discord' },
    { key: 'zalo', href: 'https://zalo.me/0911252707', icon: 'zalo' },
    { key: 'email', href: 'mailto:valguypmt@gmail.com', icon: 'email' },
    { key: 'youtube', href: 'https://www.youtube.com/@ValguyYT', icon: 'youtube' }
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
    return (
        <span className="contact-social-icon contact-icon-youtube" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M23 7.1a3 3 0 0 0-2.1-2.1C19 4.5 12 4.5 12 4.5s-7 0-8.9.5A3 3 0 0 0 1 7.1 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.9 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.9 31 31 0 0 0-.5-4.9ZM9.8 15.8V8.2l6.5 3.8-6.5 3.8Z" /></svg>
        </span>
    );
}

export default function ContactCard() {
    const { t } = usePortfolio();

    const sendMessage = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const name = String(formData.get('name')).trim();
        const email = String(formData.get('email')).trim();
        const subject = String(formData.get('subject')).trim();
        const message = String(formData.get('message')).trim();
        const body = t('contact.form.emailTemplate')
            .replace('{name}', name)
            .replace('{email}', email)
            .replace('{message}', message);

        window.location.href = `mailto:valguypmt@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    };

    return (
        <section id="contact" className="contact-section" aria-labelledby="contact-title">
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
                                <input type="text" name="name" autoComplete="name" placeholder={t('contact.form.namePlaceholder')} required />
                            </label>
                            <label className="contact-field">
                                <span>{t('contact.form.email')}</span>
                                <input type="email" name="email" autoComplete="email" placeholder={t('contact.form.emailPlaceholder')} required />
                            </label>
                            <label className="contact-field contact-field-wide">
                                <span>{t('contact.form.subject')}</span>
                                <input type="text" name="subject" placeholder={t('contact.form.subjectPlaceholder')} required />
                            </label>
                            <label className="contact-field contact-field-wide">
                                <span>{t('contact.form.message')}</span>
                                <textarea name="message" rows={5} placeholder={t('contact.form.messagePlaceholder')} required />
                            </label>
                        </div>
                        <div className="contact-form-footer">
                            <button className="contact-submit" type="submit">
                                <span>{t('contact.form.submit')}</span>
                                <ArrowIcon />
                            </button>
                        </div>
                    </form>

                    <aside className="contact-links" aria-label={t('contact.socialLabel')}>
                        <h3>{t('contact.socialHeading')}</h3>
                        <div className="contact-social-list">
                            {socialLinks.map(link => (
                                <a className="contact-social-link" href={link.href} target={link.key === 'email' ? undefined : '_blank'} rel={link.key === 'email' ? undefined : 'noopener noreferrer'} key={link.key}>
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
        </section>
    );
}
