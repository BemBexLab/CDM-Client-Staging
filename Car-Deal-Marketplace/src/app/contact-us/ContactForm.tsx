'use client';

import { useState } from 'react';

export default function ContactForm() {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        message: '',
    });

    const [errors, setErrors] = useState<Partial<Record<keyof typeof formData, string>>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitSuccess, setSubmitSuccess] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        // Clear error when user types
        if (errors[name as keyof typeof errors]) {
            setErrors((prev) => ({ ...prev, [name]: '' }));
        }
    };

    const validate = () => {
        const newErrors: Partial<Record<keyof typeof formData, string>> = {};
        if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email is invalid';
        }
        if (!formData.message.trim()) newErrors.message = 'Message is required';
        return newErrors;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const newErrors = validate();
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setIsSubmitting(true);
        setSubmitSuccess(false);

        try {
            // Send to backend contacts endpoint (existing behavior)
            const backendUrl = process.env.NEXT_PUBLIC_API_URL || '';
            const res = await fetch(`${backendUrl}/contacts`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                // preserve a copy for email payload before clearing form
                const emailPayload = {
                    to: formData.email,
                    name: `${formData.firstName} ${formData.lastName}`.trim(),
                    phone: formData.phone,
                    message: formData.message,
                };

                setSubmitSuccess(true);
                setFormData({ firstName: '', lastName: '', email: '', phone: '', message: '' });

                // Trigger server-side SMTP email (sends confirmation to user and admin)
                // Use the dedicated contact email route which formats admin email for website queries.
                try {
                    await fetch('/api/send-contact-email', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(emailPayload),
                    });
                } catch (emailErr) {
                    // don't block user flow if email fails; log for debugging
                    // eslint-disable-next-line no-console
                    console.error('Failed to trigger SMTP email for contact form:', emailErr);
                }
            } else {
                alert('Something went wrong. Please try again.');
            }
        } catch (error: unknown) {
            console.error('Contact form submit error:', error);
            alert('Failed to send message. Check your connection.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-white flex items-center justify-center p-10">
            <div className="w-full max-w-2xl bg-white rounded-xl shadow-2xl p-6 md:p-8 border border-gray-100">
                <div className="text-center mb-8">
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Get in Touch</h1>
                    <p className="mt-2 text-gray-600">
                        We’d love to hear from you. Send us a message!
                    </p>
                </div>

                {submitSuccess && (
                    <div className="mb-6 p-4 bg-green-50 text-green-700 bg-green-100 rounded-lg text-center">
                        Thank you! Your message has been sent.
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
                                First Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                id="firstName"
                                name="firstName"
                                type="text"
                                value={formData.firstName}
                                onChange={handleChange}
                                className={`w-full px-4 py-2.5 rounded-lg border text-gray-700 ${errors.firstName ? 'border-red-500' : 'border-gray-300'
                                    } focus:ring-2 focus:ring-[#7800B0] focus:border-transparent outline-none transition`}
                                placeholder="John"
                            />
                            {errors.firstName && <p className="mt-1 text-sm text-red-500">{errors.firstName}</p>}
                        </div>

                        <div>
                            <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">
                                Last Name
                            </label>
                            <input
                                id="lastName"
                                name="lastName"
                                type="text"
                                value={formData.lastName}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#7800B0] focus:border-transparent outline-none transition text-gray-700"
                                placeholder="Doe"
                            />
                        </div>
                    </div>

                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                            Email <span className="text-red-500">*</span>
                        </label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleChange}
                            className={`w-full px-4 py-2.5 rounded-lg border text-gray-700 ${errors.email ? 'border-red-500' : 'border-gray-300'
                                } focus:ring-2 focus:ring-[#7800B0] focus:border-transparent outline-none transition`}
                            placeholder="john@example.com"
                        />
                        {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email}</p>}
                    </div>

                    <div>
                        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                            Phone (Optional)
                        </label>
                        <input
                            id="phone"
                            name="phone"
                            type="tel"
                            value={formData.phone}
                            onChange={handleChange}
                            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#7800B0] focus:border-transparent outline-none transition text-gray-700"
                            placeholder="(123) 456-7890"
                        />
                    </div>

                    <div>
                        <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                            Message <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            id="message"
                            name="message"
                            rows={5}
                            value={formData.message}
                            onChange={handleChange}
                            className={`w-full px-4 py-2.5 rounded-lg border text-gray-700 ${errors.message ? 'border-red-500' : 'border-gray-300'
                                } focus:ring-2 focus:ring-[#7800B0] focus:border-transparent outline-none transition`}
                            placeholder="How can we help you?"
                        />
                        {errors.message && <p className="mt-1 text-sm text-red-500">{errors.message}</p>}
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className={`w-full py-3 px-4 rounded-lg font-semibold text-white bg-[#7800B0] hover:bg-[#600090] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#7800B0] transition disabled:opacity-70`}
                    >
                        {isSubmitting ? 'Sending...' : 'Send Message'}
                    </button>
                </form>
            </div>
        </div>
    );
}
