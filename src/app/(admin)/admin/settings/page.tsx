'use client';

import { useState, useEffect } from 'react';
import { Card } from '../../../components/ui/index';
import { useAuth } from '../../../context/AuthContext';
import { PermissionMatrix } from '../../../components/permission/PermissionMatrix';
import { useRolePermissions } from '../../../hooks/useRolePermissions';
import { Shield, Settings, User, Bell, Lock, MapPin } from 'lucide-react';
import { apiService } from '../../../lib/api';

export default function SettingsPage() {
  const { user } = useAuth();
  const { rolePermissions, isLoading } = useRolePermissions();
  
  const [activeTab, setActiveTab] = useState('profile');
  const isSuperAdmin = user?.role === 'super_admin';
  const canEditContact = ['super_admin', 'admin', 'manager'].includes(user?.role || '');

  const [contactForm, setContactForm] = useState({
    phone: '',
    phone_hours: '',
    email: '',
    email_note: '',
    address_line1: '',
    address_line2: '',
    weekday_hours: '',
    saturday_hours: '',
    sunday_hours: '',
    maps_url: '',
  });
  const [contactLoading, setContactLoading] = useState(false);
  const [contactSaving, setContactSaving] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);

  useEffect(() => {
    if (activeTab === 'contact' && canEditContact) {
      const fetchContact = async () => {
        try {
          setContactLoading(true);
          setContactError(null);
          const data = await apiService.getContactSettings();
          setContactForm({
            phone: data.phone || '',
            phone_hours: data.phone_hours || '',
            email: data.email || '',
            email_note: data.email_note || '',
            address_line1: data.address_line1 || '',
            address_line2: data.address_line2 || '',
            weekday_hours: data.weekday_hours || '',
            saturday_hours: data.saturday_hours || '',
            sunday_hours: data.sunday_hours || '',
            maps_url: data.maps_url || '',
          });
        } catch (err: any) {
          setContactError(err?.message || 'Impossible de charger les coordonnées.');
        } finally {
          setContactLoading(false);
        }
      };
      fetchContact();
    }
  }, [activeTab, canEditContact]);

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setContactSaving(true);
      setContactError(null);
      await apiService.updateContactSettings(contactForm);
    } catch (err: any) {
      setContactError(err?.message || 'Erreur lors de la sauvegarde.');
    } finally {
      setContactSaving(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-light text-stone-800">Paramètres</h1>
          <p className="text-stone-600 mt-1">
            Gérer vos préférences et voir les permissions système
          </p>
        </div>
        
        {/* User Role Badge */}
        <div className="flex items-center gap-2 px-4 py-2 bg-stone-100 rounded-full">
          <Shield className="w-4 h-4 text-stone-600" />
          <span className="text-sm font-medium text-stone-700 capitalize">
            {user?.role?.replace('_', ' ') || 'Utilisateur'}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-stone-200">
        <nav className="flex space-x-1">
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-4 py-2 rounded-t-lg font-medium transition-all duration-200 flex items-center gap-2 ${
              activeTab === 'profile'
                ? 'bg-white border-t border-x border-stone-200 text-amber-600'
                : 'text-stone-600 hover:text-stone-800 hover:bg-stone-50'
            }`}
          >
            <User className="w-4 h-4" />
            Profil
          </button>
          
          <button
            onClick={() => setActiveTab('preferences')}
            className={`px-4 py-2 rounded-t-lg font-medium transition-all duration-200 flex items-center gap-2 ${
              activeTab === 'preferences'
                ? 'bg-white border-t border-x border-stone-200 text-amber-600'
                : 'text-stone-600 hover:text-stone-800 hover:bg-stone-50'
            }`}
          >
            <Bell className="w-4 h-4" />
            Préférences
          </button>
          
          {canEditContact && (
            <button
              onClick={() => setActiveTab('contact')}
              className={`px-4 py-2 rounded-t-lg font-medium transition-all duration-200 flex items-center gap-2 ${
                activeTab === 'contact'
                  ? 'bg-white border-t border-x border-stone-200 text-amber-600'
                  : 'text-stone-600 hover:text-stone-800 hover:bg-stone-50'
              }`}
            >
              <MapPin className="w-4 h-4" />
              Contact
            </button>
          )}

          {isSuperAdmin && (
            <button
              onClick={() => setActiveTab('permissions')}
              className={`px-4 py-2 rounded-t-lg font-medium transition-all duration-200 flex items-center gap-2 ${
                activeTab === 'permissions'
                  ? 'bg-white border-t border-x border-stone-200 text-amber-600'
                  : 'text-stone-600 hover:text-stone-800 hover:bg-stone-50'
              }`}
            >
              <Lock className="w-4 h-4" />
              Permissions
            </button>
          )}
          
          <button
            onClick={() => setActiveTab('system')}
            className={`px-4 py-2 rounded-t-lg font-medium transition-all duration-200 flex items-center gap-2 ${
              activeTab === 'system'
                ? 'bg-white border-t border-x border-stone-200 text-amber-600'
                : 'text-stone-600 hover:text-stone-800 hover:bg-stone-50'
            }`}
          >
            <Settings className="w-4 h-4" />
            Système
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      <div className="pt-2">
        {activeTab === 'profile' && (
          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-stone-800 mb-4 flex items-center gap-2">
                <User className="w-5 h-5" />
                Profil Utilisateur
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">
                    Nom complet
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                    placeholder="Votre nom complet"
                    defaultValue={user?.full_name || ''}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    className="w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                    placeholder="votre@email.com"
                    defaultValue={user?.email || ''}
                    readOnly
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">
                    Rôle
                  </label>
                  <div className="px-4 py-3 border border-stone-300 rounded-xl bg-stone-50">
                    <span className="text-stone-800 capitalize">
                      {user?.role?.replace('_', ' ') || 'Non défini'}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 mt-1">
                    Le rôle ne peut être modifié que par un Super Admin
                  </p>
                </div>
              </div>
            </Card>
          </div>
        )}

        {activeTab === 'preferences' && (
          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-stone-800 mb-4 flex items-center gap-2">
                <Bell className="w-5 h-5" />
                Préférences de Notification
              </h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-stone-200 rounded-xl hover:bg-stone-50 transition-colors">
                  <div>
                    <div className="font-medium text-stone-800">Notifications email</div>
                    <div className="text-sm text-stone-600">
                      Recevoir des notifications par email
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-stone-200 peer-focus:ring-4 peer-focus:ring-amber-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                  </label>
                </div>
                
                <div className="flex items-center justify-between p-4 border border-stone-200 rounded-xl hover:bg-stone-50 transition-colors">
                  <div>
                    <div className="font-medium text-stone-800">Notifications push</div>
                    <div className="text-sm text-stone-600">
                      Recevoir des notifications dans le navigateur
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-stone-200 peer-focus:ring-4 peer-focus:ring-amber-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                  </label>
                </div>
                
                <div className="flex items-center justify-between p-4 border border-stone-200 rounded-xl hover:bg-stone-50 transition-colors">
                  <div>
                    <div className="font-medium text-stone-800">Mode sombre</div>
                    <div className="text-sm text-stone-600">
                      Activer le thème sombre automatiquement
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" />
                    <div className="w-11 h-6 bg-stone-200 peer-focus:ring-4 peer-focus:ring-amber-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                  </label>
                </div>
              </div>
            </Card>
          </div>
        )}

        {activeTab === 'permissions' && isSuperAdmin && (
          <div>
            {isLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500 mx-auto"></div>
                <p className="text-stone-600 mt-4">Chargement des permissions...</p>
              </div>
            ) : (
              <PermissionMatrix 
                rolePermissions={rolePermissions}
                currentUserRole={user?.role || ''}
              />
            )}
          </div>
        )}

        {activeTab === 'system' && isSuperAdmin && (
          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-stone-800 mb-4 flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Paramètres Système
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">
                    Nom du système
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                    placeholder="Nour Distribution"
                    defaultValue="Nour Distribution"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">
                    Email de support
                  </label>
                  <input
                    type="email"
                    className="w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                    placeholder="support@nourdistribution.com"
                    defaultValue="support@nourdistribution.com"
                  />
                </div>
                
                <div className="pt-4 border-t border-stone-200">
                  <h3 className="font-medium text-stone-800 mb-3">Options avancées</h3>
                  <div className="space-y-3">
                    <label className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        className="w-4 h-4 text-amber-500 border-stone-300 rounded focus:ring-amber-500"
                        defaultChecked
                      />
                      <span className="text-sm text-stone-700">
                        Activer la journalisation détaillée
                      </span>
                    </label>
                    
                    <label className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        className="w-4 h-4 text-amber-500 border-stone-300 rounded focus:ring-amber-500"
                      />
                      <span className="text-sm text-stone-700">
                        Forcer la double authentification
                      </span>
                    </label>
                    
                    <label className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        className="w-4 h-4 text-amber-500 border-stone-300 rounded focus:ring-amber-500"
                        defaultChecked
                      />
                      <span className="text-sm text-stone-700">
                        Sauvegardes automatiques quotidiennes
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        )}

        {activeTab === 'contact' && canEditContact && (
          <Card className="p-6">
            <h2 className="text-xl font-semibold text-stone-800 mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              Coordonnées publiques (Page Contact)
            </h2>
            {contactError && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                {contactError}
              </div>
            )}
            {contactLoading ? (
              <p className="text-sm text-stone-500">Chargement des coordonnées...</p>
            ) : (
              <form onSubmit={handleSaveContact} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Téléphone *</label>
                    <input
                      type="text"
                      required
                      value={contactForm.phone}
                      onChange={(e) => setContactForm(prev => ({ ...prev, phone: e.target.value }))}
                      className="w-full px-4 py-2.5 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Disponibilité téléphone</label>
                    <input
                      type="text"
                      value={contactForm.phone_hours}
                      onChange={(e) => setContactForm(prev => ({ ...prev, phone_hours: e.target.value }))}
                      placeholder="Ex: Lun-Ven, 9h-18h"
                      className="w-full px-4 py-2.5 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Email *</label>
                    <input
                      type="email"
                      required
                      value={contactForm.email}
                      onChange={(e) => setContactForm(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full px-4 py-2.5 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Note email</label>
                    <input
                      type="text"
                      value={contactForm.email_note}
                      onChange={(e) => setContactForm(prev => ({ ...prev, email_note: e.target.value }))}
                      placeholder="Ex: Réponse sous 24h"
                      className="w-full px-4 py-2.5 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Adresse (ligne 1) *</label>
                    <input
                      type="text"
                      required
                      value={contactForm.address_line1}
                      onChange={(e) => setContactForm(prev => ({ ...prev, address_line1: e.target.value }))}
                      className="w-full px-4 py-2.5 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Adresse (ligne 2 / Ville)</label>
                    <input
                      type="text"
                      value={contactForm.address_line2}
                      onChange={(e) => setContactForm(prev => ({ ...prev, address_line2: e.target.value }))}
                      className="w-full px-4 py-2.5 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Horaires Lundi - Vendredi</label>
                    <input
                      type="text"
                      value={contactForm.weekday_hours}
                      onChange={(e) => setContactForm(prev => ({ ...prev, weekday_hours: e.target.value }))}
                      className="w-full px-4 py-2.5 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Horaires Samedi</label>
                    <input
                      type="text"
                      value={contactForm.saturday_hours}
                      onChange={(e) => setContactForm(prev => ({ ...prev, saturday_hours: e.target.value }))}
                      className="w-full px-4 py-2.5 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Horaires Dimanche</label>
                    <input
                      type="text"
                      value={contactForm.sunday_hours}
                      onChange={(e) => setContactForm(prev => ({ ...prev, sunday_hours: e.target.value }))}
                      className="w-full px-4 py-2.5 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Lien Google Maps</label>
                    <input
                      type="url"
                      value={contactForm.maps_url}
                      onChange={(e) => setContactForm(prev => ({ ...prev, maps_url: e.target.value }))}
                      placeholder="https://maps.google.com/..."
                      className="w-full px-4 py-2.5 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                    />
                  </div>
                </div>
                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    disabled={contactSaving}
                    className="px-6 py-2.5 bg-amber-600 text-white rounded-xl font-medium hover:bg-amber-700 disabled:opacity-50 transition-colors"
                  >
                    {contactSaving ? 'Enregistrement...' : 'Enregistrer les coordonnées'}
                  </button>
                </div>
              </form>
            )}
          </Card>
        )}

        {activeTab === 'system' && !isSuperAdmin && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8 text-stone-400" />
            </div>
            <h3 className="text-xl font-semibold text-stone-800 mb-2">
              Accès restreint
            </h3>
            <p className="text-stone-600 max-w-md mx-auto">
              Seul le Super Admin peut accéder aux paramètres système.
              Contactez votre administrateur pour plus d'informations.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}