import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { appointmentAPI } from '../../lib/api';
import { format } from 'date-fns';
import { Calendar, Clock, CreditCard, AlertCircle, CheckCircle2, XCircle, Clock4, History, Scissors } from 'lucide-react';

const MyAppointmentsPage: React.FC = () => {
    const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
    const queryClient = useQueryClient();

    const { data: appointments, isLoading } = useQuery({
        queryKey: ['myAppointments'],
        queryFn: async () => {
            const res = await appointmentAPI.getMyAppointments();
            return res.data;
        },
    });

    const cancelMutation = useMutation({
        mutationFn: (id: string) => appointmentAPI.cancelAppointment(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['myAppointments'] });
            alert('Appointment cancelled successfully');
        },
        onError: (error: any) => {
            alert(error.response?.data?.message || 'Failed to cancel appointment');
        },
    });

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
                <p className="text-gray-500 font-medium">Loading your appointments...</p>
            </div>
        );
    }

    const displayAppointments = tab === 'upcoming' ? appointments?.upcoming : appointments?.past;

    const getStatusStyles = (status: string) => {
        const styles: Record<string, string> = {
            PENDING: 'bg-yellow-50 text-yellow-700 border-yellow-100',
            CONFIRMED: 'bg-green-50 text-green-700 border-green-100',
            REJECTED: 'bg-red-50 text-red-700 border-red-100',
            POSTPONED: 'bg-orange-50 text-orange-700 border-orange-100',
            COMPLETED: 'bg-blue-50 text-blue-700 border-blue-100',
            CANCELLED: 'bg-gray-50 text-gray-500 border-gray-100',
        };
        return styles[status] || 'bg-gray-50 text-gray-700 border-gray-100';
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'CONFIRMED': return <CheckCircle2 className="w-4 h-4" />;
            case 'CANCELLED':
            case 'REJECTED': return <XCircle className="w-4 h-4" />;
            case 'PENDING': return <Clock4 className="w-4 h-4" />;
            case 'COMPLETED': return <CheckCircle2 className="w-4 h-4" />;
            default: return <AlertCircle className="w-4 h-4" />;
        }
    };

    return (
        <div className="max-w-5xl mx-auto space-y-6 lg:space-y-10">
            <div className="px-4">
                <h1 className="text-3xl lg:text-4xl font-black text-gray-900 tracking-tight">My Appointments</h1>
                <p className="text-sm lg:text-lg text-gray-500 mt-1 lg:mt-2 font-medium">Keep track of your salon sessions.</p>
            </div>

            {/* Premium Tabs */}
            <div className="px-4 overflow-x-auto pb-2 scrollbar-none">
                <div className="flex p-1 lg:p-1.5 bg-gray-100/80 backdrop-blur-sm rounded-xl lg:rounded-2xl w-fit border border-gray-200/50">
                    <button
                        onClick={() => setTab('upcoming')}
                        className={`flex items-center gap-2 px-4 lg:px-6 py-2 lg:py-2.5 rounded-lg lg:rounded-[0.9rem] text-xs lg:text-sm font-bold transition-all duration-300 whitespace-nowrap ${tab === 'upcoming'
                            ? 'bg-white text-primary-600 shadow-sm'
                            : 'text-gray-500 hover:text-gray-900'
                            }`}
                    >
                        <Calendar className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                        Upcoming
                        <span className={`ml-1 text-[9px] lg:text-[10px] px-1.5 py-0.5 rounded-full ${tab === 'upcoming' ? 'bg-primary-50 text-primary-600' : 'bg-gray-200 text-gray-500'}`}>
                            {appointments?.upcoming?.length || 0}
                        </span>
                    </button>
                    <button
                        onClick={() => setTab('past')}
                        className={`flex items-center gap-2 px-4 lg:px-6 py-2 lg:py-2.5 rounded-lg lg:rounded-[0.9rem] text-xs lg:text-sm font-bold transition-all duration-300 whitespace-nowrap ${tab === 'past'
                            ? 'bg-white text-primary-600 shadow-sm'
                            : 'text-gray-500 hover:text-gray-900'
                            }`}
                    >
                        <History className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                        History
                        <span className={`ml-1 text-[9px] lg:text-[10px] px-1.5 py-0.5 rounded-full ${tab === 'past' ? 'bg-primary-50 text-primary-600' : 'bg-gray-200 text-gray-500'}`}>
                            {appointments?.past?.length || 0}
                        </span>
                    </button>
                </div>
            </div>

            {/* Appointments List */}
            <div className="px-4">
                {displayAppointments?.length === 0 ? (
                    <div className="text-center py-16 lg:py-24 bg-white rounded-2xl lg:rounded-[3rem] border border-gray-100 shadow-sm px-4">
                        <div className="w-16 h-16 lg:w-20 lg:h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 lg:mb-6 text-gray-300">
                            <Calendar className="w-8 h-8 lg:w-10 lg:h-10" />
                        </div>
                        <h3 className="text-lg lg:text-xl font-bold text-gray-400">No {tab} appointments</h3>
                        <p className="text-sm lg:text-base text-gray-500 mt-2">Ready for a transformation? Book a service today!</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
                        {displayAppointments?.map((appointment: any) => (
                            <div key={appointment.id} className="group relative bg-white rounded-2xl lg:rounded-[2rem] p-6 lg:p-8 border border-gray-100 hover:border-primary-100 transition-all duration-300 shadow-sm lg:hover:shadow-2xl lg:hover:shadow-primary-100/50">
                                <div className="flex justify-between items-start mb-4 lg:mb-6">
                                    <div className="w-10 h-10 lg:w-12 lg:h-12 bg-primary-50 rounded-xl lg:rounded-2xl flex items-center justify-center text-primary-600">
                                        <Scissors className="w-5 h-5 lg:w-6 lg:h-6" />
                                    </div>
                                    <div className={`flex items-center gap-1 lg:gap-1.5 px-2.5 lg:px-3 py-1 lg:py-1.5 rounded-lg lg:rounded-xl border text-[8px] lg:text-[10px] font-black uppercase tracking-tight ${getStatusStyles(appointment.status)}`}>
                                        {getStatusIcon(appointment.status)}
                                        {appointment.status}
                                    </div>
                                </div>

                                <h3 className="text-xl lg:text-2xl font-bold text-gray-900 mb-3 lg:mb-4">{appointment.service.name}</h3>

                                <div className="space-y-3 lg:space-y-4 mb-6 lg:mb-8">
                                    <div className="flex items-center gap-3 text-xs lg:text-sm text-gray-600 font-medium">
                                        <Calendar className="w-4 h-4 text-gray-400 shrink-0" />
                                        <span>{format(new Date(appointment.date), 'EEEE, MMM d, yyyy')}</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-xs lg:text-sm text-gray-600 font-medium">
                                        <Clock className="w-4 h-4 text-gray-400 shrink-0" />
                                        <div className="flex items-center gap-2">
                                            <span className="text-gray-900 font-bold">{appointment.startTime} - {appointment.endTime}</span>
                                            <span className="text-[10px] text-gray-400 bg-gray-50 px-1.5 py-0.5 rounded border border-gray-100">{appointment.service.durationMinutes}m</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm lg:text-base text-gray-900 font-bold">
                                        <CreditCard className="w-4 h-4 text-gray-400 shrink-0" />
                                        <span className="text-primary-600">Rs.{appointment.service.price}</span>
                                    </div>
                                    {appointment.notes && (
                                        <div className="p-3 lg:p-4 bg-gray-50 rounded-xl lg:rounded-2xl text-[11px] lg:text-sm text-gray-500 font-medium italic">
                                            "{appointment.notes}"
                                        </div>
                                    )}
                                </div>

                                {tab === 'upcoming' && appointment.status !== 'CANCELLED' && (
                                    <button
                                        onClick={() => {
                                            if (confirm('Are you sure you want to cancel this appointment?')) {
                                                cancelMutation.mutate(appointment.id);
                                            }
                                        }}
                                        disabled={cancelMutation.isPending}
                                        className="w-full flex items-center justify-center gap-2 py-3 lg:py-3.5 border border-red-100 text-red-500 font-bold rounded-xl lg:rounded-2xl hover:bg-red-50 transition-all duration-300 disabled:opacity-50 text-xs lg:text-sm"
                                    >
                                        <XCircle className="w-4 h-4 lg:w-5 lg:h-5" />
                                        Cancel Booking
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyAppointmentsPage;
