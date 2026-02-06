import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { paymentAPI } from '../lib/api';
import {
    X,
    IndianRupee,
    Scissors,
    User,
    ChevronRight,
    CheckCircle2,
    AlertCircle,
    Percent,
    Wallet
} from 'lucide-react';

interface PaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    appointment: any;
}

const PaymentModal: React.FC<PaymentModalProps> = ({ isOpen, onClose, appointment }) => {
    const queryClient = useQueryClient();
    const [amountPaid, setAmountPaid] = useState<number>(0);
    const [discount, setDiscount] = useState<number>(0);
    const [error, setError] = useState<string | null>(null);

    const serviceFee = appointment?.service?.price || 0;
    const totalToPay = Math.max(0, serviceFee - discount);
    const balance = Math.max(0, amountPaid - totalToPay);
    const remainingBalance = Math.max(0, totalToPay - amountPaid);

    useEffect(() => {
        if (appointment) {
            setAmountPaid(serviceFee);
            setDiscount(0);
        }
    }, [appointment, serviceFee]);

    const paymentMutation = useMutation({
        mutationFn: (data: any) => paymentAPI.createPayment(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['allAppointments'] });
            queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
            onClose();
        },
        onError: (err: any) => {
            setError(err.response?.data?.message || 'Failed to process payment');
        }
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        paymentMutation.mutate({
            appointmentId: appointment.id,
            serviceFee,
            discount,
            amountPaid,
        });
    };

    if (!isOpen || !appointment) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 lg:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col lg:flex-row animate-in zoom-in-95 duration-300">
                {/* Left Side - Info */}
                <div className="bg-gray-900 lg:w-5/12 p-8 lg:p-10 text-white flex flex-col justify-between relative overflow-hidden">
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 text-primary-400 font-black text-[10px] uppercase tracking-widest mb-6">
                            <Wallet className="w-4 h-4" />
                            Checkout Securely
                        </div>
                        <h2 className="text-3xl font-black tracking-tight leading-tight mb-8">Process Payment</h2>

                        <div className="space-y-6">
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
                                    <User className="w-6 h-6 text-primary-400" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-0.5">Customer</p>
                                    <p className="font-bold text-sm tracking-tight">{appointment.client?.name || appointment.clientName || 'Guest Client'}</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
                                    <Scissors className="w-6 h-6 text-primary-400" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-0.5">Service</p>
                                    <p className="font-bold text-sm tracking-tight">{appointment.service.name}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-12 relative z-10">
                        <div className="pt-6 border-t border-white/10">
                            <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">Service Fee</p>
                            <p className="text-4xl font-black text-primary-400">Rs.{serviceFee}</p>
                        </div>
                    </div>

                    {/* Decorative element */}
                    <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-primary-500/10 rounded-full blur-3xl"></div>
                </div>

                {/* Right Side - Form */}
                <div className="flex-1 p-8 lg:p-12 relative">
                    <button
                        onClick={onClose}
                        className="absolute right-6 top-6 p-2 text-gray-400 hover:text-gray-900 transition-colors"
                    >
                        <X className="w-6 h-6" />
                    </button>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="space-y-6">
                            {/* Discount Input */}
                            <div className="space-y-3">
                                <label className="flex items-center gap-2 text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">
                                    <Percent className="w-3.5 h-3.5" />
                                    Offer Discount (Optional)
                                </label>
                                <div className="relative group">
                                    <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 font-bold">Rs.</div>
                                    <input
                                        type="number"
                                        min="0"
                                        max={serviceFee}
                                        value={discount}
                                        onChange={(e) => setDiscount(Number(e.target.value))}
                                        className="w-full pl-12 pr-6 py-4 bg-gray-50 border-2 border-transparent rounded-[1.25rem] font-bold text-gray-900 focus:bg-white focus:border-primary-100 focus:ring-4 focus:ring-primary-50 whitespace-normal transition-all outline-none"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>

                            {/* Total Due Display */}
                            <div className="bg-primary-50/50 border border-primary-100/50 rounded-2xl p-5 flex justify-between items-center">
                                <div>
                                    <p className="text-[10px] font-black text-primary-600 uppercase tracking-widest mb-0.5">Grand Total</p>
                                    <p className="text-2xl font-black text-gray-900">Rs.{totalToPay}</p>
                                </div>
                                <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-primary-100 flex items-center justify-center">
                                    <CheckCircle2 className="w-6 h-6 text-primary-500" />
                                </div>
                            </div>

                            {/* Amount Paid Input */}
                            <div className="space-y-3">
                                <label className="flex items-center gap-2 text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1 text-primary-600">
                                    <IndianRupee className="w-3.5 h-3.5" />
                                    Amount Received
                                </label>
                                <div className="relative">
                                    <div className="absolute left-5 top-1/2 -translate-y-1/2 text-primary-600 font-black">Rs.</div>
                                    <input
                                        type="number"
                                        min="0"
                                        required
                                        value={amountPaid}
                                        onChange={(e) => setAmountPaid(Number(e.target.value))}
                                        className="w-full pl-12 pr-6 py-5 bg-primary-50/30 border-2 border-primary-100 rounded-[1.5rem] font-black text-2xl text-primary-700 focus:bg-white focus:ring-8 focus:ring-primary-50 transition-all outline-none"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>

                            {/* Balance Display */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className={`p-4 rounded-2xl border ${balance > 0 ? 'bg-green-50 border-green-100' : 'bg-gray-50 border-gray-100'}`}>
                                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Return Balance</p>
                                    <p className={`text-lg font-black ${balance > 0 ? 'text-green-600' : 'text-gray-400'}`}>
                                        Rs.{balance}
                                    </p>
                                </div>
                                <div className={`p-4 rounded-2xl border ${remainingBalance > 0 ? 'bg-orange-50 border-orange-100' : 'bg-gray-50 border-gray-100'}`}>
                                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Still Owed</p>
                                    <p className={`text-lg font-black ${remainingBalance > 0 ? 'text-orange-600' : 'text-gray-400'}`}>
                                        Rs.{remainingBalance}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {error && (
                            <div className="flex items-center gap-2 p-4 bg-red-50 text-red-600 rounded-xl text-xs font-bold animate-shake">
                                <AlertCircle className="w-4 h-4 shrink-0" />
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={paymentMutation.isPending}
                            className="w-full bg-gray-900 hover:bg-black text-white py-5 rounded-[1.5rem] font-black uppercase tracking-widest text-sm shadow-2xl shadow-gray-200 transition-all flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-50"
                        >
                            {paymentMutation.isPending ? (
                                <div className="w-6 h-6 border-b-2 border-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    Complete Checkout
                                    <ChevronRight className="w-5 h-5" />
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default PaymentModal;
