'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card } from '../../../../../components/ui/Card';
import { Button } from '../../../../../components/ui/Button';
import { Input } from '../../../../../components/ui/Input';
import { Select } from '../../../../../components/ui/Select';
import { Textarea } from '../../../../../components/ui/Textarea';
import { ProductSearch } from '../../../../../components/features/ProductSearch';
import { apiService } from '../../../../../lib/api';

interface DevisLine {
  product_id: string;
  product_name: string;
  product_sku: string;
  quantity: number;
  unit_price: number;
}

const TVA_RATE = 0.19;

export default function NewDevisPage() {
  const router = useRouter();
  const [clients, setClients] = useState<any[]>([]);
  const [loadingClients, setLoadingClients] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const today = new Date().toISOString().split('T')[0];
  const defaultDue = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const [clientId, setClientId] = useState('');
  const [issueDate, setIssueDate] = useState(today);
  const [dueDate, setDueDate] = useState(defaultDue);
  const [discount, setDiscount] = useState('0');
  const [shippingFee, setShippingFee] = useState('0');
  const [notes, setNotes] = useState('');
  const [terms, setTerms] = useState('Devis valable 30 jours.');
  const [lines, setLines] = useState<DevisLine[]>([]);

  useEffect(() => {
    const loadClients = async () => {
      try {
        setLoadingClients(true);
        const res = await apiService.getClients({ limit: 500 });
        setClients(res.clients || []);
      } catch (err) {
        console.error('Error loading clients:', err);
        setError('Impossible de charger la liste des clients.');
      } finally {
        setLoadingClients(false);
      }
    };
    loadClients();
  }, []);

  const getClientLabel = (client: any) => {
    const name =
      client.type === 'b2b'
        ? client.company_name || 'Entreprise'
        : `${client.first_name || ''} ${client.last_name || ''}`.trim() || 'Client';
    return `${name} (${client.type?.toUpperCase() || 'B2C'}) - ${client.phone}`;
  };

  const handleSelectProduct = (product: any) => {
    const defaultPrice = Number(product.wholesale_price ?? product.retail_price ?? 0);
    setLines((prev) => {
      const existing = prev.find((l) => l.product_id === product.id);
      if (existing) {
        return prev.map((l) =>
          l.product_id === product.id ? { ...l, quantity: l.quantity + 1 } : l
        );
      }
      return [
        ...prev,
        {
          product_id: product.id,
          product_name: product.name,
          product_sku: product.sku || '',
          quantity: 1,
          unit_price: defaultPrice,
        },
      ];
    });
  };

  const updateLine = (index: number, field: 'quantity' | 'unit_price', rawValue: string) => {
    const num = parseFloat(rawValue);
    setLines((prev) =>
      prev.map((line, i) => {
        if (i !== index) return line;
        if (field === 'quantity') {
          return { ...line, quantity: Number.isNaN(num) ? 1 : Math.max(1, Math.floor(num)) };
        }
        return { ...line, unit_price: Number.isNaN(num) ? 0 : Math.max(0, num) };
      })
    );
  };

  const removeLine = (index: number) => {
    setLines((prev) => prev.filter((_, i) => i !== index));
  };

  // Totals matching backend DocumentService.create_standalone_devis & PDFService
  const subtotal = lines.reduce((sum, l) => sum + l.quantity * l.unit_price, 0);
  const discountVal = Math.max(0, parseFloat(discount) || 0);
  const shippingVal = Math.max(0, parseFloat(shippingFee) || 0);
  const netHt = Math.max(0, subtotal - discountVal);
  const taxAmount = netHt * TVA_RATE;
  const totalAmount = netHt + taxAmount + shippingVal;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!clientId) {
      setError('Veuillez sélectionner un client.');
      return;
    }
    if (lines.length === 0) {
      setError('Veuillez ajouter au moins un produit au devis.');
      return;
    }

    try {
      setSubmitting(true);
      const created = await apiService.createDevis({
        type: 'devis',
        client_id: clientId,
        order_id: null,
        issue_date: new Date(issueDate).toISOString(),
        due_date: dueDate ? new Date(dueDate).toISOString() : null,
        items: lines.map((l) => ({
          product_id: l.product_id,
          quantity: l.quantity,
          unit_price: l.unit_price,
          discount_percent: 0,
          tax_percent: 19,
        })),
        subtotal: Number(subtotal.toFixed(3)),
        discount: Number(discountVal.toFixed(3)),
        shipping_fee: Number(shippingVal.toFixed(3)),
        tax_amount: Number(taxAmount.toFixed(3)),
        total_amount: Number(totalAmount.toFixed(3)),
        notes: notes.trim() || null,
        terms: terms.trim() || null,
      });

      if (created?.id) {
        router.push(`/admin/sales/devis/${created.id}`);
      } else {
        router.push('/admin/sales/devis');
      }
    } catch (err: any) {
      setError(err?.message || 'Erreur lors de la création du devis.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-light text-stone-800">Nouveau Devis</h1>
          <p className="text-stone-600 mt-1">Créez un devis directement sans commande préalable</p>
        </div>
        <Link href="/admin/sales/devis">
          <Button variant="secondary">← Retour aux devis</Button>
        </Link>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <div className="p-6 space-y-4">
            <h2 className="text-lg font-semibold text-stone-800">Client et Dates</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-1">
                <Select
                  label="Client"
                  required
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  disabled={loadingClients}
                  options={[
                    {
                      value: '',
                      label: loadingClients ? 'Chargement...' : 'Sélectionner un client',
                    },
                    ...clients.map((c) => ({
                      value: c.id,
                      label: getClientLabel(c),
                    })),
                  ]}
                />
              </div>
              <Input
                label="Date d'émission"
                type="date"
                required
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
              />
              <Input
                label="Date de validité"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>
        </Card>

        <Card>
          <div className="p-6 space-y-4">
            <h2 className="text-lg font-semibold text-stone-800">Produits</h2>
            <ProductSearch onSelectProduct={handleSelectProduct} />

            {lines.length === 0 ? (
              <p className="text-sm text-stone-500 py-4 text-center">
                Recherchez et sélectionnez un produit ci-dessus pour l&apos;ajouter au devis.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-stone-200 text-left text-stone-600">
                      <th className="py-2 pr-4">Produit</th>
                      <th className="py-2 px-2 w-28">Quantité</th>
                      <th className="py-2 px-2 w-36">Prix unitaire HT (DT)</th>
                      <th className="py-2 px-2 w-32 text-right">Sous-total HT</th>
                      <th className="py-2 pl-2 w-20 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {lines.map((line, idx) => (
                      <tr key={line.product_id}>
                        <td className="py-3 pr-4">
                          <div className="font-medium text-stone-900">{line.product_name}</div>
                          <div className="text-xs text-stone-500">SKU : {line.product_sku}</div>
                        </td>
                        <td className="py-3 px-2">
                          <input
                            type="number"
                            min={1}
                            step={1}
                            value={line.quantity}
                            onChange={(e) => updateLine(idx, 'quantity', e.target.value)}
                            className="w-full px-2 py-1.5 border border-stone-300 rounded-md text-stone-900"
                          />
                        </td>
                        <td className="py-3 px-2">
                          <input
                            type="number"
                            min={0}
                            step="0.001"
                            value={line.unit_price}
                            onChange={(e) => updateLine(idx, 'unit_price', e.target.value)}
                            className="w-full px-2 py-1.5 border border-stone-300 rounded-md text-stone-900"
                          />
                        </td>
                        <td className="py-3 px-2 text-right font-medium text-stone-900">
                          {(line.quantity * line.unit_price).toFixed(2)} DT
                        </td>
                        <td className="py-3 pl-2 text-right">
                          <button
                            type="button"
                            onClick={() => removeLine(idx)}
                            className="text-red-600 hover:text-red-800 text-xs font-medium"
                          >
                            Supprimer
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <div className="p-6 space-y-4">
              <h2 className="text-lg font-semibold text-stone-800">Remises & Notes</h2>
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Escompte / Remise (DT)"
                  type="number"
                  min={0}
                  step="0.001"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                />
                <Input
                  label="Frais de livraison (DT)"
                  type="number"
                  min={0}
                  step="0.001"
                  value={shippingFee}
                  onChange={(e) => setShippingFee(e.target.value)}
                />
              </div>
              <Textarea
                label="Notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Remarques pour le client..."
              />
              <Textarea
                label="Conditions"
                rows={2}
                value={terms}
                onChange={(e) => setTerms(e.target.value)}
              />
            </div>
          </Card>

          <Card>
            <div className="p-6 space-y-3">
              <h2 className="text-lg font-semibold text-stone-800">Récapitulatif</h2>
              <div className="flex justify-between text-sm text-stone-600">
                <span>Total HT</span>
                <span>{subtotal.toFixed(3)} DT</span>
              </div>
              <div className="flex justify-between text-sm text-stone-600">
                <span>Escompte</span>
                <span>-{discountVal.toFixed(3)} DT</span>
              </div>
              <div className="flex justify-between text-sm text-stone-700 font-medium">
                <span>Net HT</span>
                <span>{netHt.toFixed(3)} DT</span>
              </div>
              <div className="flex justify-between text-sm text-stone-600">
                <span>TVA (19%)</span>
                <span>{taxAmount.toFixed(3)} DT</span>
              </div>
              <div className="flex justify-between text-sm text-stone-600">
                <span>Livraison</span>
                <span>{shippingVal.toFixed(3)} DT</span>
              </div>
              <div className="pt-3 border-t border-stone-200 flex justify-between text-lg font-bold text-stone-900">
                <span>Total TTC</span>
                <span>{totalAmount.toFixed(3)} DT</span>
              </div>
            </div>
          </Card>
        </div>

        <div className="flex justify-end gap-4">
          <Link href="/admin/sales/devis">
            <Button type="button" variant="secondary" disabled={submitting}>
              Annuler
            </Button>
          </Link>
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? 'Création en cours...' : 'Créer le devis'}
          </Button>
        </div>
      </form>
    </div>
  );
}
