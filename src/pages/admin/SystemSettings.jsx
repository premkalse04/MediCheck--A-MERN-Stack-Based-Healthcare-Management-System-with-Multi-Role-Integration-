import React, { useState, useEffect } from 'react';
import {
    Settings,
    Save,
    Loader2,
    AlertCircle,
    Clock,
    Shield,
    Mail,
    Wrench,
    ToggleLeft,
    ToggleRight,
    CheckCircle
} from 'lucide-react';

const SystemSettings = () => {
    const [settings, setSettings] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [modified, setModified] = useState({});

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/admin/settings', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();

            if (data.success) {
                setSettings(data.data);
            } else {
                setError(data.message);
            }
        } catch (err) {
            setError('Failed to fetch settings');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (key, value) => {
        setModified(prev => ({ ...prev, [key]: value }));
        setSuccess('');
    };

    const getValue = (key, defaultValue) => {
        if (key in modified) return modified[key];
        // Find the setting in settings object
        for (const category of Object.values(settings)) {
            const setting = category.find(s => s.key === key);
            if (setting) return setting.value;
        }
        return defaultValue;
    };

    const handleSave = async () => {
        if (Object.keys(modified).length === 0) return;

        setSaving(true);
        setError('');
        try {
            const token = localStorage.getItem('token');
            const settingsToUpdate = Object.entries(modified).map(([key, value]) => ({ key, value }));

            const res = await fetch('/api/admin/settings', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ settings: settingsToUpdate })
            });

            const data = await res.json();
            if (data.success) {
                setSuccess('Settings saved successfully!');
                setModified({});
                fetchSettings();
            } else {
                setError(data.message);
            }
        } catch (err) {
            setError('Failed to save settings');
        } finally {
            setSaving(false);
        }
    };

    const getCategoryIcon = (category) => {
        const icons = {
            otp: Clock,
            security: Shield,
            email: Mail,
            maintenance: Wrench,
            general: Settings
        };
        return icons[category] || Settings;
    };

    const getCategoryColor = (category) => {
        const colors = {
            otp: 'bg-purple-100 text-purple-600',
            security: 'bg-red-100 text-red-600',
            email: 'bg-blue-100 text-blue-600',
            maintenance: 'bg-orange-100 text-orange-600',
            general: 'bg-green-100 text-green-600'
        };
        return colors[category] || 'bg-gray-100 text-gray-600';
    };

    const renderSettingInput = (setting) => {
        const value = getValue(setting.key, setting.value);

        if (typeof setting.value === 'boolean') {
            return (
                <button
                    onClick={() => handleChange(setting.key, !value)}
                    className={`p-2 rounded-lg transition-colors ${value ? 'text-green-600' : 'text-gray-400'}`}
                >
                    {value ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8" />}
                </button>
            );
        }

        if (typeof setting.value === 'number') {
            return (
                <input
                    type="number"
                    value={value}
                    onChange={(e) => handleChange(setting.key, parseInt(e.target.value) || 0)}
                    className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-center"
                />
            );
        }

        return (
            <input
                type="text"
                value={value}
                onChange={(e) => handleChange(setting.key, e.target.value)}
                className="flex-1 max-w-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
        );
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">System Settings</h1>
                    <p className="text-gray-500">Configure system preferences</p>
                </div>
                <button
                    onClick={handleSave}
                    disabled={saving || Object.keys(modified).length === 0}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Save Changes
                </button>
            </div>

            {/* Messages */}
            {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
                    <AlertCircle className="w-5 h-5" />
                    <span>{error}</span>
                </div>
            )}
            {success && (
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-green-700">
                    <CheckCircle className="w-5 h-5" />
                    <span>{success}</span>
                </div>
            )}

            {/* Settings */}
            {loading ? (
                <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                </div>
            ) : (
                <div className="space-y-6">
                    {Object.entries(settings).map(([category, categorySettings]) => {
                        const Icon = getCategoryIcon(category);
                        return (
                            <div key={category} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                                {/* Category Header */}
                                <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getCategoryColor(category)}`}>
                                        <Icon className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-900 capitalize">{category} Settings</h3>
                                        <p className="text-sm text-gray-500">{categorySettings.length} setting(s)</p>
                                    </div>
                                </div>

                                {/* Settings List */}
                                <div className="divide-y divide-gray-200">
                                    {categorySettings.map((setting) => (
                                        <div key={setting.key} className="px-6 py-4 flex items-center justify-between gap-4">
                                            <div className="flex-1 min-w-0">
                                                <p className="font-medium text-gray-900">
                                                    {setting.key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                                </p>
                                                <p className="text-sm text-gray-500">{setting.description}</p>
                                            </div>
                                            {renderSettingInput(setting)}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default SystemSettings;
