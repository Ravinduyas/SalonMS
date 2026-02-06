import React, { useState } from 'react';
import { useNavigate, useLocation, NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
    LayoutDashboard,
    Calendar,
    Scissors,
    Clock,
    LogOut,
    ChevronRight,
    Menu,
    Bell,
    Settings,
    CreditCard,
} from 'lucide-react';

interface LayoutProps {
    children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
    const { user, logout, isOwner } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
    };

    const ownerLinks = [
        { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
        { name: 'Schedule', path: '/admin/appointments', icon: Calendar },
        { name: 'Services', path: '/admin/services', icon: Scissors },
        { name: 'Availability', path: '/admin/hours', icon: Clock },
        { name: 'Payments', path: '/admin/payments', icon: CreditCard },
    ];

    const clientLinks = [
        { name: 'Salon Profile', path: '/salon', icon: Scissors },
        { name: 'Book Appointment', path: '/book', icon: Calendar },
    ];

    const navLinks = isOwner ? ownerLinks : clientLinks;

    const PublicHeader = () => (
        <header className="h-20 lg:h-24 bg-white/80 backdrop-blur-md border-b border-gray-100 flex items-center justify-between px-6 lg:px-10 sticky top-0 z-50">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary-200">
                    <Scissors className="w-5 h-5" />
                </div>
                <span className="text-xl lg:text-2xl font-black text-gray-900 tracking-tight">BeddleHub</span>
            </div>
            <div className="flex items-center gap-4">
                <NavLink to="/salon" className={({ isActive }) => `text-sm font-bold transition-colors ${isActive ? 'text-primary-600' : 'text-gray-500 hover:text-gray-900'}`}>Salon</NavLink>
                <button
                    onClick={() => navigate('/book')}
                    className="bg-gray-900 text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-black transition-all shadow-lg shadow-gray-200"
                >
                    Book Now
                </button>
            </div>
        </header>
    );

    if (!user) {
        return (
            <div className="min-h-screen bg-[#F8FAFC]">
                <PublicHeader />
                <main className="max-w-7xl mx-auto py-8 lg:py-12 px-4 lg:px-10">
                    {children}
                </main>
            </div>
        );
    }

    const SidebarContent = () => (
        <div className="flex flex-col h-full py-8">
            {/* Brand */}
            <div className={`px-8 mb-12 flex items-center transition-all duration-500 ${isSidebarOpen ? 'justify-between' : 'justify-center'}`}>
                {(isSidebarOpen || isMobileMenuOpen) && (
                    <div className="flex items-center gap-3 text-nowrap">
                        <div className="w-10 h-10 bg-primary-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary-200">
                            <Scissors className="w-5 h-5" />
                        </div>
                        <span className="text-2xl font-black text-gray-900 tracking-tight">BeddleHub</span>
                    </div>
                )}
                {!isMobileMenuOpen && (
                    <button
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className={`w-10 h-10 rounded-2xl border border-gray-100 hidden lg:flex items-center justify-center text-gray-400 hover:text-primary-600 hover:border-primary-100 transition-all ${!isSidebarOpen && 'bg-gray-50'}`}
                    >
                        {isSidebarOpen ? <ChevronRight className="w-5 h-5 rotate-180" /> : <Menu className="w-5 h-5" />}
                    </button>
                )}
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 space-y-2">
                {(isSidebarOpen || isMobileMenuOpen) && (
                    <p className="px-6 pb-4 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Main Navigation</p>
                )}
                {navLinks.map((link) => (
                    <NavLink
                        key={link.path}
                        to={link.path}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={({ isActive }) =>
                            `group relative flex items-center gap-4 px-6 py-4 rounded-[1.5rem] transition-all duration-300 ${isActive
                                ? 'bg-primary-600 text-white shadow-xl shadow-primary-200'
                                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                            }`
                        }
                    >
                        <link.icon className={`transition-transform duration-300 ${(isSidebarOpen || isMobileMenuOpen) ? 'w-5 h-5' : 'w-6 h-6 mx-auto group-hover:scale-110'}`} />
                        {(isSidebarOpen || isMobileMenuOpen) && <span className="font-bold tracking-tight">{link.name}</span>}
                        {link.path === location.pathname && (isSidebarOpen || isMobileMenuOpen) && (
                            <div className="absolute right-6 w-1.5 h-1.5 bg-white/40 rounded-full" />
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* Footer / Account */}
            <div className="px-4 mt-auto">
                <button
                    onClick={handleLogout}
                    className={`group flex items-center gap-4 px-6 py-4 rounded-[1.5rem] text-gray-400 hover:bg-red-50 hover:text-red-600 transition-all duration-300 w-full`}
                >
                    <LogOut className={`transition-transform duration-300 ${(isSidebarOpen || isMobileMenuOpen) ? 'w-5 h-5' : 'w-6 h-6 mx-auto group-hover:rotate-12'}`} />
                    {(isSidebarOpen || isMobileMenuOpen) && <span className="font-bold tracking-tight">Logout</span>}
                </button>
            </div>
        </div>
    );

    return (
        <div className="flex h-screen bg-gray-50/50 overflow-hidden font-medium">
            {/* Mobile Overlay */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            {/* Premium Sidebar - Desktop */}
            <aside
                className={`transition-all duration-500 ease-in-out bg-white border-r border-gray-100 hidden lg:flex flex-col relative z-30 ${isSidebarOpen ? 'w-80' : 'w-24'
                    }`}
            >
                <SidebarContent />
            </aside>

            {/* Mobile Sidebar - Drawer */}
            <aside
                className={`fixed inset-y-0 left-0 w-80 bg-white z-50 transform transition-transform duration-500 ease-in-out lg:hidden ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                <SidebarContent />
            </aside>

            {/* Main Content */}
            <div className="flex flex-col flex-1 min-w-0 overflow-hidden relative">
                {/* Header */}
                <header className="h-20 lg:h-24 bg-white/80 backdrop-blur-md border-b border-gray-100 flex items-center justify-between px-4 lg:px-10 relative z-20">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsMobileMenuOpen(true)}
                            className="lg:hidden p-2 -ml-2 text-gray-500 hover:text-primary-600 transition-colors"
                        >
                            <Menu className="w-6 h-6" />
                        </button>
                        <div className="flex flex-col">
                            <p className="hidden xs:block text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-0.5">Application Stage</p>
                            <h1 className="text-lg lg:text-xl font-black text-gray-900 tracking-tight line-clamp-1">
                                {navLinks.find((l) => l.path === location.pathname)?.name || 'Welcome'}
                            </h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 lg:gap-6">
                        <button className="relative w-10 h-10 lg:w-12 lg:h-12 flex items-center justify-center rounded-2xl bg-gray-50 border border-gray-100 text-gray-400 hover:text-primary-600 transition-all">
                            <Bell className="w-4 h-4 lg:w-5 lg:h-5" />
                            <div className="absolute top-2.5 right-2.5 lg:top-3.5 lg:right-3.5 w-2 h-2 bg-primary-600 rounded-full border-2 border-white" />
                        </button>

                        <div className="relative">
                            <button
                                onClick={() => setIsProfileOpen(!isProfileOpen)}
                                className="group flex items-center gap-3 pl-1 pr-1 lg:pr-4 py-1 rounded-full bg-gray-50 border border-gray-100 hover:border-primary-100 transition-all"
                            >
                                <div className="h-8 w-8 lg:h-10 lg:w-10 rounded-full bg-primary-600 flex items-center justify-center text-white font-black text-xs border-2 border-white shadow-md group-hover:scale-110 transition-transform">
                                    {getInitials(user.name)}
                                </div>
                                <div className="hidden sm:flex flex-col items-start leading-tight">
                                    <span className="text-sm font-black text-gray-900 tracking-tight">{user.name.split(' ')[0]}</span>
                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{isOwner ? 'Owner' : 'Client'}</span>
                                </div>
                            </button>

                            {isProfileOpen && (
                                <>
                                    <div className="fixed inset-0 z-10" onClick={() => setIsProfileOpen(false)} />
                                    <div className="absolute right-0 mt-4 w-64 origin-top-right bg-white rounded-[2rem] shadow-2xl ring-1 ring-black/5 p-4 z-20 animate-in slide-in-from-top-2 duration-300">
                                        <div className="p-4 mb-2 bg-gray-50 rounded-2xl">
                                            <p className="text-sm font-black text-gray-900 truncate">{user.name}</p>
                                            <p className="text-[10px] text-gray-400 font-bold truncate tracking-widest uppercase">{user.email}</p>
                                        </div>
                                        <button className="flex items-center gap-3 w-full px-4 py-3 text-sm font-bold text-gray-600 hover:bg-gray-50 rounded-xl transition-all">
                                            <Settings className="w-4 h-4" /> Account Settings
                                        </button>
                                        <button
                                            onClick={handleLogout}
                                            className="flex items-center gap-3 w-full px-4 py-3 text-sm font-black text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                        >
                                            <LogOut className="w-4 h-4" /> Sign Out
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                {/* Main scrollable area */}
                <main className="flex-1 overflow-y-auto bg-[#F8FAFC] custom-scrollbar">
                    <div className="max-w-7xl mx-auto py-6 lg:py-12 px-4 lg:px-10">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
};

