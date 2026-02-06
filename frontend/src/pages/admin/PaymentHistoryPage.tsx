import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { paymentAPI, appointmentAPI } from '../../lib/api';
import { format } from 'date-fns';
import {
    IndianRupee,
    Scissors,
    Search,
    ArrowUpRight,
    History,
    Calendar,
    User
} from 'lucide-react';

const PaymentHistoryPage: React.FC = () => {
    const [searchQuery, setSearchQuery] = useState('');

    const { data: payments, isLoading: loadingPayments } = useQuery({
        queryKey: ['paymentHistory'],
        queryFn: async () => {
            const res = await paymentAPI.getHistory();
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

    const [customRange, setCustomRange] = useState({
        start: format(new Date(), 'yyyy-MM-dd'),
        end: format(new Date(), 'yyyy-MM-dd')
    });

    const { data: customIncome, isLoading: loadingCustom } = useQuery({
        queryKey: ['customIncome_history', customRange],
        queryFn: async () => {
            try {
                const res = await paymentAPI.getHistory({
                    startDate: customRange.start,
                    endDate: customRange.end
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

    const filteredPayments = React.useMemo(() => {
        if (!Array.isArray(payments)) return [];
        return payments.filter((p: any) => {
            const clientName = (p.appointment?.client?.name || p.appointment?.clientName || '').toLowerCase();
            const serviceName = (p.appointment?.service?.name || '').toLowerCase();
            return clientName.includes(searchQuery.toLowerCase()) || serviceName.includes(searchQuery.toLowerCase());
        });
    }, [payments, searchQuery]);

    const totalRevenue = statsData?.totalIncome || 0;

    const isLoading = loadingPayments || loadingStats;

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
                <p className="text-gray-500 font-medium">Loading history...</p>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto space-y-8 lg:space-y-12 pb-10">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <div className="flex items-center gap-2 text-primary-600 font-black text-xs uppercase tracking-widest mb-2">
                        <History className="w-4 h-4" />
                        Financial Records
                    </div>
                    <h1 className="text-3xl lg:text-5xl font-black text-gray-900 tracking-tight leading-none">Payment History</h1>
                </div>

                <div className="bg-white px-8 py-4 rounded-3xl border-2 border-primary-100 shadow-xl shadow-primary-50 flex flex-col items-end">
                    <span className="text-[10px] font-black text-primary-400 uppercase tracking-widest mb-1">Lifetime Revenue</span>
                    <span className="text-3xl font-black text-primary-600 font-mono">Rs.{totalRevenue.toLocaleString()}</span>
                </div>
            </div>

            {/* Income Report Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-8 bg-gray-900 rounded-[2.5rem] lg:rounded-[3rem] p-6 lg:p-10 shadow-2xl relative overflow-hidden">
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
                <div className="bg-white rounded-[2.5rem] lg:rounded-[3rem] p-6 lg:p-8 border-2 border-gray-100 shadow-sm flex flex-col justify-between gap-6 hover:border-primary-200 transition-colors">
                    <div className="space-y-4">
                        <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-black text-gray-400 capitalize tracking-widest ml-1 uppercase">Custom Range From</label>
                            <input
                                type="date"
                                value={customRange.start}
                                onChange={(e) => setCustomRange(prev => ({ ...prev, start: e.target.value }))}
                                className="w-full bg-gray-50 border-none rounded-2xl px-5 py-3 font-bold text-sm focus:ring-2 focus:ring-primary-100 outline-none"
                            />
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-black text-gray-400 capitalize tracking-widest ml-1 uppercase">To</label>
                            <input
                                type="date"
                                value={customRange.end}
                                onChange={(e) => setCustomRange(prev => ({ ...prev, end: e.target.value }))}
                                className="w-full bg-gray-50 border-none rounded-2xl px-5 py-3 font-bold text-sm focus:ring-2 focus:ring-primary-100 outline-none"
                            />
                        </div>
                    </div>
                    <div className="pt-4 border-t border-gray-100">
                        <span className="text-[10px] font-black text-primary-600 uppercase tracking-widest block mb-1">Range Total</span>
                        <span className="text-3xl font-black text-gray-900 font-mono">
                            {loadingCustom ? '...' : `Rs.${customIncome || 0}`}
                        </span>
                    </div>
                </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col md:flex-row gap-4 items-center">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search clients or services..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-2xl font-medium focus:ring-2 focus:ring-primary-100 transition-all outline-none"
                    />
                </div>
            </div>

            {/* Payment List */}
            <div className="bg-white rounded-[2rem] lg:rounded-[3rem] border border-gray-100 shadow-xl shadow-gray-100/50 overflow-hidden">
                <div className="overflow-x-auto text-nowrap lg:text-wrap">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50/50">
                                <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">Transaction Details</th>
                                <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">Customer</th>
                                <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">Schedule</th>
                                <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">Financials</th>
                                <th className="px-8 py-6 text-right text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">Amount Paid</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filteredPayments.map((payment: any) => (
                                <tr key={payment.id} className="group hover:bg-primary-50/30 transition-all">
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-400 group-hover:text-primary-600 group-hover:bg-white transition-all shadow-sm border border-transparent group-hover:border-primary-100">
                                                <Scissors className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900 leading-tight">{payment?.appointment?.service?.name || 'Unknown Service'}</p>
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Transaction: #{payment?.id?.slice(0, 8)}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-gray-100 text-gray-500 overflow-hidden flex items-center justify-center">
                                                <User className="w-5 h-5" />
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="font-bold text-gray-900 leading-tight">
                                                    {payment?.appointment?.client?.name || payment?.appointment?.clientName || 'Guest'}
                                                </span>
                                                <span className="text-[10px] font-medium text-gray-400">{payment?.appointment?.clientPhone || 'No contact'}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex flex-col">
                                            <div className="flex items-center gap-1.5 text-sm font-bold text-gray-900">
                                                <Calendar className="w-3.5 h-3.5 text-primary-500 shrink-0" />
                                                {payment?.appointment?.date ? format(new Date(payment.appointment.date), 'MMM d, yyyy') : '-'}
                                            </div>
                                            <span className="text-[10px] font-medium text-gray-400 ml-5">{payment?.appointment?.startTime || '-'} - {payment?.appointment?.endTime || '-'}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center justify-between gap-4">
                                                <span className="text-[9px] font-black text-gray-400 uppercase">Fee:</span>
                                                <span className="text-xs font-bold text-gray-700">Rs.{payment?.serviceFee || 0}</span>
                                            </div>
                                            {(payment?.discount || 0) > 0 && (
                                                <div className="flex items-center justify-between gap-4">
                                                    <span className="text-[9px] font-black text-red-400 uppercase">Disc:</span>
                                                    <span className="text-xs font-bold text-red-500">-Rs.{payment?.discount}</span>
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        <div className="flex flex-col items-end">
                                            <span className="text-xl font-black text-gray-900 font-mono">Rs.{payment?.amountPaid || 0}</span>
                                            <span className="inline-flex items-center gap-1 text-[9px] font-black text-green-500 uppercase tracking-widest mt-1">
                                                Full Payment <ArrowUpRight className="w-2.5 h-2.5" />
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredPayments.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="py-24 text-center">
                                        <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-6 text-gray-200 border border-dashed border-gray-200">
                                            <IndianRupee className="w-8 h-8" />
                                        </div>
                                        <h3 className="text-xl font-black text-gray-300 uppercase tracking-tight">No Transactions</h3>
                                        <p className="text-gray-400 mt-1 text-sm font-medium">Try adjusting your search criteria.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default PaymentHistoryPage;
