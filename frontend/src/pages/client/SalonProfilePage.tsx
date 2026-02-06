import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { salonAPI, serviceAPI } from '../../lib/api';
import { MapPin, Clock, Star, ArrowRight, Scissors } from 'lucide-react';

const SalonProfilePage: React.FC = () => {
    const navigate = useNavigate();

    const { data: salon, isLoading: loadingSalon } = useQuery({
        queryKey: ['salon'],
        queryFn: async () => {
            const res = await salonAPI.getSalon();
            return res.data;
        },
    });

    const { data: services, isLoading: loadingServices } = useQuery({
        queryKey: ['services'],
        queryFn: async () => {
            const res = await serviceAPI.getServices();
            return res.data;
        },
    });

    if (loadingSalon || loadingServices) {
        return (
            <div className="flex justify-center items-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    const workingHours = salon?.workingHours || {};
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

    const todayDay = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();

    return (
        <div className="max-w-6xl mx-auto space-y-8 lg:space-y-12 pb-10 lg:pb-20">
            {/* Hero Section */}
            <div className="relative overflow-hidden rounded-2xl lg:rounded-[2.5rem] bg-gray-900 aspect-video lg:aspect-[21/9] flex items-center shadow-2xl">
                <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-gray-900 via-gray-900/60 to-transparent z-10" />
                <div className="relative z-20 p-6 lg:p-20 text-white max-w-2xl mt-auto lg:mt-0">
                    <div className="inline-flex items-center gap-2 bg-primary-600/20 text-primary-400 px-3 py-1 lg:px-4 lg:py-1.5 rounded-full text-[10px] lg:text-sm font-bold mb-4 lg:mb-6 border border-primary-400/20 backdrop-blur-md uppercase tracking-widest">
                        <Star className="w-3.5 h-3.5 lg:w-4 lg:h-4 fill-current" />
                        <span>Highly Rated Salon</span>
                    </div>
                    <h1 className="text-3xl lg:text-7xl font-black mb-4 lg:mb-6 tracking-tight leading-tight">{salon?.name}</h1>
                    <div className="flex flex-wrap items-center gap-4 lg:gap-6 text-gray-300">
                        <div className="flex items-center gap-2 text-xs lg:text-base font-medium">
                            <MapPin className="w-4 h-4 lg:w-5 lg:h-5 text-primary-500" />
                            <span>{salon?.location}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs lg:text-base font-medium">
                            <Clock className="w-4 h-4 lg:w-5 lg:h-5 text-primary-500" />
                            <span>Open Today: {workingHours[todayDay]?.isOpen ? 'Available' : 'Closed'}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 items-start px-4 lg:px-0">
                {/* Left: About & Hours */}
                <div className="lg:col-span-1 space-y-6 lg:space-y-8 order-2 lg:order-1">
                    <div className="bg-white rounded-2xl lg:rounded-3xl p-6 lg:p-8 border border-gray-100 shadow-sm">
                        <h2 className="text-lg lg:text-xl font-bold text-gray-900 mb-4 lg:mb-6 flex items-center gap-2">
                            <ArrowRight className="w-4 h-4 lg:w-5 lg:h-5 text-primary-600" />
                            About Us
                        </h2>
                        <p className="text-sm lg:text-base text-gray-600 leading-relaxed font-medium">
                            {salon?.description || "Welcome to our salon where we provide premium hair and beauty services tailored to your style."}
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl lg:rounded-3xl p-6 lg:p-8 border border-gray-100 shadow-sm">
                        <h2 className="text-lg lg:text-xl font-bold text-gray-900 mb-4 lg:mb-6 flex items-center gap-2">
                            <Clock className="w-4 h-4 lg:w-5 lg:h-5 text-primary-600" />
                            Business Hours
                        </h2>
                        <div className="space-y-2 lg:space-y-3">
                            {days.map((day) => {
                                const schedule = workingHours[day];
                                const isCurrentDay = todayDay === day;
                                return (
                                    <div key={day} className={`flex justify-between items-center p-2.5 lg:p-3 rounded-xl transition-all ${isCurrentDay ? 'bg-primary-50 text-primary-700 font-bold' : 'text-gray-600'}`}>
                                        <span className="capitalize text-xs lg:text-sm font-bold">{day}</span>
                                        <span className={`text-xs lg:text-sm font-medium ${schedule?.isOpen ? 'opacity-100' : 'text-gray-400'}`}>
                                            {schedule?.isOpen ? `${schedule.open} - ${schedule.close}` : 'Closed'}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Right: Services */}
                <div className="lg:col-span-2 space-y-6 lg:space-y-8 order-1 lg:order-2">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 lg:gap-0">
                        <h2 className="text-2xl lg:text-3xl font-black text-gray-900 tracking-tight">Our Services</h2>
                        <button
                            onClick={() => navigate('/book')}
                            className="w-full sm:w-auto bg-gray-900 hover:bg-black text-white px-8 h-14 lg:h-16 rounded-xl lg:rounded-2xl font-bold transition-all shadow-xl shadow-gray-200 flex items-center justify-center gap-2 group text-sm lg:text-base"
                        >
                            Book Experience
                            <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
                        {services?.map((service: any) => (
                            <div key={service.id} className="group bg-white rounded-2xl lg:rounded-[2rem] p-6 lg:p-8 border border-gray-100 hover:border-primary-100 transition-all duration-300 shadow-sm lg:hover:shadow-2xl lg:hover:shadow-primary-100/50">
                                <div className="w-10 h-10 lg:w-12 lg:h-12 bg-gray-50 rounded-xl lg:rounded-2xl flex items-center justify-center text-primary-600 mb-4 lg:mb-6 group-hover:scale-110 transition-transform">
                                    <Scissors className="w-5 h-5 lg:w-6 lg:h-6" />
                                </div>
                                <h3 className="text-lg lg:text-xl font-bold text-gray-900 mb-2 truncate">{service.name}</h3>
                                {service.description && (
                                    <p className="text-gray-500 text-xs lg:text-sm mb-4 lg:mb-6 line-clamp-2 font-medium">{service.description}</p>
                                )}
                                <div className="flex justify-between items-end">
                                    <div className="flex flex-col">
                                        <span className="text-[9px] lg:text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Exchange</span>
                                        <span className="text-xl lg:text-2xl font-black text-primary-600 font-mono">Rs.{service.price}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-lg lg:rounded-xl text-[10px] lg:text-xs font-bold text-gray-700">
                                        <Clock className="w-3.5 h-3.5 text-gray-400" />
                                        {service.durationMinutes}m
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SalonProfilePage;
