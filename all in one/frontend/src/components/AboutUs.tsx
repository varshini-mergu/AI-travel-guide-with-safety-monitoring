import React from 'react';
import { X, Sparkles, Shield, Users, MapPin, Heart, Phone, Bot, Globe, Zap } from 'lucide-react';
import logo from './logo.jpg';

interface AboutUsProps {
    isOpen: boolean;
    onClose: () => void;
}

const features = [
    {
        icon: <Bot className="w-7 h-7" />,
        title: 'AI-Powered Trip Planning',
        description: 'CrewAI agents powered by Groq LLM generate personalized itineraries, budgets, attraction lists, travel tips, and weather safety reports — all in real time.',
        color: 'from-emerald-500 to-teal-500',
    },
    {
        icon: <Shield className="w-7 h-7" />,
        title: 'Safety Monitoring & SOS',
        description: 'Real-time safety check-ins during active trips. If you don\'t respond, an emergency email is sent to your trusted contact automatically.',
        color: 'from-blue-500 to-indigo-500',
    },
    {
        icon: <Users className="w-7 h-7" />,
        title: 'Collaborative Trip Planning',
        description: 'Create shared trip plans with friends, vote on attractions, and add notes — all in real-time with a simple shareable link.',
        color: 'from-orange-500 to-red-500',
    },
    {
        icon: <MapPin className="w-7 h-7" />,
        title: 'Local Guide Booking',
        description: 'Connect with verified local guides who offer authentic experiences and insider knowledge of every destination.',
        color: 'from-purple-500 to-pink-500',
    },
    {
        icon: <Heart className="w-7 h-7" />,
        title: 'Wishlist & Smart Planning',
        description: 'Save your favorite destinations to a wishlist and seamlessly convert them into trip plans with one click.',
        color: 'from-rose-500 to-red-500',
    },
    {
        icon: <Phone className="w-7 h-7" />,
        title: 'AI Chatbot Assistant',
        description: 'An intelligent chatbot powered by Gemini AI answers travel questions, suggests destinations, and helps plan on the fly.',
        color: 'from-amber-500 to-orange-500',
    },
];

const techStack = [
    { name: 'React + Vite', desc: 'Frontend Framework' },
    { name: 'Node.js + Express', desc: 'Backend API' },
    { name: 'MongoDB Atlas', desc: 'Cloud Database' },
    { name: 'CrewAI + Groq', desc: 'Multi-Agent AI System' },
    { name: 'Gemini AI', desc: 'Chatbot Intelligence' },
    { name: 'TailwindCSS', desc: 'Styling Framework' },
];

