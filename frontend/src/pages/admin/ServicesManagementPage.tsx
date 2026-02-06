import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { serviceAPI } from '../../lib/api';
import { Pencil, Trash2, Plus, Clock, Scissors, X } from 'lucide-react';

const ServicesManagementPage: React.FC = () => {
    const [showModal, setShowModal] = useState(false);
    const [editingService, setEditingService] = useState<any>(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        durationMinutes: 30,
        price: 0,
    });
    const queryClient = useQueryClient();

    const { data: services, isLoading } = useQuery({
        queryKey: ['services'],
        queryFn: async () => {
            const res = await serviceAPI.getServices();
            return res.data;
        },
    });

    const createMutation = useMutation({
        mutationFn: (data: any) => serviceAPI.createService(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['services'] });
            setShowModal(false);
            setFormData({ name: '', description: '', durationMinutes: 30, price: 0 });
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: any) => serviceAPI.updateService(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['services'] });
            setShowModal(false);
            setEditingService(null);
            setFormData({ name: '', description: '', durationMinutes: 30, price: 0 });
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => serviceAPI.deleteService(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['services'] });
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingService) {
            updateMutation.mutate({ id: editingService.id, data: formData });
        } else {
            createMutation.mutate(formData);
        }
    };

    const openEditModal = (service: any) => {
        setEditingService(service);
        setFormData({
            name: service.name,
            description: service.description || '',
            durationMinutes: service.durationMinutes,
            price: service.price,
        });
        setShowModal(true);
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
                <p className="text-gray-500 font-medium">Loading services...</p>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto space-y-6 lg:space-y-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <h1 className="text-3xl lg:text-4xl font-extrabold text-gray-900 tracking-tight">Services</h1>
                    <p className="text-gray-500 mt-1 lg:mt-2 text-base lg:text-lg">Manage and organize your salon offerings.</p>
                </div>
                <button
                    onClick={() => {
                        setShowModal(true);
                        setEditingService(null);
                        setFormData({ name: '', description: '', durationMinutes: 30, price: 0 });
                    }}
                    className="w-full md:w-auto group bg-primary-600 hover:bg-primary-700 text-white px-6 py-3.5 lg:py-3 rounded-xl lg:rounded-2xl font-bold transition-all duration-300 shadow-lg shadow-primary-200 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98]"
                >
                    <Plus className="w-5 h-5 transition-transform group-hover:rotate-90" />
                    <span>New Service</span>
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {services?.map((service: any) => (
                    <div key={service.id} className="group relative bg-white rounded-2xl lg:rounded-[2rem] p-6 lg:p-8 border border-gray-100 hover:border-primary-100 transition-all duration-300 lg:hover:shadow-2xl lg:hover:shadow-primary-100/50 shadow-sm">
                        <div className="absolute top-4 right-4 lg:top-6 lg:right-6 flex gap-2 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                            <button
                                onClick={() => openEditModal(service)}
                                className="p-2.5 lg:p-3 bg-white border border-gray-100 rounded-xl hover:bg-primary-50 hover:text-primary-600 transition-colors shadow-sm"
                                title="Edit Service"
                            >
                                <Pencil className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                            </button>
                            <button
                                onClick={() => {
                                    if (confirm('Are you sure you want to delete this service?')) {
                                        deleteMutation.mutate(service.id);
                                    }
                                }}
                                className="p-2.5 lg:p-3 bg-white border border-gray-100 rounded-xl hover:bg-red-50 hover:text-red-600 transition-colors shadow-sm text-gray-400"
                                title="Delete Service"
                            >
                                <Trash2 className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                            </button>
                        </div>

                        <div className="w-12 h-12 lg:w-14 lg:h-14 bg-primary-50 rounded-xl lg:rounded-2xl flex items-center justify-center text-primary-600 mb-4 lg:mb-6 lg:group-hover:scale-110 transition-transform">
                            <Scissors className="w-6 h-6 lg:w-7 lg:h-7" />
                        </div>

                        <h3 className="text-xl lg:text-2xl font-bold text-gray-900 mb-2 lg:mb-3">{service.name}</h3>
                        <p className="text-gray-500 text-xs lg:text-sm mb-6 lg:mb-8 line-clamp-2 leading-relaxed h-8 lg:h-10">
                            {service.description || 'No description provided for this service.'}
                        </p>

                        <div className="flex items-center justify-between pt-4 lg:pt-6 border-t border-gray-50">
                            <div className="flex flex-col">
                                <span className="text-[9px] lg:text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-0.5 lg:mb-1">Price</span>
                                <span className="text-xl lg:text-2xl font-black text-primary-600">Rs.{service.price}</span>
                            </div>
                            <div className="flex flex-col items-end">
                                <span className="text-[9px] lg:text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-0.5 lg:mb-1">Duration</span>
                                <div className="flex items-center gap-1.5 text-gray-700 font-bold text-sm lg:text-base">
                                    <Clock className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-gray-400" />
                                    <span>{service.durationMinutes}m</span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
                {services?.length === 0 && (
                    <div className="col-span-full py-12 lg:py-20 text-center bg-gray-50 rounded-[2rem] lg:rounded-[3rem] border-2 border-dashed border-gray-200">
                        <Scissors className="w-10 h-10 lg:w-12 lg:h-12 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg lg:text-xl font-bold text-gray-400">No Services Found</h3>
                        <p className="text-gray-500 mt-2 text-sm lg:text-base">Start by adding your first salon service.</p>
                    </div>
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-md flex items-center justify-center z-[100] p-4 animate-in fade-in duration-300">
                    <div className="bg-white rounded-2xl lg:rounded-[2.5rem] p-6 lg:p-10 max-w-lg w-full shadow-2xl animate-in zoom-in-95 duration-300 relative max-h-[90vh] overflow-y-auto">
                        <button
                            onClick={() => setShowModal(false)}
                            className="absolute top-6 right-6 lg:top-8 lg:right-8 text-gray-400 hover:text-gray-600 transition-colors"
                        >
                            <X className="w-5 h-5 lg:w-6 lg:h-6" />
                        </button>

                        <h2 className="text-2xl lg:text-3xl font-black text-gray-900 mb-6 lg:mb-8">
                            {editingService ? 'Edit' : 'Create'} <span className="text-primary-600">Service</span>
                        </h2>

                        <form onSubmit={handleSubmit} className="space-y-4 lg:space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] lg:text-sm font-bold text-gray-500 ml-1 uppercase tracking-wider">Service Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full bg-gray-50 border-none rounded-xl lg:rounded-2xl px-5 lg:px-6 py-3 lg:py-4 focus:ring-2 focus:ring-primary-500 font-medium transition-all text-sm lg:text-base"
                                    placeholder="e.g. Haircut & Style"
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] lg:text-sm font-bold text-gray-500 ml-1 uppercase tracking-wider">Description</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full bg-gray-50 border-none rounded-xl lg:rounded-2xl px-5 lg:px-6 py-3 lg:py-4 focus:ring-2 focus:ring-primary-500 font-medium transition-all text-sm lg:text-base"
                                    rows={3}
                                    placeholder="What's included in this service?"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] lg:text-sm font-bold text-gray-500 ml-1 uppercase tracking-wider">Duration (m)</label>
                                    <div className="relative">
                                        <Clock className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 lg:w-5 lg:h-5 text-gray-400" />
                                        <input
                                            type="number"
                                            value={formData.durationMinutes}
                                            onChange={(e) => setFormData({ ...formData, durationMinutes: Number(e.target.value) })}
                                            className="w-full bg-gray-50 border-none rounded-xl lg:rounded-2xl pl-11 lg:pl-12 pr-4 lg:pr-6 py-3 lg:py-4 focus:ring-2 focus:ring-primary-500 font-bold transition-all text-sm lg:text-base"
                                            min="1"
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] lg:text-sm font-bold text-gray-500 ml-1 uppercase tracking-wider">Price (Rs.)</label>
                                    <div className="relative">
                                        <span className="absolute left-5 top-1/2 -translate-y-1/2 font-bold text-gray-400 text-sm lg:text-base">Rs.</span>
                                        <input
                                            type="number"
                                            value={formData.price}
                                            onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                                            className="w-full bg-gray-50 border-none rounded-xl lg:rounded-2xl pl-12 lg:pl-14 pr-4 lg:pr-6 py-3 lg:py-4 focus:ring-2 focus:ring-primary-500 font-bold transition-all text-primary-600 text-sm lg:text-base"
                                            min="0"
                                            step="0.01"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowModal(false);
                                        setEditingService(null);
                                    }}
                                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold py-3.5 lg:py-4 rounded-xl lg:rounded-2xl transition-all order-2 sm:order-1"
                                >
                                    Cancel
                                </button>
                                <button type="submit" className="flex-1 bg-primary-600 hover:bg-primary-700 text-white font-bold py-3.5 lg:py-4 rounded-xl lg:rounded-2xl shadow-lg shadow-primary-200 transition-all flex items-center justify-center gap-2 order-1 sm:order-2">
                                    {editingService ? (
                                        <>
                                            <Pencil className="w-4 h-4" />
                                            Update
                                        </>
                                    ) : (
                                        <>
                                            <Plus className="w-5 h-5" />
                                            Create
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );

};

export default ServicesManagementPage;
