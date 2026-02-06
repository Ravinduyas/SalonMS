import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { appointmentAPI } from '../../lib/api';
import { format, startOfToday, endOfToday, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';
import ManualAppointmentModal from '../../components/ManualAppointmentModal';
import PaymentModal from '../../components/PaymentModal';
import {
    Calendar,
    Clock,
    CheckCircle2,
    XCircle,
    User,
    Phone,
    Scissors,
    Plus,
    MoreHorizontal,
    Filter,
    ChevronDown,
    CalendarDays,
    Timer,
    CheckCheck,
} from 'lucide-react';

const AppointmentsCalendarPage: React.FC = () => {
    const queryClient = useQueryClient();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [selectedAppointment, setSelectedAppointment] = useState<any>(null);

    // Filter states
    const [statusFilter, setStatusFilter] = useState<string>('ALL');
    const [dateRangeFilter, setDateRangeFilter] = useState<string>('today');
    const [customStartDate, setCustomStartDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'));
    const [customEndDate, setCustomEndDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'));

    const getDateRange = () => {
        const today = new Date();
        switch (dateRangeFilter) {
            case 'today':
                return {
                    startDate: format(startOfToday(), 'yyyy-MM-dd'),
                    endDate: format(endOfToday(), 'yyyy-MM-dd'),
                };
            case 'week':
                return {
                    startDate: format(startOfWeek(today, { weekStartsOn: 1 }), 'yyyy-MM-dd'),
                    endDate: format(endOfWeek(today, { weekStartsOn: 1 }), 'yyyy-MM-dd'),
                };
            case 'month':
                return {
                    startDate: format(startOfMonth(today), 'yyyy-MM-dd'),
                    endDate: format(endOfMonth(today), 'yyyy-MM-dd'),
                };
            case 'custom':
                return {
                    startDate: customStartDate,
                    endDate: customEndDate,
                };
            default:
                return {};
        }
    };

    const { data: appointments, isLoading } = useQuery({
        queryKey: ['allAppointments', statusFilter, dateRangeFilter, customStartDate, customEndDate],
        queryFn: async () => {
            const range = getDateRange();
            const params: any = {
                ...range,
            };
            if (statusFilter !== 'ALL') {
                params.status = statusFilter;
            }
            const res = await appointmentAPI.getAllAppointments(params);
            return res.data;
        },
    });

    const updateStatusMutation = useMutation({
        mutationFn: ({ id, status }: { id: string; status: string }) =>
            appointmentAPI.updateAppointmentStatus(id, { status }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['allAppointments'] });
        },
    });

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

    const handleStatusChange = (id: string, status: string) => {
        if (window.confirm(`Are you sure you want to set this appointment to ${status}?`)) {
            updateStatusMutation.mutate({ id, status });
        }
    };

    const handleComplete = (appointment: any) => {
        setSelectedAppointment(appointment);
        setIsPaymentModalOpen(true);
    };

    return (
        <div className="max-w-7xl mx-auto space-y-6 lg:space-y-10">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <h1 className="text-3xl lg:text-5xl font-black text-gray-900 tracking-tight leading-none mb-3">
                        Schedule
                    </h1>
                    <div className="flex items-center gap-2 text-gray-500 font-medium bg-white px-3 py-1.5 lg:px-4 lg:py-2 rounded-xl lg:rounded-2xl border border-gray-100 shadow-sm w-fit">
                        <CalendarDays className="w-4 h-4 text-primary-500" />
                        <span className="text-sm lg:text-base">{format(new Date(), 'EEEE, MMMM do')}</span>
                    </div>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="w-full md:w-auto group bg-primary-600 hover:bg-primary-700 text-white px-6 lg:px-8 py-3.5 lg:py-4 rounded-2xl lg:rounded-3xl font-bold transition-all duration-300 shadow-xl shadow-primary-200 flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-[0.98] border-b-4 border-primary-800"
                >
                    <Plus className="w-5 h-5 transition-transform group-hover:rotate-90" />
                    <span>New Appointment</span>
                </button>
            </div>

            {/* Filter Section ... (remains same) */}
            <div className="bg-white p-4 lg:p-6 rounded-2xl lg:rounded-[2.5rem] shadow-xl shadow-gray-100/50 border border-gray-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">Filter by Status</label>
                    <div className="relative">
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-full appearance-none bg-gray-50 border-none rounded-xl lg:rounded-2xl px-5 py-3 lg:py-3.5 font-bold text-sm lg:text-base text-gray-700 focus:ring-2 focus:ring-primary-500/20 transition-all cursor-pointer"
                        >
                            <option value="ALL">All Statuses</option>
                            <option value="PENDING">Pending</option>
                            <option value="CONFIRMED">Confirmed</option>
                            <option value="POSTPONED">Postponed</option>
                            <option value="COMPLETED">Completed</option>
                            <option value="REJECTED">Rejected</option>
                            <option value="CANCELLED">Cancelled</option>
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">Date Range</label>
                    <div className="relative">
                        <select
                            value={dateRangeFilter}
                            onChange={(e) => setDateRangeFilter(e.target.value)}
                            className="w-full appearance-none bg-gray-50 border-none rounded-xl lg:rounded-2xl px-5 py-3 lg:py-3.5 font-bold text-sm lg:text-base text-gray-700 focus:ring-2 focus:ring-primary-500/20 transition-all cursor-pointer"
                        >
                            <option value="today">Today</option>
                            <option value="week">This Week</option>
                            <option value="month">This Month</option>
                            <option value="custom">Custom Range</option>
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>
                </div>

                {dateRangeFilter === 'custom' && (
                    <>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">Start Date</label>
                            <input
                                type="date"
                                value={customStartDate}
                                onChange={(e) => setCustomStartDate(e.target.value)}
                                className="w-full bg-gray-50 border-none rounded-xl lg:rounded-2xl px-5 py-2.5 lg:py-3 font-bold text-sm lg:text-base text-gray-700 focus:ring-2 focus:ring-primary-500/20 transition-all"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">End Date</label>
                            <input
                                type="date"
                                value={customEndDate}
                                onChange={(e) => setCustomEndDate(e.target.value)}
                                className="w-full bg-gray-50 border-none rounded-xl lg:rounded-2xl px-5 py-2.5 lg:py-3 font-bold text-sm lg:text-base text-gray-700 focus:ring-2 focus:ring-primary-500/20 transition-all"
                            />
                        </div>
                    </>
                )}

                {dateRangeFilter !== 'custom' && (
                    <div className="lg:col-span-2 flex items-center gap-3 px-6 py-3.5 lg:py-4 bg-primary-50/50 rounded-xl lg:rounded-2xl border border-primary-100/50">
                        <Filter className="w-4 h-4 text-primary-600 shrink-0" />
                        <span className="text-xs lg:text-sm font-bold text-primary-700">
                            Range: {
                                dateRangeFilter === 'today' ? 'Today' :
                                    dateRangeFilter === 'week' ? 'This Working Week' : 'This Entire Month'
                            }
                        </span>
                    </div>
                )}
            </div>

            {/* Appointments View */}
            <div className="bg-white rounded-2xl lg:rounded-[2.5rem] shadow-xl shadow-gray-100/50 border border-gray-100 overflow-hidden">
                <div className="hidden lg:block overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50/50 border-b border-gray-100">
                            <tr>
                                <th className="px-8 py-6 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Client & Service</th>
                                <th className="px-8 py-6 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Schedule</th>
                                <th className="px-8 py-6 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                                <th className="px-8 py-6 text-right text-[10px] font-black text-gray-400 uppercase tracking-widest">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={4} className="px-8 py-20 text-center">
                                        <div className="flex flex-col items-center justify-center">
                                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
                                            <p className="text-gray-500 font-bold uppercase tracking-widest text-[10px]">Updating Schedule...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : appointments?.length > 0 ? (
                                appointments.map((appointment: any) => (
                                    <tr key={appointment.id} className="group hover:bg-primary-50/30 transition-colors">
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 group-hover:bg-white group-hover:text-primary-600 transition-all border border-transparent group-hover:border-primary-100 shadow-sm group-hover:shadow-md">
                                                    <User className="w-7 h-7" />
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-base font-black text-gray-900 leading-tight mb-1">
                                                        {appointment.client?.name || appointment.clientName || 'Guest Client'}
                                                    </span>
                                                    <div className="flex items-center gap-3 text-[11px] text-gray-500 font-bold">
                                                        <span className="flex items-center gap-1.5 bg-gray-100 px-2 py-0.5 rounded-lg border border-gray-200">
                                                            <Scissors className="w-3.5 h-3.5" />
                                                            {appointment.service.name}
                                                        </span>
                                                        <span className="text-primary-600">Rs.{appointment.service.price}</span>
                                                        {appointment.clientPhone && (
                                                            <span className="flex items-center gap-1.5 text-gray-400">
                                                                <Phone className="w-3.5 h-3.5" /> {appointment.clientPhone}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col gap-2">
                                                <div className="flex items-center gap-2 text-sm text-gray-900 font-black">
                                                    <div className="w-2 h-2 rounded-full bg-primary-500" />
                                                    {format(new Date(appointment.date), 'MMMM d, yyyy')}
                                                </div>
                                                <div className="flex items-center gap-2 text-xs text-gray-500 font-bold ml-4">
                                                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                                                    {appointment.startTime} - {appointment.endTime}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className={`px-5 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest border-2 ${getStatusStyles(appointment.status)}`}>
                                                {appointment.status}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                                                {appointment.status === 'PENDING' && (
                                                    <>
                                                        <button
                                                            onClick={() => handleStatusChange(appointment.id, 'CONFIRMED')}
                                                            className="p-3 bg-white border border-green-100 text-green-600 rounded-2xl hover:bg-green-600 hover:text-white transition-all shadow-sm hover:shadow-green-100"
                                                            title="Confirm Appointment"
                                                        >
                                                            <CheckCircle2 className="w-5 h-5" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleStatusChange(appointment.id, 'POSTPONED')}
                                                            className="p-3 bg-white border border-orange-100 text-orange-600 rounded-2xl hover:bg-orange-600 hover:text-white transition-all shadow-sm hover:shadow-orange-100"
                                                            title="Postpone Appointment"
                                                        >
                                                            <Timer className="w-5 h-5" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleStatusChange(appointment.id, 'REJECTED')}
                                                            className="p-3 bg-white border border-red-100 text-red-600 rounded-2xl hover:bg-red-600 hover:text-white transition-all shadow-sm hover:shadow-red-100"
                                                            title="Reject Appointment"
                                                        >
                                                            <XCircle className="w-5 h-5" />
                                                        </button>
                                                    </>
                                                )}
                                                {(appointment.status === 'CONFIRMED' || appointment.status === 'POSTPONED') && (
                                                    <button
                                                        onClick={() => handleComplete(appointment)}
                                                        className="px-5 py-3 bg-white border border-blue-100 text-blue-600 rounded-2xl hover:bg-blue-600 hover:text-white transition-all shadow-sm flex items-center gap-2 font-black text-[10px] uppercase tracking-widest hover:shadow-blue-100"
                                                        title="Mark as Completed & Process Payment"
                                                    >
                                                        <CheckCheck className="w-4 h-4" />
                                                        Done
                                                    </button>
                                                )}
                                                <button className="p-3 bg-white border border-gray-100 text-gray-400 rounded-2xl hover:bg-gray-50 transition-all shadow-sm">
                                                    <MoreHorizontal className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={4} className="py-32 text-center">
                                        <div className="w-24 h-24 bg-gray-50 rounded-[2rem] flex items-center justify-center mx-auto mb-8 text-gray-200 border-2 border-dashed border-gray-100">
                                            <Calendar className="w-12 h-12" />
                                        </div>
                                        <h3 className="text-2xl font-black text-gray-300 uppercase tracking-tighter">Quiet Day Ahead</h3>
                                        <p className="text-gray-400 mt-2 font-medium">No appointments matching these filters were found.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Card View */}
                <div className="lg:hidden divide-y divide-gray-50">
                    {isLoading ? (
                        <div className="px-8 py-20 text-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
                            <p className="text-gray-500 font-bold uppercase tracking-widest text-[10px]">Updating Schedule...</p>
                        </div>
                    ) : appointments?.length > 0 ? (
                        appointments.map((appointment: any) => (
                            <div key={appointment.id} className="p-4 sm:p-6 space-y-4">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400">
                                            <User className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <p className="font-black text-gray-900 leading-tight">
                                                {appointment.client?.name || appointment.clientName || 'Guest Client'}
                                            </p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-lg">
                                                    {appointment.service.name}
                                                </span>
                                                <span className="text-[10px] font-black text-primary-600">Rs.{appointment.service.price}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${getStatusStyles(appointment.status)}`}>
                                        {appointment.status}
                                    </span>
                                </div>

                                <div className="bg-gray-50/50 rounded-xl p-3 space-y-2">
                                    <div className="flex items-center gap-2 text-xs text-gray-900 font-bold">
                                        <Calendar className="w-3.5 h-3.5 text-primary-500" />
                                        {format(new Date(appointment.date), 'MMM d, yyyy')}
                                    </div>
                                    <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
                                        <Clock className="w-3.5 h-3.5 text-gray-400" />
                                        {appointment.startTime} - {appointment.endTime}
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    {appointment.status === 'PENDING' && (
                                        <>
                                            <button
                                                onClick={() => handleStatusChange(appointment.id, 'CONFIRMED')}
                                                className="flex-1 py-3 bg-green-50 text-green-600 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border border-green-100"
                                            >
                                                <CheckCircle2 className="w-4 h-4" /> Confirm
                                            </button>
                                            <button
                                                onClick={() => handleStatusChange(appointment.id, 'POSTPONED')}
                                                className="flex-1 py-3 bg-orange-50 text-orange-600 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border border-orange-100"
                                            >
                                                <Timer className="w-4 h-4" /> Postpone
                                            </button>
                                            <button
                                                onClick={() => handleStatusChange(appointment.id, 'REJECTED')}
                                                className="flex-1 py-3 bg-red-50 text-red-600 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border border-red-100"
                                            >
                                                <XCircle className="w-4 h-4" /> Reject
                                            </button>
                                        </>
                                    )}
                                    {(appointment.status === 'CONFIRMED' || appointment.status === 'POSTPONED') && (
                                        <button
                                            onClick={() => handleComplete(appointment)}
                                            className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-100"
                                        >
                                            <CheckCheck className="w-4 h-4" /> Done
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="py-20 text-center px-4">
                            <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-6 text-gray-200 border border-dashed border-gray-200">
                                <Calendar className="w-8 h-8" />
                            </div>
                            <h3 className="text-xl font-black text-gray-300 uppercase tracking-tight">No Appointments</h3>
                            <p className="text-gray-400 mt-1 text-sm font-medium">Try changing your filters.</p>
                        </div>
                    )}
                </div>
            </div>

            <ManualAppointmentModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
            />

            <PaymentModal
                isOpen={isPaymentModalOpen}
                onClose={() => setIsPaymentModalOpen(false)}
                appointment={selectedAppointment}
            />
        </div>
    );

};

export default AppointmentsCalendarPage;
