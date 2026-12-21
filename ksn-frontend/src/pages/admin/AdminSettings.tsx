import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Store, Shield, Bell, CreditCard, Truck, Palette,
  Save, RefreshCw, Eye, EyeOff, Copy, CheckCircle,
  Plus, Trash2, Upload, Globe, Mail, Phone, MapPin,
} from 'lucide-react';

// ─── Toggle component ─────────────────────────────────────────────────────────
const Toggle = ({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) => (
  <button onClick={() => onChange(!checked)}
    className={`w-10 h-6 rounded-full transition-all relative flex-shrink-0 ${checked ? 'bg-accent' : 'bg-white/10'}`}>
    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all shadow ${checked ? 'left-5' : 'left-1'}`} />
  </button>
);

// ─── Section wrapper ──────────────────────────────────────────────────────────
const SettingSection = ({ icon, title, subtitle, children }: {
  icon: React.ReactNode; title: string; subtitle: string; children: React.ReactNode;
}) => (
  <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass overflow-hidden">
    <div className="flex items-center gap-3 p-5 border-b border-white/[0.06]">
      <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
        {icon}
      </div>
      <div>
        <div className="font-display font-bold text-sm">{title}</div>
        <div className="text-xs text-white/30">{subtitle}</div>
      </div>
    </div>
    <div className="p-5 flex flex-col gap-4">{children}</div>
  </motion.div>
);

// ─── Input row ────────────────────────────────────────────────────────────────
const FieldRow = ({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) => (
  <div className="flex items-start justify-between gap-6">
    <div className="flex-shrink-0 w-52">
      <div className="text-sm font-medium text-white/70">{label}</div>
      {hint && <div className="text-xs text-white/30 mt-0.5 leading-relaxed">{hint}</div>}
    </div>
    <div className="flex-1">{children}</div>
  </div>
);

// ─── API Key widget ───────────────────────────────────────────────────────────
const ApiKeyField = ({ label, value }: { label: string; value: string }) => {
  const [visible, setVisible] = useState(false);
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div>
      <div className="label mb-1.5">{label}</div>
      <div className="flex gap-2">
        <input readOnly value={visible ? value : '•'.repeat(Math.min(value.length, 32))}
          className="input font-mono text-xs flex-1" />
        <button onClick={() => setVisible(!visible)} className="btn-ghost p-2.5">
          {visible ? <EyeOff size={14} /> : <Eye size={14} />}
        </button>
        <button onClick={copy} className="btn-ghost p-2.5">
          {copied ? <CheckCircle size={14} className="text-emerald" /> : <Copy size={14} />}
        </button>
      </div>
    </div>
  );
};

// ─── Delivery Zone Row ────────────────────────────────────────────────────────
const DeliveryZoneRow = ({ zone, onRemove }: { zone: { city: string; charge: number; days: string }; onRemove: () => void }) => (
  <div className="flex items-center gap-3 bg-white/[0.03] rounded-xl px-4 py-3">
    <MapPin size={13} className="text-white/30" />
    <span className="text-sm flex-1">{zone.city}</span>
    <span className="font-mono text-xs text-white/40">₹{zone.charge}</span>
    <span className="text-xs text-white/30 w-20 text-center">{zone.days}</span>
    <button onClick={onRemove} className="text-white/20 hover:text-coral transition-colors">
      <Trash2 size={13} />
    </button>
  </div>
);

// ─── Notification Row ─────────────────────────────────────────────────────────
const NotifRow = ({ label, hint, checked, onChange }: {
  label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void;
}) => (
  <div className="flex items-center justify-between gap-4 py-1">
    <div>
      <div className="text-sm font-medium text-white/70">{label}</div>
      {hint && <div className="text-xs text-white/30 mt-0.5">{hint}</div>}
    </div>
    <Toggle checked={checked} onChange={onChange} />
  </div>
);

// ─── Main Settings Page ───────────────────────────────────────────────────────
export const AdminSettings = () => {
  const [activeTab, setActiveTab] = useState<'general' | 'payments' | 'shipping' | 'notifications' | 'integrations' | 'security'>('general');
  const [saved, setSaved] = useState(false);

  // ── General state ──
  const [general, setGeneral] = useState({
    storeName: 'KSN Platform',
    tagline: 'Kitchen & Steel Network',
    email: 'admin@ksn.com',
    phone: '+91 98765 43210',
    address: 'Pune, Maharashtra, India',
    currency: 'INR',
    taxRate: '5',
    lowStockAlert: '10',
    autoApproveRetailers: false,
    maintenanceMode: false,
    orderPrefix: 'KSN',
  });

  // ── Payment state ──
  const [payments, setPayments] = useState({
    cod: true,
    upi: true,
    cards: false,
    credit: true,
    defaultCreditLimit: '50000',
    minOrderValue: '500',
    maxCreditPercent: '80',
  });

  // ── Shipping state ──
  const [shipping, setShipping] = useState({
    freeShippingThreshold: '2000',
    defaultCharge: '80',
    expressEnabled: true,
    expressCharge: '150',
  });
  const [zones, setZones] = useState([
    { city: 'Pune', charge: 0, days: '1–2 days' },
    { city: 'Mumbai', charge: 40, days: '1–2 days' },
    { city: 'Nashik', charge: 60, days: '2–3 days' },
    { city: 'Nagpur', charge: 80, days: '3–4 days' },
  ]);
  const [newZone, setNewZone] = useState({ city: '', charge: '', days: '' });

  // ── Notification state ──
  const [notifs, setNotifs] = useState({
    newOrder: true, orderStatus: true, lowStock: true,
    newRetailer: true, creditRequest: true,
    emailOrders: true, emailRetailers: false,
    smsOrders: false, pushAll: true,
  });

  // ── Security state ──
  const [security, setSecurityState] = useState({
    twoFactor: false,
    sessionTimeout: '60',
    maxLoginAttempts: '5',
    jwtExpiry: '7',
    ipWhitelist: '',
    auditLog: true,
  });

  const tabs = [
    { id: 'general', label: 'General', icon: <Store size={14} /> },
    { id: 'payments', label: 'Payments', icon: <CreditCard size={14} /> },
    { id: 'shipping', label: 'Shipping', icon: <Truck size={14} /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell size={14} /> },
    { id: 'integrations', label: 'Integrations', icon: <Globe size={14} /> },
    { id: 'security', label: 'Security', icon: <Shield size={14} /> },
  ] as const;

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="flex flex-col gap-0 animate-fade-up">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="font-display font-bold text-xl">Settings</h1>
          <p className="text-white/30 text-sm mt-0.5">Configure your platform preferences</p>
        </div>
        <button onClick={handleSave} className="btn-primary flex items-center gap-2">
          {saved ? <><CheckCircle size={14} /> Saved!</> : <><Save size={14} /> Save Changes</>}
        </button>
      </div>

      <div className="flex gap-6">
        {/* Sidebar nav */}
        <div className="w-44 flex-shrink-0">
          <div className="flex flex-col gap-0.5 sticky top-20">
            {tabs.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-left transition-all w-full ${
                  activeTab === tab.id ? 'bg-accent/10 text-accent' : 'text-white/40 hover:text-white hover:bg-white/[0.04]'
                }`}>
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col gap-5">

          {/* ── General ── */}
          {activeTab === 'general' && (
            <>
              <SettingSection icon={<Store size={18} />} title="Store Identity" subtitle="Basic store information">
                <FieldRow label="Logo" hint="Displayed in sidebar and emails">
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-accent to-blue-600 flex items-center justify-center text-2xl font-bold text-bg font-display">
                      K
                    </div>
                    <button className="btn-ghost flex items-center gap-2 text-xs"><Upload size={12} /> Upload Logo</button>
                  </div>
                </FieldRow>
                <div className="divider" />
                <FieldRow label="Store Name" hint="Appears in emails and invoices">
                  <input className="input" value={general.storeName}
                    onChange={e => setGeneral({ ...general, storeName: e.target.value })} />
                </FieldRow>
                <FieldRow label="Tagline">
                  <input className="input" value={general.tagline}
                    onChange={e => setGeneral({ ...general, tagline: e.target.value })} />
                </FieldRow>
                <FieldRow label="Contact Email" hint="Used for order confirmations">
                  <div className="relative">
                    <Mail size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                    <input className="input pl-9" value={general.email}
                      onChange={e => setGeneral({ ...general, email: e.target.value })} />
                  </div>
                </FieldRow>
                <FieldRow label="Phone">
                  <div className="relative">
                    <Phone size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                    <input className="input pl-9" value={general.phone}
                      onChange={e => setGeneral({ ...general, phone: e.target.value })} />
                  </div>
                </FieldRow>
                <FieldRow label="Address">
                  <input className="input" value={general.address}
                    onChange={e => setGeneral({ ...general, address: e.target.value })} />
                </FieldRow>
              </SettingSection>

              <SettingSection icon={<Palette size={18} />} title="Business Rules" subtitle="Order & inventory settings">
                <FieldRow label="Currency">
                  <select className="input w-40" value={general.currency}
                    onChange={e => setGeneral({ ...general, currency: e.target.value })}>
                    <option value="INR">₹ INR — Indian Rupee</option>
                    <option value="USD">$ USD — US Dollar</option>
                  </select>
                </FieldRow>
                <FieldRow label="GST Rate (%)" hint="Applied to all orders">
                  <input className="input w-24" type="number" value={general.taxRate}
                    onChange={e => setGeneral({ ...general, taxRate: e.target.value })} />
                </FieldRow>
                <FieldRow label="Low Stock Alert" hint="Notify when stock falls below">
                  <input className="input w-24" type="number" value={general.lowStockAlert}
                    onChange={e => setGeneral({ ...general, lowStockAlert: e.target.value })} />
                </FieldRow>
                <FieldRow label="Order Number Prefix">
                  <input className="input w-32 font-mono" value={general.orderPrefix}
                    onChange={e => setGeneral({ ...general, orderPrefix: e.target.value })} />
                </FieldRow>
                <div className="divider" />
                <FieldRow label="Auto-approve Retailers" hint="Retailers get approved without review">
                  <Toggle checked={general.autoApproveRetailers}
                    onChange={v => setGeneral({ ...general, autoApproveRetailers: v })} />
                </FieldRow>
                <FieldRow label="Maintenance Mode" hint="Platform will be inaccessible to users">
                  <Toggle checked={general.maintenanceMode}
                    onChange={v => setGeneral({ ...general, maintenanceMode: v })} />
                </FieldRow>
              </SettingSection>
            </>
          )}

          {/* ── Payments ── */}
          {activeTab === 'payments' && (
            <>
              <SettingSection icon={<CreditCard size={18} />} title="Payment Methods" subtitle="Configure accepted payment options">
                {[
                  { key: 'cod', label: 'Cash on Delivery', hint: 'Customer pays upon delivery' },
                  { key: 'upi', label: 'UPI / QR Payments', hint: 'Google Pay, PhonePe, Paytm' },
                  { key: 'cards', label: 'Credit / Debit Cards', hint: 'Requires payment gateway' },
                  { key: 'credit', label: 'Retailer Credit', hint: 'Wholesale credit billing' },
                ].map(m => (
                  <FieldRow key={m.key} label={m.label} hint={m.hint}>
                    <Toggle checked={payments[m.key as keyof typeof payments] as boolean}
                      onChange={v => setPayments({ ...payments, [m.key]: v })} />
                  </FieldRow>
                ))}
              </SettingSection>

              <SettingSection icon={<CreditCard size={18} />} title="Credit Settings" subtitle="Retailer credit system configuration">
                <FieldRow label="Default Credit Limit (₹)" hint="Applied to newly approved retailers">
                  <input className="input w-40 font-mono" type="number" value={payments.defaultCreditLimit}
                    onChange={e => setPayments({ ...payments, defaultCreditLimit: e.target.value })} />
                </FieldRow>
                <FieldRow label="Max Credit Utilisation" hint="Alert when retailer uses this % of limit">
                  <div className="flex items-center gap-2 w-32">
                    <input className="input font-mono" type="number" value={payments.maxCreditPercent}
                      onChange={e => setPayments({ ...payments, maxCreditPercent: e.target.value })} />
                    <span className="text-white/40 text-sm">%</span>
                  </div>
                </FieldRow>
                <FieldRow label="Minimum Order Value (₹)" hint="Orders below this amount are rejected">
                  <input className="input w-40 font-mono" type="number" value={payments.minOrderValue}
                    onChange={e => setPayments({ ...payments, minOrderValue: e.target.value })} />
                </FieldRow>
              </SettingSection>
            </>
          )}

          {/* ── Shipping ── */}
          {activeTab === 'shipping' && (
            <>
              <SettingSection icon={<Truck size={18} />} title="Shipping Rules" subtitle="Delivery charges and thresholds">
                <FieldRow label="Free Shipping Above (₹)" hint="Orders above this get free shipping">
                  <input className="input w-40 font-mono" type="number" value={shipping.freeShippingThreshold}
                    onChange={e => setShipping({ ...shipping, freeShippingThreshold: e.target.value })} />
                </FieldRow>
                <FieldRow label="Default Shipping Charge (₹)">
                  <input className="input w-40 font-mono" type="number" value={shipping.defaultCharge}
                    onChange={e => setShipping({ ...shipping, defaultCharge: e.target.value })} />
                </FieldRow>
                <div className="divider" />
                <FieldRow label="Express Delivery" hint="Same / next day delivery option">
                  <Toggle checked={shipping.expressEnabled}
                    onChange={v => setShipping({ ...shipping, expressEnabled: v })} />
                </FieldRow>
                {shipping.expressEnabled && (
                  <FieldRow label="Express Charge (₹)">
                    <input className="input w-40 font-mono" type="number" value={shipping.expressCharge}
                      onChange={e => setShipping({ ...shipping, expressCharge: e.target.value })} />
                  </FieldRow>
                )}
              </SettingSection>

              <SettingSection icon={<MapPin size={18} />} title="Delivery Zones" subtitle="City-wise delivery charges and ETA">
                <div className="flex flex-col gap-2">
                  {zones.map((z, i) => (
                    <DeliveryZoneRow key={i} zone={z} onRemove={() => setZones(zones.filter((_, j) => j !== i))} />
                  ))}
                </div>
                <div className="bg-white/[0.02] rounded-xl p-3 border border-dashed border-white/[0.06]">
                  <div className="text-xs text-white/30 mb-2 uppercase tracking-widest">Add New Zone</div>
                  <div className="flex gap-2">
                    <input className="input text-xs" placeholder="City" value={newZone.city}
                      onChange={e => setNewZone({ ...newZone, city: e.target.value })} />
                    <input className="input text-xs w-28" placeholder="Charge (₹)" type="number" value={newZone.charge}
                      onChange={e => setNewZone({ ...newZone, charge: e.target.value })} />
                    <input className="input text-xs w-28" placeholder="ETA e.g. 2–3 days" value={newZone.days}
                      onChange={e => setNewZone({ ...newZone, days: e.target.value })} />
                    <button
                      onClick={() => {
                        if (newZone.city && newZone.charge) {
                          setZones([...zones, { city: newZone.city, charge: Number(newZone.charge), days: newZone.days || '3–5 days' }]);
                          setNewZone({ city: '', charge: '', days: '' });
                        }
                      }}
                      className="btn-primary flex items-center gap-1.5 text-xs flex-shrink-0">
                      <Plus size={13} /> Add
                    </button>
                  </div>
                </div>
              </SettingSection>
            </>
          )}

          {/* ── Notifications ── */}
          {activeTab === 'notifications' && (
            <>
              <SettingSection icon={<Bell size={18} />} title="In-App Notifications" subtitle="Real-time alerts in the dashboard">
                <NotifRow label="New Order Placed" hint="Alert when any new order comes in"
                  checked={notifs.newOrder} onChange={v => setNotifs({ ...notifs, newOrder: v })} />
                <div className="divider" />
                <NotifRow label="Order Status Changes" hint="When delivery or payment status updates"
                  checked={notifs.orderStatus} onChange={v => setNotifs({ ...notifs, orderStatus: v })} />
                <div className="divider" />
                <NotifRow label="Low Stock Alert" hint="When product stock falls below threshold"
                  checked={notifs.lowStock} onChange={v => setNotifs({ ...notifs, lowStock: v })} />
                <div className="divider" />
                <NotifRow label="New Retailer Registration" hint="When a retailer creates an account"
                  checked={notifs.newRetailer} onChange={v => setNotifs({ ...notifs, newRetailer: v })} />
                <div className="divider" />
                <NotifRow label="Credit Increase Request" hint="When a retailer requests more credit"
                  checked={notifs.creditRequest} onChange={v => setNotifs({ ...notifs, creditRequest: v })} />
              </SettingSection>

              <SettingSection icon={<Mail size={18} />} title="Email Notifications" subtitle="Automated emails via SMTP">
                <FieldRow label="SMTP Host">
                  <input className="input" placeholder="smtp.gmail.com" />
                </FieldRow>
                <FieldRow label="SMTP Port">
                  <input className="input w-24 font-mono" placeholder="587" />
                </FieldRow>
                <FieldRow label="SMTP Username">
                  <input className="input" placeholder="noreply@ksn.com" />
                </FieldRow>
                <FieldRow label="SMTP Password">
                  <input className="input" type="password" placeholder="••••••••••••" />
                </FieldRow>
                <div className="divider" />
                <NotifRow label="Email on New Orders" checked={notifs.emailOrders}
                  onChange={v => setNotifs({ ...notifs, emailOrders: v })} />
                <div className="divider" />
                <NotifRow label="Email Retailer Approvals" checked={notifs.emailRetailers}
                  onChange={v => setNotifs({ ...notifs, emailRetailers: v })} />
              </SettingSection>
            </>
          )}

          {/* ── Integrations ── */}
          {activeTab === 'integrations' && (
            <>
              <SettingSection icon={<Globe size={18} />} title="Cloudinary — Image Storage" subtitle="Cloud image upload and CDN">
                <ApiKeyField label="Cloud Name" value="your_cloud_name_here" />
                <ApiKeyField label="API Key" value="1234567890123456789" />
                <ApiKeyField label="API Secret" value="abcdefghijklmnopqrstuvwxyz012345" />
                <FieldRow label="Upload Preset">
                  <input className="input" placeholder="ksn_products" />
                </FieldRow>
                <div className="flex justify-between items-center bg-white/[0.03] rounded-xl px-4 py-3">
                  <span className="text-sm text-white/50">Connection Status</span>
                  <span className="tag tag-pending text-[10px]">Not Configured</span>
                </div>
              </SettingSection>

              <SettingSection icon={<Globe size={18} />} title="MongoDB Atlas" subtitle="Database connection">
                <FieldRow label="Connection URI" hint="Do not expose publicly">
                  <ApiKeyField label="" value="mongodb+srv://user:pass@cluster.mongodb.net/ksn" />
                </FieldRow>
                <div className="flex justify-between items-center bg-white/[0.03] rounded-xl px-4 py-3">
                  <span className="text-sm text-white/50">Database Status</span>
                  <span className="tag tag-active text-[10px]">Connected</span>
                </div>
              </SettingSection>

              <SettingSection icon={<Globe size={18} />} title="WhatsApp / SMS (Optional)" subtitle="Order notifications via WhatsApp Business API">
                <FieldRow label="Twilio Account SID">
                  <input className="input font-mono text-xs" placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx" />
                </FieldRow>
                <FieldRow label="Twilio Auth Token">
                  <input className="input" type="password" placeholder="••••••••••••" />
                </FieldRow>
                <FieldRow label="WhatsApp From Number">
                  <input className="input" placeholder="+14155238886" />
                </FieldRow>
              </SettingSection>
            </>
          )}

          {/* ── Security ── */}
          {activeTab === 'security' && (
            <>
              <SettingSection icon={<Shield size={18} />} title="Authentication" subtitle="Login and session security">
                <FieldRow label="Two-Factor Auth" hint="Require OTP for admin logins">
                  <Toggle checked={security.twoFactor}
                    onChange={v => setSecurityState({ ...security, twoFactor: v })} />
                </FieldRow>
                <div className="divider" />
                <FieldRow label="Session Timeout (min)" hint="Auto-logout after inactivity">
                  <input className="input w-24 font-mono" type="number" value={security.sessionTimeout}
                    onChange={e => setSecurityState({ ...security, sessionTimeout: e.target.value })} />
                </FieldRow>
                <FieldRow label="Max Login Attempts" hint="Account locks after this many failures">
                  <input className="input w-24 font-mono" type="number" value={security.maxLoginAttempts}
                    onChange={e => setSecurityState({ ...security, maxLoginAttempts: e.target.value })} />
                </FieldRow>
                <FieldRow label="JWT Expiry (days)">
                  <input className="input w-24 font-mono" type="number" value={security.jwtExpiry}
                    onChange={e => setSecurityState({ ...security, jwtExpiry: e.target.value })} />
                </FieldRow>
              </SettingSection>

              <SettingSection icon={<Shield size={18} />} title="Access Control" subtitle="IP restrictions and audit logs">
                <FieldRow label="IP Whitelist" hint="Comma-separated IPs allowed for admin. Leave blank to allow all.">
                  <textarea className="input resize-none font-mono text-xs" rows={3}
                    placeholder="e.g. 192.168.1.1, 10.0.0.2"
                    value={security.ipWhitelist}
                    onChange={e => setSecurityState({ ...security, ipWhitelist: e.target.value })} />
                </FieldRow>
                <div className="divider" />
                <FieldRow label="Audit Logging" hint="Record all admin actions to a log">
                  <Toggle checked={security.auditLog}
                    onChange={v => setSecurityState({ ...security, auditLog: v })} />
                </FieldRow>
              </SettingSection>

              <SettingSection icon={<RefreshCw size={18} />} title="Danger Zone" subtitle="Irreversible actions — proceed with caution">
                <div className="flex flex-col gap-3">
                  {[
                    { label: 'Clear All Sessions', hint: 'Force-logout all users', btn: 'Clear Sessions', color: 'text-gold border-gold/20 bg-gold/10 hover:bg-gold/20' },
                    { label: 'Reset Order Counter', hint: 'Next order will be #KSN-00001', btn: 'Reset Counter', color: 'text-coral border-coral/20 bg-coral/10 hover:bg-coral/20' },
                    { label: 'Purge Cache', hint: 'Clear Redis / in-memory cache', btn: 'Purge Cache', color: 'text-purple border-purple/20 bg-purple/10 hover:bg-purple/20' },
                  ].map(a => (
                    <div key={a.label} className="flex items-center justify-between gap-4 bg-white/[0.02] rounded-xl px-4 py-3">
                      <div>
                        <div className="text-sm font-medium text-white/70">{a.label}</div>
                        <div className="text-xs text-white/30">{a.hint}</div>
                      </div>
                      <button className={`text-xs font-semibold px-4 py-2 rounded-lg border transition-all ${a.color}`}>
                        {a.btn}
                      </button>
                    </div>
                  ))}
                </div>
              </SettingSection>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
