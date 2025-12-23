import { useState } from 'react';
import { FiMessageCircle, FiX, FiSend, FiMail, FiPhone } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';

export default function FloatingContactButton() {
    const [isOpen, setIsOpen] = useState(false);
    const [showContactForm, setShowContactForm] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        message: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitStatus, setSubmitStatus] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setSubmitStatus(null);

        try {
            // Validate phone number format before sending
            const cleanPhone = formData.phone.replace(/[\s-]/g, '');
            const phoneRegex = /^(\+?880|0)?1[3-9]\d{8}$/;

            if (!phoneRegex.test(cleanPhone)) {
                setSubmitStatus({ type: 'error', message: 'অনুগ্রহ করে একটি বৈধ বাংলাদেশী ফোন নম্বর প্রদান করুন (উদাহরণ: 01XXXXXXXXX)' });
                setIsSubmitting(false);
                return;
            }

            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
            const response = await fetch(`${apiUrl}/contact/message`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ...formData,
                    subject: 'General Inquiry from Contact Form'
                })
            });

            const data = await response.json();

            if (response.ok && data.success) {
                setSubmitStatus({ type: 'success', message: 'বার্তা সফলভাবে পাঠানো হয়েছে! আমরা শীঘ্রই আপনার সাথে যোগাযোগ করব।' });
                setFormData({ name: '', email: '', phone: '', message: '' });
                setTimeout(() => {
                    setShowContactForm(false);
                    setIsOpen(false);
                    setSubmitStatus(null);
                }, 3000);
            } else {
                setSubmitStatus({ type: 'error', message: data.message || 'বার্তা পাঠাতে ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।' });
            }
        } catch (error) {
            console.error('Contact form error:', error);
            setSubmitStatus({ type: 'error', message: 'সার্ভার সংযোগে ত্রুটি হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    return (
        <>
            {/* Floating Button */}
            <div className="fixed bottom-6 right-6 z-50">
                {!isOpen && (
                    <button
                        onClick={() => setIsOpen(true)}
                        className="bg-gradient-to-r from-primary-500 to-primary-600 text-white p-4 rounded-full shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-300 animate-pulse"
                        aria-label="Contact Us"
                    >
                        <FiMessageCircle size={28} />
                    </button>
                )}

                {/* Contact Options Menu */}
                {isOpen && !showContactForm && (
                    <div className="bg-white rounded-2xl shadow-2xl p-6 w-80 animate-fade-in-up">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-gray-800">যোগাযোগ করুন</h3>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="text-gray-500 hover:text-gray-700 transition-colors"
                                aria-label="Close"
                            >
                                <FiX size={24} />
                            </button>
                        </div>

                        <div className="space-y-3">
                            {/* WhatsApp */}
                            <a
                                href="https://wa.me/8801306842102?text=হ্যালো! আমি BDSupershop সম্পর্কে জানতে চাই"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-3 p-4 bg-green-50 hover:bg-green-100 rounded-xl transition-all duration-300 transform hover:scale-105"
                            >
                                <div className="bg-green-500 text-white p-2 rounded-full">
                                    <FaWhatsapp size={24} />
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-800">WhatsApp</p>
                                    <p className="text-sm text-gray-600">তাৎক্ষণিক সাড়া পান</p>
                                </div>
                            </a>

                            {/* Phone */}
                            <a
                                href="tel:01306842102"
                                className="flex items-center gap-3 p-4 bg-blue-50 hover:bg-blue-100 rounded-xl transition-all duration-300 transform hover:scale-105"
                            >
                                <div className="bg-blue-500 text-white p-2 rounded-full">
                                    <FiPhone size={24} />
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-800">কল করুন</p>
                                    <p className="text-sm text-gray-600">হটলাইন: ০১৩০৬৮৪২১০২</p>
                                </div>
                            </a>

                            {/* Email */}
                            <a
                                href="mailto:arifeen.sifat@gmail.com"
                                className="flex items-center gap-3 p-4 bg-purple-50 hover:bg-purple-100 rounded-xl transition-all duration-300 transform hover:scale-105"
                            >
                                <div className="bg-purple-500 text-white p-2 rounded-full">
                                    <FiMail size={24} />
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-800">ইমেইল পাঠান</p>
                                    <p className="text-sm text-gray-600">arifeen.sifat@gmail.com</p>
                                </div>
                            </a>

                            {/* Message Form */}
                            <button
                                onClick={() => setShowContactForm(true)}
                                className="flex items-center gap-3 p-4 bg-primary-50 hover:bg-primary-100 rounded-xl transition-all duration-300 transform hover:scale-105 w-full"
                            >
                                <div className="bg-primary-500 text-white p-2 rounded-full">
                                    <FiSend size={24} />
                                </div>
                                <div className="text-left">
                                    <p className="font-semibold text-gray-800">বার্তা পাঠান</p>
                                    <p className="text-sm text-gray-600">আমরা শীঘ্রই উত্তর দেব</p>
                                </div>
                            </button>
                        </div>
                    </div>
                )}

                {/* Contact Form */}
                {isOpen && showContactForm && (
                    <div className="bg-white rounded-2xl shadow-2xl p-6 w-96 max-h-[600px] overflow-y-auto animate-fade-in-up">
                        <div className="flex justify-between items-center mb-4">
                            <button
                                onClick={() => setShowContactForm(false)}
                                className="text-gray-500 hover:text-gray-700 transition-colors"
                                aria-label="Back"
                            >
                                ← পিছনে
                            </button>
                            <h3 className="text-lg font-bold text-gray-800">বার্তা পাঠান</h3>
                            <button
                                onClick={() => {
                                    setShowContactForm(false);
                                    setIsOpen(false);
                                }}
                                className="text-gray-500 hover:text-gray-700 transition-colors"
                                aria-label="Close"
                            >
                                <FiX size={24} />
                            </button>
                        </div>

                        {submitStatus && (
                            <div className={`mb-4 p-3 rounded-lg ${submitStatus.type === 'success'
                                ? 'bg-green-100 text-green-800 border border-green-200'
                                : 'bg-red-100 text-red-800 border border-red-200'
                                }`}>
                                {submitStatus.message}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                                    আপনার নাম *
                                </label>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    placeholder="নাম লিখুন"
                                />
                            </div>

                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                                    ইমেইল *
                                </label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    placeholder="example@email.com"
                                />
                            </div>

                            <div>
                                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                                    ফোন নম্বর *
                                </label>
                                <input
                                    type="tel"
                                    id="phone"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    placeholder="০১XXXXXXXXX"
                                />
                            </div>

                            <div>
                                <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                                    আপনার বার্তা *
                                </label>
                                <textarea
                                    id="message"
                                    name="message"
                                    value={formData.message}
                                    onChange={handleChange}
                                    required
                                    rows="4"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                                    placeholder="আপনার বার্তা লিখুন..."
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full bg-gradient-to-r from-primary-500 to-primary-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                            >
                                {isSubmitting ? 'পাঠানো হচ্ছে...' : 'বার্তা পাঠান'}
                            </button>
                        </form>
                    </div>
                )}
            </div>

            <style jsx>{`
                @keyframes fade-in-up {
                    from {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                .animate-fade-in-up {
                    animation: fade-in-up 0.3s ease-out;
                }
            `}</style>
        </>
    );
}
