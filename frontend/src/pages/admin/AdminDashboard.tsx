import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api, { appointmentAPI } from '../../lib/api';
import { format, isToday } from 'date-fns';
import ManualAppointmentModal from '../../components/ManualAppointmentModal';
import {
    Calendar,
    TrendingUp,
    Users,
    Clock,
    Plus,
    ChevronRight,
    LayoutDashboard,
} from 'lucide-react';

const AdminDashboard: React.FC = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { data: appointments, isLoading: loadingAppts } = useQuery({
        queryKey: ['allAppointments'],
        queryFn: async () => {
            const res = await appointmentAPI.getAllAppointments();
            return res.data;
        },
    });

    const { data: statsData, isLoading: loadingStats } = useQuery({
        queryKey: ['dashboardStats'],
        queryFn: async () => {
            const res = await appointmentAPI.getDashboardStats();
            return res.data;
        },
    });

    if (loadingAppts || loadingStats) {
        return (
            <div className="flex flex-col items-center justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
                <p className="text-gray-500 font-medium">Loading dashboard...</p>
            </div>
        );
    }

    const todayAppointments = React.useMemo(() => {
        if (!Array.isArray(appointments)) return [];
        return appointments.filter((apt: any) => {
            try {
                return isToday(new Date(apt.date));
            } catch (e) {
                return false;
            }
        });
    }, [appointments]);

    const [customRange, setCustomRange] = useState({
        start: format(new Date(), 'yyyy-MM-dd'),
        end: format(new Date(), 'yyyy-MM-dd')
    });

    const { data: customIncome, isLoading: loadingCustom } = useQuery({
        queryKey: ['customIncome', customRange],
        queryFn: async () => {
            try {
                const res = await api.get('/payments/history', {
                    params: {
                        startDate: customRange.start,
                        endDate: customRange.end
                    }
                });
                if (Array.isArray(res.data)) {
                    return res.data.reduce((sum: number, p: any) => sum + (p.amountPaid || 0), 0);
                }
                return 0;
            } catch (err) {
                console.error('Failed to fetch custom income:', err);
                return 0;
            }
        }
    });

    const stats = [
        { label: "Today's Income", value: `Rs.${statsData?.today?.income || 0}`, icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-50' },
        { label: 'Weekly Bookings', value: statsData?.week?.count || 0, icon: Calendar, color: 'text-blue-600', bg: 'bg-blue-50' },
        { label: 'Total Clients', value: statsData?.totalClients || 0, icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
    ];

    const getStatusStyles = (status: string) => {
        const styles: Record<string, string> = {
            PENDING: 'bg-yellow-50 text-yellow-700 border-yellow-100',
            CONFIRMED: 'bg-green-50 text-green-700 border-green-100',
            COMPLETED: 'bg-blue-50 text-blue-700 border-blue-100',
            CANCELLED: 'bg-red-50 text-red-700 border-red-100',
            POSTPONED: 'bg-orange-50 text-orange-700 border-orange-100',
            REJECTED: 'bg-red-50 text-red-700 border-red-100',
        };
        return styles[status] || 'bg-gray-50 text-gray-700 border-gray-100';
    };

    return (
        <div className="max-w-6xl mx-auto space-y-6 lg:space-y-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <div className="flex items-center gap-2 text-primary-600 font-black text-xs uppercase tracking-widest mb-2">
                        <LayoutDashboard className="w-4 h-4" />
                        Admin Overview
                    </div>
                    <h1 className="text-3xl lg:text-4xl font-black text-gray-900 tracking-tight">Dashboard</h1>
                </div>
                <div className="flex items-center gap-3 w-full md:w-auto">
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex-1 md:flex-none group bg-gray-900 hover:bg-black text-white px-8 py-4 rounded-[1.5rem] font-bold transition-all duration-300 shadow-xl shadow-gray-200 flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-[0.98]"
                    >
                        <Plus className="w-5 h-5 transition-transform group-hover:rotate-90" />
                        <span>Quick Booking</span>
                    </button>
                </div>
            </div>

            {/* Premium Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 lg:gap-8">
                {stats.map((stat) => (
                    <div key={stat.label} className="group bg-white rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-8 border border-gray-100 hover:border-primary-100 transition-all duration-300 hover:shadow-2xl hover:shadow-primary-100/30 overflow-hidden relative text-center sm:text-left">
                        <div className={`absolute top-0 right-0 w-24 h-24 lg:w-32 lg:h-32 ${stat.bg} -mr-12 -mt-12 lg:-mr-16 lg:-mt-16 rounded-full opacity-20 group-hover:scale-110 transition-transform`} />
                        <div className="relative z-10 flex flex-col items-center sm:items-start">
                            <div className={`w-12 h-12 lg:w-14 lg:h-14 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center mb-4 lg:mb-6 shadow-sm border border-white`}>
                                <stat.icon className="w-5 h-5 lg:w-6 lg:h-6" />
                            </div>
                            <p className="text-gray-400 text-[10px] lg:text-xs font-black uppercase tracking-widest mb-1">{stat.label}</p>
                            <div className="flex items-end gap-2">
                                <p className={`text-2xl lg:text-4xl font-black text-gray-900 ${stat.label.includes('Income') ? 'font-mono' : ''}`}>{stat.value}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Income Report Grid */}
            <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-8 bg-gray-900 rounded-[2.5rem] lg:rounded-[3.5rem] p-6 lg:p-10 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500 rounded-full -mr-16 -mt-16 opacity-10" />
                    <div className="flex flex-col gap-2 relative z-10">
                        <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Today's Income</span>
                        <span className="text-xl lg:text-3xl font-black text-white font-mono leading-none">Rs.{statsData?.today?.income || 0}</span>
                        <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden mt-3">
                            <div className="bg-primary-500 h-full w-[65%]" />
                        </div>
                    </div>
                    <div className="flex flex-col gap-2 border-t sm:border-t-0 sm:border-l border-gray-800 pt-4 sm:pt-0 sm:pl-8 lg:pl-10 relative z-10">
                        <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Weekly Income</span>
                        <span className="text-xl lg:text-3xl font-black text-white font-mono leading-none">Rs.{statsData?.week?.income || 0}</span>
                        <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden mt-3">
                            <div className="bg-green-500 h-full w-[45%]" />
                        </div>
                    </div>
                    <div className="flex flex-col gap-2 border-t sm:border-t-0 sm:border-l border-gray-800 pt-4 sm:pt-0 sm:pl-8 lg:pl-10 relative z-10">
                        <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Monthly Income</span>
                        <span className="text-xl lg:text-3xl font-black text-white font-mono leading-none">Rs.{statsData?.month?.income || 0}</span>
                        <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden mt-3">
                            <div className="bg-blue-500 h-full w-[80%]" />
                        </div>
                    </div>
                </div>

                {/* Custom Income Report */}
                <div className="bg-white rounded-[2.5rem] p-6 lg:p-8 border border-gray-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
                        <div className="flex flex-col gap-1 w-full sm:w-auto">
                            <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">From</label>
                            <input
                                type="date"
                                value={customRange.start}
                                onChange={(e) => setCustomRange(prev => ({ ...prev, start: e.target.value }))}
                                className="bg-gray-50 border-none rounded-xl px-4 py-2 font-bold text-sm focus:ring-2 focus:ring-primary-100 outline-none"
                            />
                        </div>
                        <div className="flex flex-col gap-1 w-full sm:w-auto">
                            <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">To</label>
                            <input
                                type="date"
                                value={customRange.end}
                                onChange={(e) => setCustomRange(prev => ({ ...prev, end: e.target.value }))}
                                className="bg-gray-50 border-none rounded-xl px-4 py-2 font-bold text-sm focus:ring-2 focus:ring-primary-100 outline-none"
                            />
                        </div>
                    </div>
                    <div className="flex flex-col items-center md:items-end">
                        <span className="text-[10px] font-black text-primary-600 uppercase tracking-widest mb-1">Custom Period Income</span>
                        <span className="text-2xl lg:text-3xl font-black text-gray-900 font-mono">
                            {loadingCustom ? '...' : `Rs.${customIncome || 0}`}
                        </span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-start">
                {/* Today's Schedule */}
                <div className="bg-white rounded-[2rem] lg:rounded-[3rem] p-6 lg:p-10 border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-center mb-6 lg:mb-10">
                        <h2 className="text-xl lg:text-2xl font-black text-gray-900 tracking-tight">Today's Schedule</h2>
                        <span className="bg-gray-50 text-gray-400 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-gray-100">
                            {format(new Date(), 'MMM d')}
                        </span>
                    </div>
                    {todayAppointments.length === 0 ? (
                        <div className="py-12 lg:py-20 text-center bg-gray-50/50 rounded-[2rem] border border-dashed border-gray-200">
                            <Clock className="w-10 h-10 lg:w-12 lg:h-12 text-gray-200 mx-auto mb-4" />
                            <p className="text-gray-400 font-bold">No sessions today</p>
                        </div>
                    ) : (
                        <div className="space-y-3 lg:space-y-4">
                            {todayAppointments.map((appointment: any) => (
                                <div key={appointment.id} className="group flex items-center justify-between p-4 lg:p-6 bg-gray-50/50 rounded-2xl lg:rounded-3xl hover:bg-primary-50 transition-all border border-transparent hover:border-primary-100">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 lg:w-12 lg:h-12 bg-white rounded-xl lg:rounded-2xl flex items-center justify-center text-primary-600 shadow-sm font-black text-[10px] lg:text-xs shrink-0">
                                            {appointment?.startTime}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="font-bold text-gray-900 text-sm lg:text-base truncate">{appointment?.service?.name || 'Unknown Service'}</p>
                                            <p className="text-[10px] lg:text-xs text-gray-500 font-medium truncate">
                                                {appointment?.client?.name || appointment?.clientName || 'Guest'}
                                            </p>
                                        </div>
                                    </div>
                                    <ChevronRight className="w-4 h-4 lg:w-5 lg:h-5 text-gray-300 group-hover:text-primary-400 transition-colors shrink-0" />
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Recent Activity */}
                <div className="bg-white rounded-[2rem] lg:rounded-[3rem] p-6 lg:p-10 border border-gray-100 shadow-sm overflow-hidden">
                    <h2 className="text-xl lg:text-2xl font-black text-gray-900 tracking-tight mb-6 lg:mb-10">Recent Activity</h2>
                    <div className="overflow-x-auto -mx-6 px-6 lg:mx-0 lg:px-0">
                        <table className="w-full min-w-[320px]">
                            <tbody className="divide-y divide-gray-50">
                                {appointments?.slice(0, 5).map((appointment: any) => (
                                    <tr key={appointment.id} className="group">
                                        <td className="py-4 lg:py-5 pr-4">
                                            <div className="flex flex-col">
                                                <span className="text-xs lg:text-sm font-bold text-gray-900">
                                                    {appointment?.client?.name || appointment?.clientName || 'Guest'}
                                                </span>
                                                <span className="text-[9px] lg:text-[10px] text-gray-400 font-black uppercase tracking-widest truncate max-w-[100px] lg:max-w-[150px]">
                                                    {appointment?.service?.name || 'Unknown'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="py-4 lg:py-5 px-2 lg:px-4 text-center">
                                            <div className="inline-flex flex-col items-center">
                                                <span className="text-[10px] lg:text-xs font-bold text-gray-900 bg-gray-50 px-2 py-0.5 rounded-lg border border-gray-100 leading-none mb-1">
                                                    {appointment?.startTime}
                                                </span>
                                                <span className="text-[8px] lg:text-[10px] font-medium text-gray-400">
                                                    {appointment?.date ? format(new Date(appointment.date), 'MMM d') : '-'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="py-4 lg:py-5 pl-4 text-right">
                                            <span className={`px-2 lg:px-3 py-1 lg:py-1.5 rounded-lg lg:rounded-xl text-[8px] lg:text-[9px] font-black uppercase tracking-tight border ${getStatusStyles(appointment?.status)}`}>
                                                {appointment?.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <ManualAppointmentModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
            />
        </div>
    );

};

export default AdminDashboard;
