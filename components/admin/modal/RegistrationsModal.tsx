import { X, Loader2, User, Mail, Phone, Calendar } from "lucide-react";
import { useEffect, useState } from "react";
import { biovisionApi, dataUtils } from "@/lib/api-config";

interface RegistrationsModalProps {
    isOpen: boolean;
    onClose: () => void;
    eventId: string;
    eventTitle: string;
}

interface Registration {
    id: string;
    name: string | null;
    email: string | null;
    phone: string | null;
    status: string;
    createdAt: string;
    user?: {
        firstName: string;
        lastName: string;
        email: string;
    };
}

export default function RegistrationsModal({
    isOpen,
    onClose,
    eventId,
    eventTitle,
}: RegistrationsModalProps) {
    const [registrations, setRegistrations] = useState<Registration[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (isOpen && eventId) {
            loadRegistrations();
        }
    }, [isOpen, eventId]);

    const loadRegistrations = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await biovisionApi.getEventRegistrations(eventId);
            setRegistrations(response.data || []);
        } catch (err) {
            console.error("Failed to load registrations:", err);
            setError("Failed to load registrations. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[80vh] flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">Event Registrations</h2>
                        <p className="text-sm text-gray-500 mt-1">
                            {eventTitle} • {registrations.length} registered
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <X className="h-5 w-5 text-gray-500" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-12">
                            <Loader2 className="h-8 w-8 text-green-600 animate-spin mb-4" />
                            <p className="text-gray-500">Loading registrations...</p>
                        </div>
                    ) : error ? (
                        <div className="text-center py-12">
                            <p className="text-red-600 mb-4">{error}</p>
                            <button
                                onClick={loadRegistrations}
                                className="text-green-600 hover:text-green-700 font-medium"
                            >
                                Try Again
                            </button>
                        </div>
                    ) : registrations.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">
                            <User className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                            <p>No registrations found for this event.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {registrations.map((reg) => {
                                const displayName = reg.name || (reg.user ? `${reg.user.firstName} ${reg.user.lastName}` : 'Anonymous');
                                const displayEmail = reg.email || (reg.user ? reg.user.email : 'No email');

                                return (
                                    <div
                                        key={reg.id}
                                        className="flex items-start justify-between p-4 rounded-xl border border-gray-100 hover:border-green-100 hover:bg-green-50/30 transition-colors"
                                    >
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <span className="font-semibold text-gray-900">{displayName}</span>
                                                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${reg.user ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                                                    }`}>
                                                    {reg.user ? 'Member' : 'Guest'}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-4 text-sm text-gray-500">
                                                {displayEmail && (
                                                    <div className="flex items-center gap-1.5">
                                                        <Mail className="h-3.5 w-3.5" />
                                                        {displayEmail}
                                                    </div>
                                                )}
                                                {reg.phone && (
                                                    <div className="flex items-center gap-1.5">
                                                        <Phone className="h-3.5 w-3.5" />
                                                        {reg.phone}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="text-right">
                                            <div className="text-xs text-gray-500 flex items-center gap-1 justify-end mb-1">
                                                <Calendar className="h-3.5 w-3.5" />
                                                {dataUtils.formatDate(reg.createdAt)}
                                            </div>
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                {reg.status}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-gray-100 bg-gray-50/50 rounded-b-2xl flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}
