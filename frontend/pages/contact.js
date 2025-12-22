import { useState } from 'react';
import Layout from '../components/layout/Layout';
import { FiMail, FiPhone, FiMapPin, FiClock, FiSend } from 'react-icons/fi';
import { FaWhatsapp, FaFacebook, FaInstagram } from 'react-icons/fa';

export default function ContactPage() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitStatus, setSubmitStatus] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setSubmitStatus(null);

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/contact/message`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (data.success) {
                setSubmitStatus({
                    type: 'success',
                    message: 'আপনার বার্তা সফলভাবে পাঠানো হয়েছে! আমরা শীঘ্রই আপনার সাথে যোগাযোগ করব।'
                });
                setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
            } else {
                setSubmitStatus({
                    type: 'error',
                    message: data.message || 'বার্তা পাঠাতে ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
                });
            }
        } catch (error) {
            setSubmitStatus({
                type: 'error',
                message: 'সার্ভার ত্রুটি। অনুগ্রহ করে আবার চেষ্টা করুন।'
            });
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
        <Layout title="যোগাযোগ - BDSupershop">
            <div className="min-h-screen bg-gray-50 py-12">
                <div className="container-custom">
                    {/* Header */}
                    <div className="text-center mb-12">
                        <h1 className="text-4xl font-bold text-gray-900 mb-4">
                            আমাদের সাথে যোগাযোগ করুন
                        </h1>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                            আপনার যেকোনো প্রশ্ন, পরামর্শ বা সমস্যার জন্য আমরা সর্বদা প্রস্তুত।
                            নিচের যেকোনো মাধ্যমে আমাদের সাথে যোগাযোগ করতে পারেন।
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8 mb-12">
                        {/* Quick Contact Cards */}
                        <div className="bg-white rounded-xl shadow-md p-6 text-center transform hover:scale-105 transition-all duration-300">
                            <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                <FiPhone className="text-primary-600 text-2xl" />
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">কল করুন</h3>
                            <p className="text-gray-600 mb-3">সোম - শনি: ৯:০০ - ১৮:০০</p>
                            <a href="tel:16469" className="text-primary-600 font-semibold hover:text-primary-700">
                                হটলাইন: ১৬৪৬৯
                            </a>
                            <p className="text-sm text-gray-500 mt-2">
                                <a href="tel:+8801XXXXXXXXX" className="hover:text-primary-600">
                                    +880 1XXX-XXXXXX
                                </a>
                            </p>
                        </div>

                        <div className="bg-white rounded-xl shadow-md p-6 text-center transform hover:scale-105 transition-all duration-300">
                            <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                <FaWhatsapp className="text-green-600 text-2xl" />
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">WhatsApp</h3>
                            <p className="text-gray-600 mb-3">তাৎক্ষণিক সাড়া পান</p>
                            <a
                                href="https://wa.me/8801XXXXXXXXX?text=হ্যালো! আমি BDSupershop সম্পর্কে জানতে চাই"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-green-600 font-semibold hover:text-green-700"
                            >
                                +880 1XXX-XXXXXX
                            </a>
                            <p className="text-sm text-gray-500 mt-2">সপ্তাহে ৭ দিন, ২৪ ঘন্টা</p>
                        </div>

                        <div className="bg-white rounded-xl shadow-md p-6 text-center transform hover:scale-105 transition-all duration-300">
                            <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                <FiMail className="text-purple-600 text-2xl" />
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">ইমেইল পাঠান</h3>
                            <p className="text-gray-600 mb-3">২৪ ঘন্টার মধ্যে উত্তর</p>
                            <a
                                href="mailto:support@bdsupershop.com"
                                className="text-purple-600 font-semibold hover:text-purple-700 break-all"
                            >
                                support@bdsupershop.com
                            </a>
                            <p className="text-sm text-gray-500 mt-2">
                                <a href="mailto:info@bdsupershop.com" className="hover:text-purple-600">
                                    info@bdsupershop.com
                                </a>
                            </p>
                        </div>
                    </div>

                    <div className="grid lg:grid-cols-2 gap-8">
                        {/* Contact Form */}
                        <div className="bg-white rounded-xl shadow-lg p-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-6">
                                আমাদের একটি বার্তা পাঠান
                            </h2>

                            {submitStatus && (
                                <div className={`mb-6 p-4 rounded-lg ${submitStatus.type === 'success'
                                        ? 'bg-green-100 text-green-800 border border-green-200'
                                        : 'bg-red-100 text-red-800 border border-red-200'
                                    }`}>
                                    {submitStatus.message}
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div>
                                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                                        আপনার নাম *
                                    </label>
                                    <input
                                        type="text"
                                        id="name"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                        placeholder="আপনার পুরো নাম লিখুন"
                                    />
                                </div>

                                <div className="grid md:grid-cols-2 gap-5">
                                    <div>
                                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                                            ইমেইল ঠিকানা *
                                        </label>
                                        <input
                                            type="email"
                                            id="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                            placeholder="example@email.com"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                                            ফোন নম্বর *
                                        </label>
                                        <input
                                            type="tel"
                                            id="phone"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                            placeholder="০১XXXXXXXXX"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
                                        বিষয় *
                                    </label>
                                    <input
                                        type="text"
                                        id="subject"
                                        name="subject"
                                        value={formData.subject}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                        placeholder="আপনার বার্তার বিষয়"
                                    />
                                </div>

                                <div>
                                    <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                                        আপনার বার্তা *
                                    </label>
                                    <textarea
                                        id="message"
                                        name="message"
                                        value={formData.message}
                                        onChange={handleChange}
                                        required
                                        rows="6"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none transition-all"
                                        placeholder="আপনার বার্তা বিস্তারিত লিখুন..."
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full bg-gradient-to-r from-primary-500 to-primary-600 text-white py-4 rounded-lg font-semibold hover:shadow-lg transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
                                >
                                    <FiSend />
                                    {isSubmitting ? 'পাঠানো হচ্ছে...' : 'বার্তা পাঠান'}
                                </button>
                            </form>
                        </div>

                        {/* Additional Info */}
                        <div>
                            {/* Office Address */}
                            <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
                                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                                    আমাদের অফিস
                                </h2>
                                <div className="space-y-4">
                                    <div className="flex items-start gap-4">
                                        <div className="bg-primary-100 p-3 rounded-lg">
                                            <FiMapPin className="text-primary-600 text-xl" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-gray-900 mb-1">অফিস ঠিকানা</h3>
                                            <p className="text-gray-600">
                                                বাড়ি নং: ১২৩, রোড নং: ৪<br />
                                                গুলশান, ঢাকা - ১২১২<br />
                                                বাংলাদেশ
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-4">
                                        <div className="bg-blue-100 p-3 rounded-lg">
                                            <FiClock className="text-blue-600 text-xl" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-gray-900 mb-1">কর্মঘন্টা</h3>
                                            <p className="text-gray-600">
                                                রবিবার - বৃহস্পতিবার: ৯:০০ - ১৮:০০<br />
                                                শুক্রবার: ৯:০০ - ১৭:০০<br />
                                                শনিবার: বন্ধ
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Social Media */}
                            <div className="bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl shadow-lg p-8 text-white">
                                <h2 className="text-2xl font-bold mb-4">
                                    সোশ্যাল মিডিয়ায় আমাদের সাথে যুক্ত থাকুন
                                </h2>
                                <p className="mb-6 opacity-90">
                                    সর্বশেষ অফার, পণ্য এবং আপডেট পেতে আমাদের ফলো করুন
                                </p>
                                <div className="flex gap-4">
                                    <a
                                        href="https://facebook.com/bdsupershop"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="bg-white text-primary-600 w-12 h-12 rounded-full flex items-center justify-center hover:scale-110 transition-transform"
                                        aria-label="Facebook"
                                    >
                                        <FaFacebook size={24} />
                                    </a>
                                    <a
                                        href="https://instagram.com/bdsupershop"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="bg-white text-pink-600 w-12 h-12 rounded-full flex items-center justify-center hover:scale-110 transition-transform"
                                        aria-label="Instagram"
                                    >
                                        <FaInstagram size={24} />
                                    </a>
                                    <a
                                        href="https://wa.me/8801XXXXXXXXX"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="bg-white text-green-600 w-12 h-12 rounded-full flex items-center justify-center hover:scale-110 transition-transform"
                                        aria-label="WhatsApp"
                                    >
                                        <FaWhatsapp size={24} />
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* FAQ Section */}
                    <div className="mt-12 bg-white rounded-xl shadow-lg p-8">
                        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
                            প্রায়শই জিজ্ঞাসিত প্রশ্ন
                        </h2>
                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <h3 className="font-semibold text-gray-900 mb-2">কি কি পেমেন্ট মেথড গ্রহণ করেন?</h3>
                                <p className="text-gray-600 text-sm">
                                    আমরা ক্যাশ অন ডেলিভারি, বিকাশ, নগদ, রকেট এবং কার্ড পেমেন্ট গ্রহণ করি।
                                </p>
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-900 mb-2">ডেলিভারি কত দিনে হয়?</h3>
                                <p className="text-gray-600 text-sm">
                                    ঢাকার ভিতরে ২৪-৪৮ ঘন্টা এবং ঢাকার বাইরে ৩-৫ কর্মদিবসে।
                                </p>
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-900 mb-2">রিটার্ন পলিসি কি?</h3>
                                <p className="text-gray-600 text-sm">
                                    পণ্য ডেলিভারির ৭ দিনের মধ্যে রিটার্ন করা যাবে যদি পণ্য ক্ষতিগ্রস্ত বা ভুল হয়।
                                </p>
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-900 mb-2">কাস্টমার সাপোর্ট কখন পাওয়া যায়?</h3>
                                <p className="text-gray-600 text-sm">
                                    আমাদের সাপোর্ট টিম সোম-শুক্র সকাল ৯টা থেকে সন্ধ্যা ৬টা পর্যন্ত পাওয়া যায়।
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