const AboutUs: React.FC<AboutUsProps> = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-white">
            {/* Close Button */}
            <button
                onClick={onClose}
                className="fixed top-6 right-6 z-50 bg-white/90 backdrop-blur-sm p-3 rounded-full shadow-lg hover:bg-gray-100 transition-colors group"
                aria-label="Close About Us"
            >
                <X className="w-6 h-6 text-gray-700 group-hover:text-red-500 transition-colors" />
            </button>

            {/* Hero Section */}
            <section className="relative min-h-[60vh] flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-orange-600 via-red-500 to-pink-600" />
                <div className="absolute inset-0 opacity-20">
                    <div className="absolute top-10 left-10 w-72 h-72 bg-yellow-400 rounded-full blur-3xl animate-pulse" />
                    <div className="absolute bottom-10 right-10 w-96 h-96 bg-orange-300 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
                    <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-red-300 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
                </div>
                <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
                    <div className="flex justify-center mb-6">
                        <img
                            src={logo}
                            alt="Incredible India"
                            className="w-24 h-24 rounded-full object-cover ring-4 ring-white/50 shadow-2xl"
                        />
                    </div>
                    <h1 className="text-5xl md:text-7xl font-extrabold text-white mb-6 leading-tight">
                        About{' '}
                        <span className="bg-gradient-to-r from-yellow-200 to-yellow-400 bg-clip-text text-transparent">
                            Incredible India
                        </span>
                    </h1>
                    <p className="text-xl md:text-2xl text-white/90 max-w-2xl mx-auto leading-relaxed">
                        An AI-powered travel companion that transforms the way you explore India —
                        smarter planning, safer journeys, unforgettable memories.
                    </p>
                    <div className="mt-8 flex flex-wrap justify-center gap-4">
                        <span className="bg-white/20 backdrop-blur-sm px-5 py-2 rounded-full text-white text-sm font-medium flex items-center gap-2">
                            <Sparkles className="w-4 h-4" /> AI-Powered
                        </span>
                        <span className="bg-white/20 backdrop-blur-sm px-5 py-2 rounded-full text-white text-sm font-medium flex items-center gap-2">
                            <Globe className="w-4 h-4" /> 50+ Destinations
                        </span>
                        <span className="bg-white/20 backdrop-blur-sm px-5 py-2 rounded-full text-white text-sm font-medium flex items-center gap-2">
                            <Zap className="w-4 h-4" /> Real-Time Safety
                        </span>
                    </div>
                </div>
            </section>

            {/* Mission Section */}
            <section className="py-20 bg-gray-50">
                <div className="container mx-auto px-4 max-w-4xl">
                    <div className="text-center mb-12">
                        <h2 className="text-4xl font-bold text-gray-800 mb-4">
                            Our <span className="bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">Mission</span>
                        </h2>
                        <div className="w-20 h-1 bg-gradient-to-r from-orange-500 to-red-500 mx-auto rounded-full" />
                    </div>
                    <div className="grid md:grid-cols-2 gap-8 items-center">
                        <div>
                            <p className="text-lg text-gray-600 leading-relaxed mb-6">
                                India is a land of breathtaking diversity — from the snow-capped Himalayas to the tropical beaches
                                of Kerala, from ancient temples to bustling modern cities. Yet planning a trip across this vast
                                country can be overwhelming.
                            </p>
                            <p className="text-lg text-gray-600 leading-relaxed">
                                <strong className="text-gray-800">Incredible India</strong> solves this by combining
                                <strong className="text-orange-600"> AI-powered multi-agent technology</strong> with local expertise.
                                Our platform doesn't just list places — it <em>understands</em> your preferences and crafts
                                personalized, budget-aware, safety-conscious travel plans in seconds.
                            </p>
                        </div>
                        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
                            <h3 className="text-xl font-bold text-gray-800 mb-6">What Makes Us Different</h3>
                            <ul className="space-y-4">
                                {[
                                    'AI agents that research, plan, and budget for you',
                                    'Real-time safety monitoring with SOS alerts',
                                    'Collaborative planning with friends',
                                    'Verified local guide booking',
                                    'Smart chatbot for instant travel help',
                                ].map((item, i) => (
                                    <li key={i} className="flex items-start gap-3">
                                        <span className="mt-1 w-5 h-5 rounded-full bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center flex-shrink-0">
                                            <span className="text-white text-xs">✓</span>
                                        </span>
                                        <span className="text-gray-600">{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-20 bg-white">
                <div className="container mx-auto px-4 max-w-6xl">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-bold text-gray-800 mb-4">
                            Platform <span className="bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">Features</span>
                        </h2>
                        <p className="text-gray-500 text-lg max-w-2xl mx-auto">
                            Every feature is designed to make your India travel experience seamless, safe, and unforgettable.
                        </p>
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {features.map((feat, i) => (
                            <div
                                key={i}
                                className="group bg-white rounded-2xl border border-gray-100 p-8 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
                            >
                                <div className={`w-14 h-14 rounded-xl bg-gradient-to-r ${feat.color} flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-transform`}>
                                    {feat.icon}
                                </div>
                                <h3 className="text-xl font-bold text-gray-800 mb-3">{feat.title}</h3>
                                <p className="text-gray-500 leading-relaxed">{feat.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Tech Stack Section */}
            <section className="py-20 bg-gray-900 text-white">
                <div className="container mx-auto px-4 max-w-4xl">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-bold mb-4">
                            Powered By <span className="bg-gradient-to-r from-orange-400 to-red-400 bg-clip-text text-transparent">Modern Technology</span>
                        </h2>
                        <p className="text-gray-400 text-lg">
                            Built with cutting-edge tools and frameworks for performance, scalability, and intelligence.
                        </p>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                        {techStack.map((tech, i) => (
                            <div
                                key={i}
                                className="bg-gray-800/60 backdrop-blur-sm border border-gray-700 rounded-xl p-6 text-center hover:bg-gray-800 hover:border-orange-500/50 transition-all duration-300"
                            >
                                <h4 className="text-lg font-bold text-white mb-1">{tech.name}</h4>
                                <p className="text-sm text-gray-400">{tech.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 bg-gradient-to-r from-orange-500 to-red-500">
                <div className="container mx-auto px-4 text-center">
                    <h2 className="text-4xl font-bold text-white mb-4">Ready to Explore India?</h2>
                    <p className="text-white/80 text-lg mb-8 max-w-xl mx-auto">
                        Let our AI agents plan your perfect trip — personalized itineraries, smart budgets, and real-time safety, all in one place.
                    </p>
                    <button
                        onClick={onClose}
                        className="px-10 py-4 bg-white text-orange-600 rounded-full font-bold text-lg hover:shadow-2xl transform hover:scale-105 transition-all"
                    >
                        Start Planning Now →
                    </button>
                </div>
            </section>
        </div>
    );
};

export default AboutUs;
