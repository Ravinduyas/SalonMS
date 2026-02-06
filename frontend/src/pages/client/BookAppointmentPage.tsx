import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { serviceAPI, appointmentAPI } from '../../lib/api';
import { format, addDays } from 'date-fns';
import {
    Scissors,
    Calendar,
    Clock,
    CheckCircle2,
    ChevronLeft,
    Info,
    Star,
    Sparkles,
    ArrowRight
} from 'lucide-react';

const BookAppointmentPage: React.FC = () => {
    const [step, setStep] = useState(1);
    const [selectedService, setSelectedService] = useState<any>(null);
    const [selectedDate, setSelectedDate] = useState('');
    const [selectedTime, setSelectedTime] = useState('');
    const [clientName, setClientName] = useState('');
    const [clientPhone, setClientPhone] = useState('');
    const [notes, setNotes] = useState('');
    const queryClient = useQueryClient();

    const { data: services } = useQuery({
        queryKey: ['services'],
        queryFn: async () => {
            const res = await serviceAPI.getServices();
            return res.data;
        },
    });

    const { data: availableSlots, isLoading: loadingSlots } = useQuery({
        queryKey: ['availableSlots', selectedService?.id, selectedDate],
        queryFn: async () => {
            const res = await appointmentAPI.getAvailableSlots(selectedService.id, selectedDate);
            return res.data;
        },
        enabled: !!selectedService && !!selectedDate,
    });

    const bookMutation = useMutation({
        mutationFn: (data: any) => appointmentAPI.createAppointment(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['myAppointments'] });
            alert('Appointment booked successfully!');
            resetForm();
        },
        onError: (error: any) => {
            alert(error.response?.data?.message || 'Failed to book appointment');
        },
    });

    const resetForm = () => {
        setStep(1);
        setSelectedService(null);
        setSelectedDate('');
        setSelectedTime('');
        setClientName('');
        setClientPhone('');
        setNotes('');
    };

    const handleBook = () => {
        if (!clientName || !clientPhone) {
            alert('Please provide your name and WhatsApp number');
            return;
        }
        bookMutation.mutate({
            serviceId: selectedService.id,
            date: selectedDate,
            startTime: selectedTime,
            clientName,
            clientPhone,
            notes,
        });
    };

    // Generate next 14 days
    const dates = Array.from({ length: 14 }, (_, i) => {
        const date = addDays(new Date(), i);
        return {
            value: format(date, 'yyyy-MM-dd'),
            label: format(date, 'EEE, MMM d'),
        };
    });

    const steps = [
        { id: 1, name: 'Service', icon: Scissors },
        { id: 2, name: 'Date', icon: Calendar },
        { id: 3, name: 'Time', icon: Clock },
        { id: 4, name: 'Details', icon: CheckCircle2 },
    ];

    return (
        <div className="max-w-4xl mx-auto space-y-8 lg:space-y-12">
            <div className="text-center px-4">
                <div className="inline-flex items-center gap-2 bg-primary-50 text-primary-600 px-3 py-1 lg:px-4 lg:py-1.5 rounded-full text-[10px] lg:text-xs font-black uppercase tracking-widest mb-4 border border-primary-100">
                    <Sparkles className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                    Reservation
                </div>
                <h1 className="text-3xl lg:text-5xl font-black text-gray-900 tracking-tight mb-3 lg:mb-4">Book Experience</h1>
                <p className="text-sm lg:text-base text-gray-500 font-medium">Select your preferred service and schedule your visit.</p>
            </div>

            {/* Premium Progress Bar */}
            <div className="flex items-center justify-between mb-16 relative px-4 lg:px-10">
                <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gray-100 -translate-y-1/2 z-0" />
                <div
                    className="absolute top-1/2 left-0 h-0.5 bg-primary-600 -translate-y-1/2 z-0 transition-all duration-500 ease-in-out"
                    style={{ width: `${((step - 1) / (steps.length - 1)) * 100}%` }}
                />
                {steps.map((s) => (
                    <div key={s.id} className="relative z-10 flex flex-col items-center">
                        <div
                            className={`w-10 h-10 lg:w-14 lg:h-14 rounded-xl lg:rounded-2xl flex items-center justify-center transition-all duration-500 border-2 lg:border-4 ${step >= s.id
                                ? 'bg-primary-600 text-white border-white shadow-xl shadow-primary-200'
                                : 'bg-white text-gray-400 border-gray-100'
                                }`}
                        >
                            <s.icon className="w-4 h-4 lg:w-6 lg:h-6" />
                        </div>
                        <span className={`absolute -bottom-6 lg:-bottom-8 text-[8px] lg:text-[10px] font-black uppercase tracking-widest whitespace-nowrap ${step >= s.id ? 'text-primary-600' : 'text-gray-400'}`}>
                            {s.name}
                        </span>
                    </div>
                ))}
            </div>

            <div className="bg-white rounded-2xl lg:rounded-[3rem] p-6 lg:p-12 shadow-2xl shadow-gray-100 border border-gray-100 transition-all min-h-[400px] lg:min-h-[500px]">
                {/* Step 1: Select Service */}
                {step === 1 && (
                    <div className="space-y-6 lg:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="flex justify-between items-end mb-4">
                            <h2 className="text-2xl lg:text-3xl font-black text-gray-900 tracking-tight">Choose Styling</h2>
                            <Info className="text-gray-300 w-5 h-5 hidden sm:block" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
                            {services?.map((service: any) => (
                                <button
                                    key={service.id}
                                    onClick={() => {
                                        setSelectedService(service);
                                        setStep(2);
                                    }}
                                    className={`group p-6 lg:p-8 rounded-xl lg:rounded-[2rem] border-2 text-left transition-all duration-300 ${selectedService?.id === service.id
                                        ? 'border-primary-600 bg-primary-50/50 shadow-inner'
                                        : 'border-gray-50 bg-gray-50/30 hover:border-primary-200 hover:bg-white hover:shadow-xl hover:shadow-primary-100/30'
                                        }`}
                                >
                                    <div className="w-10 h-10 lg:w-12 lg:h-12 bg-white rounded-xl lg:rounded-2xl flex items-center justify-center text-primary-600 mb-4 lg:mb-6 shadow-sm border border-gray-100 group-hover:scale-110 transition-transform">
                                        <Scissors className="w-5 h-5 lg:w-6 lg:h-6" />
                                    </div>
                                    <h3 className="font-bold text-lg lg:text-xl text-gray-900 mb-1 lg:mb-2 truncate">{service.name}</h3>
                                    <p className="text-xs lg:text-sm text-gray-500 font-medium mb-4 lg:mb-6 line-clamp-2">{service.description}</p>
                                    <div className="flex justify-between items-end">
                                        <div className="flex flex-col">
                                            <span className="text-[9px] lg:text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5 lg:mb-1">Fee</span>
                                            <span className="text-xl lg:text-2xl font-black text-primary-600">Rs.{service.price}</span>
                                        </div>
                                        <div className="bg-white px-2.5 py-1 lg:px-3 lg:py-1.5 rounded-lg lg:rounded-xl text-[10px] lg:text-xs font-bold text-gray-600 flex items-center gap-1.5 border border-gray-100">
                                            <Clock className="w-3 h-3 lg:w-3.5 lg:h-3.5 text-gray-400" />
                                            {service.durationMinutes}m
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Step 2: Select Date */}
                {step === 2 && (
                    <div className="space-y-6 lg:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="flex justify-between items-end mb-4">
                            <h2 className="text-2xl lg:text-3xl font-black text-gray-900 tracking-tight">Select Date</h2>
                            <Calendar className="text-primary-600 w-6 h-6" />
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 lg:gap-4">
                            {dates.map((date) => (
                                <button
                                    key={date.value}
                                    onClick={() => {
                                        setSelectedDate(date.value);
                                        setStep(3);
                                    }}
                                    className={`p-4 lg:p-6 rounded-xl lg:rounded-[1.5rem] border-2 text-center transition-all duration-300 flex flex-col items-center gap-1 lg:gap-2 ${selectedDate === date.value
                                        ? 'border-primary-600 bg-primary-600 text-white shadow-xl shadow-primary-200'
                                        : 'border-gray-50 bg-gray-50/50 hover:border-primary-200 hover:bg-white text-gray-600 hover:text-primary-600'
                                        }`}
                                >
                                    <span className={`text-[9px] lg:text-[10px] font-black uppercase tracking-widest ${selectedDate === date.value ? 'text-white/80' : 'text-gray-400'}`}>
                                        {date.label.split(', ')[0]}
                                    </span>
                                    <span className="text-base lg:text-lg font-bold">
                                        {date.label.split(', ')[1]}
                                    </span>
                                </button>
                            ))}
                        </div>
                        <button onClick={() => setStep(1)} className="group mt-6 lg:mt-10 flex items-center gap-2 text-gray-400 font-bold hover:text-gray-900 transition-colors text-sm lg:text-base">
                            <ChevronLeft className="w-4 h-4 lg:w-5 lg:h-5 transition-transform group-hover:-translate-x-1" />
                            Change Service
                        </button>
                    </div>
                )}

                {/* Step 3: Select Time */}
                {step === 3 && (
                    <div className="space-y-6 lg:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="flex justify-between items-end mb-4">
                            <h2 className="text-2xl lg:text-3xl font-black text-gray-900 tracking-tight">Pick Arrival</h2>
                            <Clock className="text-primary-600 w-6 h-6" />
                        </div>
                        {loadingSlots ? (
                            <div className="flex flex-col items-center justify-center py-16 lg:py-20">
                                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600 mb-4" />
                                <p className="text-sm lg:text-base text-gray-500 font-medium">Consulting our schedule...</p>
                            </div>
                        ) : availableSlots?.availableSlots?.length > 0 ? (
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 lg:gap-4">
                                {availableSlots.availableSlots.map((time: string) => (
                                    <button
                                        key={time}
                                        onClick={() => {
                                            setSelectedTime(time);
                                            setStep(4);
                                        }}
                                        className={`p-3 lg:p-4 rounded-xl lg:rounded-2xl border-2 text-center transition-all duration-300 font-bold text-sm lg:text-base ${selectedTime === time
                                            ? 'border-primary-600 bg-primary-600 text-white shadow-xl shadow-primary-200'
                                            : 'border-gray-50 bg-gray-50/50 hover:border-primary-200 hover:bg-white text-gray-600 hover:text-primary-600'
                                            }`}
                                    >
                                        {time}
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-16 lg:py-20 bg-gray-50 rounded-2xl lg:rounded-[2rem] border border-dashed border-gray-200 px-4">
                                <Info className="w-10 h-10 lg:w-12 lg:h-12 text-gray-300 mx-auto mb-4" />
                                <p className="text-sm lg:text-base text-gray-500 font-bold">No slots available for this date.</p>
                                <button onClick={() => setStep(2)} className="mt-4 text-primary-600 font-black text-xs lg:text-sm uppercase tracking-widest px-6 py-2">
                                    Change Date
                                </button>
                            </div>
                        )}
                        <button onClick={() => setStep(2)} className="group mt-6 lg:mt-10 flex items-center gap-2 text-gray-400 font-bold hover:text-gray-900 transition-colors text-sm lg:text-base">
                            <ChevronLeft className="w-4 h-4 lg:w-5 lg:h-5 transition-transform group-hover:-translate-x-1" />
                            Back to Dates
                        </button>
                    </div>
                )}

                {/* Step 4: Details & Confirm */}
                {step === 4 && (
                    <div className="space-y-6 lg:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="flex justify-between items-end mb-4">
                            <h2 className="text-2xl lg:text-3xl font-black text-gray-900 tracking-tight">Your Details</h2>
                            <Star className="text-yellow-400 w-5 h-5 lg:w-6 lg:h-6 fill-current" />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-10">
                            <div className="space-y-6">
                                <div className="p-6 lg:p-8 bg-gray-50/50 rounded-2xl lg:rounded-[2.5rem] border border-gray-100 space-y-4 lg:space-y-6">
                                    <div className="flex justify-between items-center pb-3 lg:pb-4 border-b border-gray-100">
                                        <span className="text-[9px] lg:text-xs font-black uppercase text-gray-400 tracking-widest">Service</span>
                                        <span className="text-sm lg:text-base font-bold text-gray-900 truncate ml-4 text-right">{selectedService?.name}</span>
                                    </div>
                                    <div className="flex justify-between items-center pb-3 lg:pb-4 border-b border-gray-100">
                                        <span className="text-[9px] lg:text-xs font-black uppercase text-gray-400 tracking-widest">Date</span>
                                        <span className="text-sm lg:text-base font-bold text-gray-900">{selectedDate ? format(new Date(selectedDate), 'EEEE, MMM d') : ''}</span>
                                    </div>
                                    <div className="flex justify-between items-center pb-3 lg:pb-4 border-b border-gray-100">
                                        <span className="text-[9px] lg:text-xs font-black uppercase text-gray-400 tracking-widest">Time</span>
                                        <span className="text-sm lg:text-base font-bold text-gray-900">{selectedTime}</span>
                                    </div>
                                    <div className="flex justify-between items-center pt-2">
                                        <span className="text-[9px] lg:text-xs font-black uppercase text-gray-400 tracking-widest">Total</span>
                                        <span className="text-2xl lg:text-4xl font-black text-primary-600 font-mono">Rs.{selectedService?.price}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-5">
                                <div className="space-y-2">
                                    <label className="text-[10px] lg:text-xs font-black uppercase text-gray-400 tracking-widest px-2">
                                        Full Name
                                    </label>
                                    <input
                                        type="text"
                                        value={clientName}
                                        onChange={(e) => setClientName(e.target.value)}
                                        className="w-full bg-gray-50 border-2 border-transparent rounded-xl lg:rounded-2xl py-3 lg:py-4 px-4 focus:bg-white focus:border-primary-600 focus:ring-0 transition-all font-bold text-gray-900 outline-none"
                                        placeholder="John Doe"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] lg:text-xs font-black uppercase text-gray-400 tracking-widest px-2">
                                        WhatsApp Number
                                    </label>
                                    <input
                                        type="tel"
                                        value={clientPhone}
                                        onChange={(e) => setClientPhone(e.target.value)}
                                        className="w-full bg-gray-50 border-2 border-transparent rounded-xl lg:rounded-2xl py-3 lg:py-4 px-4 focus:bg-white focus:border-primary-600 focus:ring-0 transition-all font-bold text-gray-900 outline-none"
                                        placeholder="+91 XXXXX XXXXX"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] lg:text-xs font-black uppercase text-gray-400 tracking-widest px-2">
                                        Styling Notes (Optional)
                                    </label>
                                    <textarea
                                        value={notes}
                                        onChange={(e) => setNotes(e.target.value)}
                                        className="w-full bg-gray-50 border-2 border-transparent rounded-xl lg:rounded-2xl p-4 focus:bg-white focus:border-primary-600 focus:ring-0 transition-all font-medium text-sm text-gray-600 outline-none min-h-[100px]"
                                        placeholder="Any special requests?"
                                    />
                                </div>

                                <div className="flex gap-4 pt-2">
                                    <button
                                        onClick={() => setStep(3)}
                                        className="w-14 h-14 lg:w-16 lg:h-16 border-2 border-gray-100 rounded-xl lg:rounded-2xl text-gray-400 hover:text-gray-900 hover:border-gray-200 transition-all flex items-center justify-center shrink-0"
                                    >
                                        <ChevronLeft className="w-6 h-6" />
                                    </button>
                                    <button
                                        onClick={handleBook}
                                        disabled={bookMutation.isPending}
                                        className="flex-1 h-14 lg:h-16 bg-gray-900 hover:bg-black text-white rounded-xl lg:rounded-2xl font-black text-base lg:text-lg shadow-xl shadow-gray-200 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-3"
                                    >
                                        {bookMutation.isPending ? 'Processing...' : 'Confirm Booking'}
                                        {!bookMutation.isPending && <ArrowRight className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );

};

export default BookAppointmentPage;
