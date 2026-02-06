import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { salonAPI } from '../../lib/api';
import {
    Calendar,
    Coffee,
    Briefcase,
    Save,
    Info,
    Sparkles,
    ArrowRight
} from 'lucide-react';

const WorkingHoursPage: React.FC = () => {
    const queryClient = useQueryClient();
    const [workingHours, setWorkingHours] = useState<any>(null);

    const { data: salon, isLoading } = useQuery({
        queryKey: ['salon'],
        queryFn: async () => {
            const res = await salonAPI.getSalon();
            return res.data;
        },
    });

    React.useEffect(() => {
        if (salon?.workingHours && !workingHours) {
            setWorkingHours(salon.workingHours);
        }
    }, [salon, workingHours]);

    const updateMutation = useMutation({
        mutationFn: (data: any) => salonAPI.updateWorkingHours(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['salon'] });
            alert('Working hours updated successfully!');
        },
    });

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
                <p className="text-gray-500 font-medium">Syncing schedule...</p>
            </div>
        );
    }

    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

    const handleDayChange = (day: string, field: string, value: any) => {
        setWorkingHours({
            ...workingHours,
            [day]: {
                ...workingHours[day],
                [field]: value,
            },
        });
    };

    const handleSubmit = () => {
        updateMutation.mutate({ workingHours });
    };

    return (
        <div className="max-w-4xl mx-auto pb-12">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 lg:mb-12">
                <div>
                    <div className="flex items-center gap-2 text-primary-600 font-black text-xs uppercase tracking-widest mb-2">
                        <Calendar className="w-4 h-4" />
                        Operational Hours
                    </div>
                    <h1 className="text-3xl lg:text-4xl font-black text-gray-900 tracking-tight">Availability</h1>
                    <p className="text-gray-500 font-medium mt-1">Define when your stylists are ready for clients.</p>
                </div>
                <div className="bg-white px-4 py-2 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-primary-500" />
                    <span className="text-gray-600 text-[10px] lg:text-xs font-bold uppercase tracking-widest">Auto-Sync Enabled</span>
                </div>
            </div>

            <div className="bg-white rounded-[2rem] lg:rounded-[3rem] shadow-2xl shadow-gray-100/50 border border-gray-100 overflow-hidden">
                <div className="divide-y divide-gray-50">
                    {days.map((day) => {
                        const schedule = workingHours?.[day] || { open: '09:00', close: '18:00', isOpen: true };
                        const isWeekend = day === 'saturday' || day === 'sunday';

                        return (
                            <div key={day} className={`p-4 lg:p-8 transition-all duration-300 ${schedule.isOpen ? 'bg-white' : 'bg-gray-50/50'}`}>
                                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 lg:gap-8">
                                    <div className="flex items-center gap-4 lg:gap-6">
                                        <div className={`w-12 h-12 lg:w-14 lg:h-14 rounded-xl lg:rounded-2xl flex items-center justify-center transition-all duration-500 ${schedule.isOpen
                                            ? 'bg-primary-50 text-primary-600 shadow-inner'
                                            : 'bg-gray-100 text-gray-400'
                                            }`}>
                                            {isWeekend ? <Coffee className="w-5 h-5 lg:w-6 lg:h-6" /> : <Briefcase className="w-5 h-5 lg:w-6 lg:h-6" />}
                                        </div>
                                        <div>
                                            <h3 className="text-lg lg:text-xl font-black capitalize text-gray-900 tracking-tight">{day}</h3>
                                            <div className="flex items-center gap-2 mt-0.5 lg:mt-1">
                                                <div className={`w-1.5 h-1.5 lg:w-2 lg:h-2 rounded-full ${schedule.isOpen ? 'bg-green-500' : 'bg-gray-300'}`} />
                                                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-none">
                                                    {schedule.isOpen ? 'Active' : 'Not Working'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col sm:flex-row sm:items-center gap-4 lg:gap-8">
                                        {schedule.isOpen && (
                                            <div className="flex items-center gap-2 lg:gap-4 bg-gray-50/50 p-1.5 lg:p-2 rounded-2xl lg:rounded-[1.5rem] border border-gray-100">
                                                <div className="flex-1 lg:px-4 py-1 lg:py-2">
                                                    <p className="text-[9px] lg:text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 px-1">Open</p>
                                                    <input
                                                        type="time"
                                                        value={schedule.open}
                                                        onChange={(e) => handleDayChange(day, 'open', e.target.value)}
                                                        className="w-full bg-white border border-gray-100 rounded-lg lg:rounded-xl px-3 lg:px-4 py-1.5 lg:py-2 text-xs lg:text-sm font-bold text-gray-900 focus:ring-2 focus:ring-primary-600 focus:border-transparent outline-none transition-all shadow-sm"
                                                    />
                                                </div>
                                                <div className="text-gray-200 mt-4 lg:mt-5 shrink-0">
                                                    <ArrowRight className="w-3 h-3 lg:w-4 lg:h-4" />
                                                </div>
                                                <div className="flex-1 lg:px-4 py-1 lg:py-2">
                                                    <p className="text-[9px] lg:text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 px-1">Close</p>
                                                    <input
                                                        type="time"
                                                        value={schedule.close}
                                                        onChange={(e) => handleDayChange(day, 'close', e.target.value)}
                                                        className="w-full bg-white border border-gray-100 rounded-lg lg:rounded-xl px-3 lg:px-4 py-1.5 lg:py-2 text-xs lg:text-sm font-bold text-gray-900 focus:ring-2 focus:ring-primary-600 focus:border-transparent outline-none transition-all shadow-sm"
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        <div className="flex items-center justify-between sm:justify-start gap-3 bg-white px-4 lg:px-5 py-2.5 lg:py-3 rounded-xl lg:rounded-2xl border border-gray-100 shadow-sm lg:ml-0">
                                            <span className={`text-[10px] font-black tracking-widest uppercase ${schedule.isOpen ? 'text-primary-600' : 'text-gray-400'}`}>
                                                {schedule.isOpen ? 'Working' : 'Off-Day'}
                                            </span>
                                            <label className="relative inline-flex items-center cursor-pointer group">
                                                <input
                                                    type="checkbox"
                                                    checked={schedule.isOpen}
                                                    onChange={(e) => handleDayChange(day, 'isOpen', e.target.checked)}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-10 h-6 lg:w-12 lg:h-7 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-4 lg:peer-checked:after:translate-x-5 rtl:peer-checked:after:-translate-x-4 peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:start-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 lg:after:h-5 after:w-4 lg:after:w-5 after:transition-all duration-300 peer-checked:bg-primary-600"></div>
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="p-6 lg:p-10 bg-gray-50/50 border-t border-gray-100 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-3 text-gray-400 order-2 md:order-1">
                        <Info className="w-4 h-4 lg:w-5 lg:h-5" />
                        <p className="text-xs lg:text-sm font-medium italic">Changes will take effect for future bookings immediately.</p>
                    </div>
                    <button
                        onClick={handleSubmit}
                        disabled={updateMutation.isPending}
                        className="w-full md:w-auto min-w-[200px] lg:min-w-[240px] bg-gray-900 hover:bg-black text-white px-6 lg:px-10 py-4 lg:py-5 rounded-2xl lg:rounded-[1.5rem] font-black text-base lg:text-lg shadow-xl shadow-gray-200 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-3 order-1 md:order-2"
                    >
                        {updateMutation.isPending ? (
                            <div className="flex items-center gap-3">
                                <div className="animate-spin h-5 w-5 border-2 border-white/20 border-t-white rounded-full"></div>
                                <span>Securing...</span>
                            </div>
                        ) : (
                            <>
                                <Save className="w-5 h-5" />
                                <span>Commit Changes</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );

};

export default WorkingHoursPage;
