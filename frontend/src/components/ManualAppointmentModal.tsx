import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { serviceAPI, appointmentAPI } from '../lib/api';
import { format, addDays } from 'date-fns';
import { X, User, Phone, Scissors, Calendar, Clock, Notebook, Sparkles } from 'lucide-react';

interface ManualAppointmentModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const ManualAppointmentModal: React.FC<ManualAppointmentModalProps> = ({ isOpen, onClose }) => {
    const queryClient = useQueryClient();
    const [formData, setFormData] = useState({
        clientName: '',
        clientPhone: '',
        serviceId: '',
        date: format(new Date(), 'yyyy-MM-dd'),
        startTime: '',
        notes: '',
    });

    const { data: services } = useQuery({
        queryKey: ['services'],
        queryFn: async () => {
            const res = await serviceAPI.getServices();
            return res.data;
        },
    });

    const { data: availableSlots, isLoading: loadingSlots } = useQuery({
        queryKey: ['availableSlots', formData.serviceId, formData.date],
        queryFn: async () => {
            const res = await appointmentAPI.getAvailableSlots(formData.serviceId, formData.date);
            return res.data;
        },
        enabled: !!formData.serviceId && !!formData.date && isOpen,
    });

    const createMutation = useMutation({
        mutationFn: (data: any) => appointmentAPI.createManualAppointment(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['allAppointments'] });
            alert('Appointment created successfully!');
            onClose();
            setFormData({
                clientName: '',
                clientPhone: '',
                serviceId: '',
                date: format(new Date(), 'yyyy-MM-dd'),
                startTime: '',
                notes: '',
            });
        },
        onError: (error: any) => {
            alert(error.response?.data?.message || 'Failed to create appointment');
        },
    });

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.serviceId || !formData.date || !formData.startTime || !formData.clientName) {
            alert('Please fill in all required fields');
            return;
        }
        createMutation.mutate(formData);
    };

    // Generate next 30 days
    const dates = Array.from({ length: 30 }, (_, i) => {
        const date = addDays(new Date(), i);
        return {
            value: format(date, 'yyyy-MM-dd'),
            label: format(date, 'EEE, MMM d'),
        };
    });

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-md" onClick={onClose} />

            <div className="relative bg-white rounded-[2.5rem] shadow-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh] border border-gray-100 animate-in zoom-in-95 duration-300">
                {/* Header */}
                <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <div>
                        <div className="flex items-center gap-2 text-primary-600 font-black text-[10px] uppercase tracking-widest mb-1">
                            <Sparkles className="w-3.5 h-3.5" />
                            Direct Entry
                        </div>
                        <h2 className="text-2xl font-black text-gray-900 tracking-tight">Manual Booking</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-10 h-10 flex items-center justify-center rounded-2xl bg-white border border-gray-100 text-gray-400 hover:text-gray-900 transition-all hover:scale-110 active:scale-90"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6 overflow-y-auto font-medium">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-xs font-black uppercase text-gray-400 tracking-widest px-1">
                                <User className="w-3.5 h-3.5" /> Client Name *
                            </label>
                            <input
                                type="text"
                                required
                                value={formData.clientName}
                                onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                                className="w-full bg-gray-50 border border-transparent focus:border-primary-600 focus:bg-white rounded-2xl px-5 py-3.5 outline-none transition-all placeholder:text-gray-300"
                                placeholder="e.g. Amanda Smith"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-xs font-black uppercase text-gray-400 tracking-widest px-1">
                                <Phone className="w-3.5 h-3.5" /> Phone Number
                            </label>
                            <input
                                type="tel"
                                value={formData.clientPhone}
                                onChange={(e) => setFormData({ ...formData, clientPhone: e.target.value })}
                                className="w-full bg-gray-50 border border-transparent focus:border-primary-600 focus:bg-white rounded-2xl px-5 py-3.5 outline-none transition-all placeholder:text-gray-300"
                                placeholder="+94 77 123 4567"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="flex items-center gap-2 text-xs font-black uppercase text-gray-400 tracking-widest px-1">
                            <Scissors className="w-3.5 h-3.5" /> Select Service *
                        </label>
                        <select
                            required
                            value={formData.serviceId}
                            onChange={(e) => setFormData({ ...formData, serviceId: e.target.value, startTime: '' })}
                            className="w-full bg-gray-50 border border-transparent focus:border-primary-600 focus:bg-white rounded-2xl px-5 py-3.5 outline-none transition-all appearance-none cursor-pointer"
                        >
                            <option value="">Choose a styling service...</option>
                            {services?.map((service: any) => (
                                <option key={service.id} value={service.id}>
                                    {service.name} (Rs.{service.price} • {service.durationMinutes}m)
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-xs font-black uppercase text-gray-400 tracking-widest px-1">
                                <Calendar className="w-3.5 h-3.5" /> Date *
                            </label>
                            <select
                                value={formData.date}
                                onChange={(e) => setFormData({ ...formData, date: e.target.value, startTime: '' })}
                                className="w-full bg-gray-50 border border-transparent focus:border-primary-600 focus:bg-white rounded-2xl px-5 py-3.5 outline-none transition-all appearance-none cursor-pointer"
                            >
                                {dates.map((d) => (
                                    <option key={d.value} value={d.value}>{d.label}</option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-xs font-black uppercase text-gray-400 tracking-widest px-1">
                                <Clock className="w-3.5 h-3.5" /> Time Slot *
                            </label>
                            <select
                                required
                                disabled={!formData.serviceId || loadingSlots}
                                value={formData.startTime}
                                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                                className="w-full bg-gray-50 border border-transparent focus:border-primary-600 focus:bg-white rounded-2xl px-5 py-3.5 outline-none transition-all appearance-none cursor-pointer disabled:opacity-50"
                            >
                                <option value="">Select time...</option>
                                {availableSlots?.availableSlots?.map((time: string) => (
                                    <option key={time} value={time}>{time}</option>
                                ))}
                                {!loadingSlots && availableSlots?.availableSlots?.length === 0 && (
                                    <option disabled>None available</option>
                                )}
                            </select>
                            {loadingSlots && <p className="text-[10px] text-primary-600 font-black animate-pulse px-1">Syncing slots...</p>}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="flex items-center gap-2 text-xs font-black uppercase text-gray-400 tracking-widest px-1">
                            <Notebook className="w-3.5 h-3.5" /> Internal Notes
                        </label>
                        <textarea
                            value={formData.notes}
                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            className="w-full bg-gray-50 border border-transparent focus:border-primary-600 focus:bg-white rounded-2xl px-5 py-3.5 outline-none transition-all placeholder:text-gray-300 min-h-[100px]"
                            placeholder="Add specific instructions or caller details..."
                        />
                    </div>

                    <div className="pt-4 flex gap-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-6 py-4 border-2 border-gray-100 rounded-2xl text-gray-400 font-bold hover:text-gray-900 hover:border-gray-200 transition-all active:scale-95"
                        >
                            Back
                        </button>
                        <button
                            type="submit"
                            disabled={createMutation.isPending || !formData.startTime}
                            className="flex-[2] bg-gray-900 text-white px-6 py-4 rounded-2xl font-black shadow-xl shadow-gray-200 hover:bg-black transition-all active:scale-[0.98] disabled:opacity-50"
                        >
                            {createMutation.isPending ? 'Processing...' : 'Reserve Spot'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ManualAppointmentModal;
