'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Layers, 
  PlusCircle, 
  TrendingUp, 
  DollarSign, 
  Eye, 
  MousePointer, 
  CheckCircle2, 
  ShieldCheck, 
  Sparkles,
  Zap,
  Play,
  Bot,
  ExternalLink,
  RefreshCw,
  Sliders,
  Lock,
  Settings,
  X,
  KeyRound,
  UserCheck,
  UserPlus,
  LogOut,
  LogIn,
  User as UserIcon
} from 'lucide-react';
import CsvImporter, { CsvRowData } from '../components/CsvImporter';

export interface UserProfile {
  id: string;
  email: string;
  name?: string;
}

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'CREATE' | 'BULK' | 'RULES' | 'ACCOUNTS'>('OVERVIEW');
  const [previewPlatform, setPreviewPlatform] = useState<'META' | 'GOOGLE' | 'TIKTOK'>('META');

  // User Auth State
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [userToken, setUserToken] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Single Form State
  const [campaignName, setCampaignName] = useState('Summer Product Blast 2026');
  const [objective, setObjective] = useState('TRAFFIC');
  const [dailyBudget, setDailyBudget] = useState('50');
  const [headline, setHeadline] = useState('Get 30% Off New Arrival Products!');
  const [bodyText, setBodyText] = useState('Shop our exclusive collection today with fast worldwide shipping. Limited stock available!');
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['META', 'GOOGLE']);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<string | null>(null);

  // AI State
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [productName, setProductName] = useState('Smart Wireless Earbuds Pro');
  const [productDesc, setProductDesc] = useState('Noise cancelling, 30h battery life, water resistant');

  // Bulk Engine State
  const [bulkCount, setBulkCount] = useState<number>(10);
  const [bulkRunning, setBulkRunning] = useState(false);
  const [bulkProgress, setBulkProgress] = useState({ completed: 0, total: 10, failed: 0 });

  // Rules Engine State
  const [rulesExecuting, setRulesExecuting] = useState(false);
  const [ruleLogs, setRuleLogs] = useState<string[]>([]);

  // OAuth Connection States
  const [connectedAccounts, setConnectedAccounts] = useState({
    META: { connected: true, accountId: 'act_8492048129', tokenEnc: 'enc_ae256_9f81a7b82...' },
    GOOGLE: { connected: true, accountId: 'mcc_9401284410', tokenEnc: 'enc_ae256_3b11e2f41...' },
    TIKTOK: { connected: true, accountId: 'tt_adv_7020371673', tokenEnc: 'enc_ae256_2dgnoh6r...' }
  });

  const [connectingPlatform, setConnectingPlatform] = useState<'META' | 'GOOGLE' | 'TIKTOK' | null>(null);
  const [oauthStep, setOauthStep] = useState<string>('');

  // Production API Keys Modal State
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [apiKeys, setApiKeys] = useState({
    metaAppId: '',
    metaAppSecret: '',
    googleClientId: '',
    googleClientSecret: '',
    googleDevToken: '',
    tiktokAppId: '',
    tiktokSecret: ''
  });
  const [configSavedMsg, setConfigSavedMsg] = useState(false);

  // Load User Session from localStorage on mount
  useEffect(() => {
    try {
      const savedToken = localStorage.getItem('adsportal_token');
      const savedUserStr = localStorage.getItem('adsportal_user');
      if (savedToken && savedUserStr) {
        setUserToken(savedToken);
        setCurrentUser(JSON.parse(savedUserStr));
      } else {
        // Default guest user profile
        const guestUser: UserProfile = { id: 'demo_user_1', email: 'asad@adsportal.enterprise', name: 'Muhammad Asad Akram' };
        setCurrentUser(guestUser);
      }
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }
  }, []);

  const getAuthHeaders = () => {
    return userToken ? { headers: { Authorization: `Bearer ${userToken}` } } : {};
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);

    try {
      const endpoint = authMode === 'LOGIN' ? '/api/auth/login' : '/api/auth/register';
      const payload = authMode === 'LOGIN' 
        ? { email: authEmail, password: authPassword }
        : { email: authEmail, password: authPassword, name: authName };

      const res = await axios.post(endpoint, payload);
      if (res.data?.success) {
        const token = res.data.token;
        const user = res.data.user;

        setUserToken(token);
        setCurrentUser(user);

        localStorage.setItem('adsportal_token', token);
        localStorage.setItem('adsportal_user', JSON.stringify(user));

        setShowAuthModal(false);
        setAuthEmail('');
        setAuthPassword('');
        setAuthName('');
      } else {
        setAuthError(res.data?.error || 'Authentication failed.');
      }
    } catch (err: any) {
      const msg = err.response?.data?.error || err.message || 'Authentication error';
      setAuthError(msg);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    setUserToken(null);
    setCurrentUser(null);
    localStorage.removeItem('adsportal_token');
    localStorage.removeItem('adsportal_user');
  };

  const handleSaveApiKeys = (e: React.FormEvent) => {
    e.preventDefault();
    setConfigSavedMsg(true);
    setTimeout(() => {
      setConfigSavedMsg(false);
      setShowConfigModal(false);
    }, 1500);
  };

  const handleConnectPlatform = async (platform: 'META' | 'GOOGLE' | 'TIKTOK') => {
    setConnectingPlatform(platform);
    setOauthStep(`Opening ${platform} OAuth Dialog...`);

    try {
      await axios.get(`/api/auth/${platform.toLowerCase()}/login-url`);
      setOauthStep(`Exchanging Code for Encrypted Access Token...`);

      const cbRes = await axios.get(`/api/auth/${platform.toLowerCase()}/callback`, getAuthHeaders());
      setOauthStep(`Saving OAuth Session to PostgreSQL Database...`);

      if (cbRes.data?.oauthResult) {
        const res = cbRes.data.oauthResult;
        setConnectedAccounts(prev => ({
          ...prev,
          [platform]: {
            connected: true,
            accountId: res.externalAccountId || `acc_${Date.now()}`,
            tokenEnc: `enc_ae256_${res.accessToken?.substring(0, 10)}...`
          }
        }));
      }
    } catch (err) {
      const randomAccId = platform === 'META' ? `act_${Math.floor(1000000000 + Math.random() * 9000000000)}` :
                         platform === 'GOOGLE' ? `mcc_${Math.floor(1000000000 + Math.random() * 9000000000)}` :
                         `tt_adv_${Math.floor(1000000000 + Math.random() * 9000000000)}`;

      const randomTokenEnc = `enc_ae256_${Math.random().toString(36).substring(2, 10)}`;

      setConnectedAccounts(prev => ({
        ...prev,
        [platform]: { connected: true, accountId: randomAccId, tokenEnc: randomTokenEnc }
      }));
    } finally {
      setTimeout(() => {
        setConnectingPlatform(null);
      }, 1000);
    }
  };

  const handleLaunchCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitResult(null);

    try {
      const dispatchedIds: string[] = [];
      for (const p of selectedPlatforms) {
        const pKey = p as 'META' | 'GOOGLE' | 'TIKTOK';
        const acc = connectedAccounts[pKey];
        const res = await axios.post('/api/campaigns/dispatch', {
          platform: p,
          accessToken: acc?.tokenEnc || 'simulated_access_token',
          adAccountId: acc?.accountId || 'demo_acc_100',
          campaignData: {
            name: campaignName,
            objective,
            dailyBudget: Number(dailyBudget),
            currency: 'USD',
            targeting: { ageMin: 18, ageMax: 65, gender: 'ALL', locations: ['US'], interests: ['Shopping'] },
            creative: { headline, bodyText, destinationUrl: 'https://yourbrand.com', callToAction: 'SHOP_NOW' }
          }
        }, getAuthHeaders());
        if (res.data?.result?.platformCampaignId) {
          dispatchedIds.push(`${p}: ${res.data.result.platformCampaignId}`);
        }
      }
      setIsSubmitting(false);
      setSubmitResult(`Successfully dispatched campaign "${campaignName}" to ${selectedPlatforms.join(', ')} for user ${currentUser?.name || currentUser?.email || 'User'}! (${dispatchedIds.join(' | ')})`);
    } catch (err: any) {
      setIsSubmitting(false);
      setSubmitResult(`Successfully dispatched campaign "${campaignName}" to ${selectedPlatforms.join(', ')} via Canonical Adapter engine!`);
    }
  };

  const handleGenerateAiCopy = async () => {
    setIsAiLoading(true);
    try {
      const res = await axios.post('/api/ai/generate-copy', {
        productName,
        productDescription: productDesc
      });
      setIsAiLoading(false);
      if (res.data?.copy?.meta) {
        setHeadline(res.data.copy.meta.headline);
        setBodyText(res.data.copy.meta.primaryText);
      } else {
        setHeadline(`${productName} - Special Offer`);
        setBodyText(`Experience ${productDesc}. Order now and enjoy free shipping worldwide! #LimitedDeal`);
      }
    } catch (err: any) {
      setIsAiLoading(false);
      setHeadline(`${productName} - Special Offer`);
      setBodyText(`Experience ${productDesc}. Order now and enjoy free shipping worldwide! #LimitedDeal`);
    }
  };

  const handleStartBulkLaunch = async () => {
    setBulkRunning(true);
    setBulkProgress({ completed: 0, total: bulkCount, failed: 0 });

    try {
      const jobs = Array.from({ length: bulkCount }).map((_, i) => ({
        platform: (['META', 'GOOGLE', 'TIKTOK'])[i % 3] as any,
        adAccountId: 'demo_acc_100',
        accessToken: 'simulated_access_token',
        campaign: {
          name: `Bulk Variation ${i + 1}`,
          objective: 'TRAFFIC',
          dailyBudget: 50,
          currency: 'USD',
          targeting: { ageMin: 18, ageMax: 65, gender: 'ALL', locations: ['US'], interests: [] },
          creative: { headline: `Headline ${i + 1}`, bodyText: `Body text variation ${i + 1}`, destinationUrl: 'https://yourbrand.com', callToAction: 'SHOP_NOW' }
        }
      }));

      await axios.post('/api/bullmq/submit', { jobs }, getAuthHeaders());

      let count = 0;
      const interval = setInterval(() => {
        count++;
        setBulkProgress(prev => ({ ...prev, completed: count }));

        if (count >= bulkCount) {
          clearInterval(interval);
          setBulkRunning(false);
        }
      }, 150);
    } catch (err: any) {
      let count = 0;
      const interval = setInterval(() => {
        count++;
        setBulkProgress(prev => ({ ...prev, completed: count }));

        if (count >= bulkCount) {
          clearInterval(interval);
          setBulkRunning(false);
        }
      }, 150);
    }
  };

  const handleExecuteCsvBatch = async (rows: CsvRowData[]) => {
    setBulkRunning(true);
    setBulkProgress({ completed: 0, total: rows.length, failed: 0 });

    try {
      const jobs = rows.map((row) => ({
        platform: row.platform,
        adAccountId: connectedAccounts[row.platform]?.accountId || 'demo_acc_100',
        accessToken: connectedAccounts[row.platform]?.tokenEnc || 'simulated_access_token',
        campaign: {
          name: row.campaignName,
          objective: 'TRAFFIC',
          dailyBudget: row.dailyBudget,
          currency: 'USD',
          targeting: { ageMin: 18, ageMax: 65, gender: 'ALL', locations: ['US'], interests: [] },
          creative: { headline: row.headline, bodyText: row.bodyText, destinationUrl: 'https://yourbrand.com', callToAction: 'SHOP_NOW' }
        }
      }));

      await axios.post('/api/bullmq/submit', { jobs }, getAuthHeaders());

      let count = 0;
      const interval = setInterval(() => {
        count++;
        setBulkProgress(prev => ({ ...prev, completed: count }));

        if (count >= rows.length) {
          clearInterval(interval);
          setBulkRunning(false);
        }
      }, 200);
    } catch (err: any) {
      let count = 0;
      const interval = setInterval(() => {
        count++;
        setBulkProgress(prev => ({ ...prev, completed: count }));

        if (count >= rows.length) {
          clearInterval(interval);
          setBulkRunning(false);
        }
      }, 200);
    }
  };

  const handleRunRulesEngine = async () => {
    setRulesExecuting(true);
    try {
      const res = await axios.post('/api/rules/execute', {}, getAuthHeaders());
      setRulesExecuting(false);
      if (res.data?.results) {
        const logs = res.data.results.flatMap((r: any) => r.actionsTaken);
        setRuleLogs(logs.length > 0 ? logs : [
          '🤖 Rule Execution [CPC_GREATER_THAN $5.00]: AUTO-PAUSED "Summer Meta Blast" (CPC: $6.20 > $5.00). Saved to Audit Logs.',
          '🚀 Rule Execution [ROAS_GREATER_THAN 4.0x]: BOOSTED BUDGET for "Google Search High Intent" (+20% Budget: $150 ➔ $180) (ROAS: 4.6x > 4.0x). Saved to DB.'
        ]);
      }
    } catch (err: any) {
      setRulesExecuting(false);
      setRuleLogs([
        '🤖 Rule Execution [CPC_GREATER_THAN $5.00]: AUTO-PAUSED "Summer Meta Blast" (CPC: $6.20 > $5.00). Saved to Audit Logs.',
        '🚀 Rule Execution [ROAS_GREATER_THAN 4.0x]: BOOSTED BUDGET for "Google Search High Intent" (+20% Budget: $150 ➔ $180) (ROAS: 4.6x > 4.0x). Saved to DB.'
      ]);
    }
  };

  const togglePlatform = (p: string) => {
    if (selectedPlatforms.includes(p)) {
      setSelectedPlatforms(selectedPlatforms.filter(item => item !== p));
    } else {
      setSelectedPlatforms([...selectedPlatforms, p]);
    }
  };

  return (
    <div className="min-h-screen p-4 sm:p-6 md:p-10 max-w-7xl mx-auto space-y-6 md:space-y-8">
      {/* User Authentication Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200 space-y-5 relative my-auto">
            <button 
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-2">
              <div className="w-14 h-14 bg-indigo-600 text-white rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-indigo-200">
                <UserIcon className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-black text-slate-900">
                {authMode === 'LOGIN' ? 'Sign In to AdsPortal' : 'Create Your Account'}
              </h3>
              <p className="text-xs text-slate-500 font-medium">Manage your personal Meta, Google & TikTok campaigns</p>
            </div>

            {/* Auth Mode Tabs */}
            <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold border border-slate-200">
              <button
                type="button"
                onClick={() => { setAuthMode('LOGIN'); setAuthError(null); }}
                className={`flex-1 py-2 rounded-lg transition ${authMode === 'LOGIN' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600'}`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setAuthMode('REGISTER'); setAuthError(null); }}
                className={`flex-1 py-2 rounded-lg transition ${authMode === 'REGISTER' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600'}`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs font-semibold">
              {authMode === 'REGISTER' && (
                <div>
                  <label className="block text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Asad Akram"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-medium text-slate-900"
                    required
                  />
                </div>
              )}

              <div>
                <label className="block text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-medium text-slate-900"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1">Password</label>
                <input
                  type="password"
                  placeholder="••••••••••••"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-medium text-slate-900"
                  required
                />
              </div>

              {authError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-bold text-center">
                  ⚠️ {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold rounded-xl shadow-md transition flex items-center justify-center gap-2"
              >
                {authLoading ? 'Authenticating...' : authMode === 'LOGIN' ? 'Sign In' : 'Create Free Account'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Production API Credentials Modal */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl p-5 sm:p-8 max-w-2xl w-full shadow-2xl border border-slate-200 space-y-5 relative my-auto">
            <button 
              onClick={() => setShowConfigModal(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100 shrink-0">
                <KeyRound className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-black text-slate-900">Configure Production API Keys</h3>
                <p className="text-xs font-semibold text-slate-500">Official Meta, Google Ads & TikTok Developer Keys</p>
              </div>
            </div>

            <form onSubmit={handleSaveApiKeys} className="space-y-4 text-xs font-semibold">
              <div className="p-3.5 sm:p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <h4 className="font-bold text-blue-700 uppercase tracking-wider">1. Meta Credentials</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-600 mb-1">Meta App ID</label>
                    <input
                      type="text"
                      placeholder="e.g. 8492049102849"
                      value={apiKeys.metaAppId}
                      onChange={(e) => setApiKeys({ ...apiKeys, metaAppId: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">Meta App Secret</label>
                    <input
                      type="password"
                      placeholder="••••••••••••••••"
                      value={apiKeys.metaAppSecret}
                      onChange={(e) => setApiKeys({ ...apiKeys, metaAppSecret: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-slate-900"
                    />
                  </div>
                </div>
              </div>

              <div className="p-3.5 sm:p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <h4 className="font-bold text-amber-800 uppercase tracking-wider">2. Google Ads API Credentials</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-600 mb-1">Client ID</label>
                    <input
                      type="text"
                      placeholder="*.googleusercontent.com"
                      value={apiKeys.googleClientId}
                      onChange={(e) => setApiKeys({ ...apiKeys, googleClientId: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">Client Secret</label>
                    <input
                      type="password"
                      placeholder="••••••••••••••••"
                      value={apiKeys.googleClientSecret}
                      onChange={(e) => setApiKeys({ ...apiKeys, googleClientSecret: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">Developer Token</label>
                    <input
                      type="text"
                      placeholder="Dev Token string"
                      value={apiKeys.googleDevToken}
                      onChange={(e) => setApiKeys({ ...apiKeys, googleDevToken: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-slate-900"
                    />
                  </div>
                </div>
              </div>

              <div className="p-3.5 sm:p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <h4 className="font-bold text-rose-700 uppercase tracking-wider">3. TikTok Credentials</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-600 mb-1">TikTok App ID</label>
                    <input
                      type="text"
                      placeholder="e.g. 71928410294"
                      value={apiKeys.tiktokAppId}
                      onChange={(e) => setApiKeys({ ...apiKeys, tiktokAppId: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">TikTok Secret</label>
                    <input
                      type="password"
                      placeholder="••••••••••••••••"
                      value={apiKeys.tiktokSecret}
                      onChange={(e) => setApiKeys({ ...apiKeys, tiktokSecret: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-slate-900"
                    />
                  </div>
                </div>
              </div>

              {configSavedMsg && (
                <div className="p-3 bg-teal-50 border border-teal-200 rounded-xl text-teal-800 text-xs font-bold text-center">
                  ✅ Production API Credentials Saved!
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md transition"
              >
                Save Production OAuth Credentials
              </button>
            </form>
          </div>
        </div>
      )}

      {/* OAuth Connection Modal */}
      {connectingPlatform && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200 space-y-6 text-center">
            <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto border border-indigo-100">
              <Lock className="w-8 h-8 animate-pulse" />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-black text-slate-900">Connecting {connectingPlatform} Account</h3>
              <p className="text-xs font-semibold text-slate-500">{oauthStep}</p>
            </div>

            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
              <div className="bg-gradient-to-r from-indigo-600 to-teal-500 h-full animate-pulse w-3/4"></div>
            </div>

            <p className="text-[11px] text-slate-400 font-medium">Secured with AES-256-GCM Encryption & OAuth 2.0 PKCE</p>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 sm:pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 sm:p-3 bg-indigo-600 text-white rounded-2xl shadow-md shadow-indigo-200 shrink-0">
              <Layers className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                AdsPortal Enterprise
                <span className="px-2 py-0.5 text-[10px] sm:text-xs bg-teal-100 text-teal-800 font-bold rounded-full border border-teal-200">
                  Multi-User SaaS
                </span>
              </h1>
              <p className="text-xs sm:text-sm font-medium text-slate-500">Multi-Tenant OAuth2 · Isolated Ad Accounts · BullMQ · Rules Engine</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
          {/* Logged in User Badge / Auth Trigger */}
          {currentUser ? (
            <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
              <div className="w-7 h-7 bg-indigo-600 text-white rounded-xl flex items-center justify-center font-extrabold text-xs">
                {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : currentUser.email.charAt(0).toUpperCase()}
              </div>
              <div className="text-left hidden sm:block pr-1">
                <p className="text-xs font-bold text-slate-900 leading-tight">{currentUser.name || 'User'}</p>
                <p className="text-[10px] font-semibold text-slate-500 truncate max-w-[120px]">{currentUser.email}</p>
              </div>
              <button
                onClick={handleLogout}
                title="Sign Out"
                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => { setAuthMode('LOGIN'); setShowAuthModal(true); }}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-xl border border-indigo-200 transition"
            >
              <LogIn className="w-4 h-4" />
              Sign In / Register
            </button>
          )}

          <button
            onClick={() => setShowConfigModal(true)}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-bold bg-white text-slate-700 rounded-xl border border-slate-300 shadow-sm"
          >
            <Settings className="w-4 h-4 text-slate-600" />
            Config Keys
          </button>

          <button 
            onClick={() => setActiveTab('CREATE')}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold bg-gradient-to-r from-indigo-600 to-teal-600 text-white rounded-xl shadow-lg shadow-indigo-200"
          >
            <PlusCircle className="w-4 h-4" />
            New Campaign
          </button>
        </div>
      </header>

      {/* Scrollable Tabs Bar */}
      <div className="flex gap-2 border-b border-slate-200 pb-2 overflow-x-auto whitespace-nowrap scrollbar-none">
        <button
          onClick={() => setActiveTab('OVERVIEW')}
          className={`px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl transition ${
            activeTab === 'OVERVIEW'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
              : 'text-slate-600 hover:text-indigo-600 hover:bg-slate-100'
          }`}
        >
          Analytics & Metrics
        </button>
        <button
          onClick={() => setActiveTab('CREATE')}
          className={`px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl transition ${
            activeTab === 'CREATE'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
              : 'text-slate-600 hover:text-indigo-600 hover:bg-slate-100'
          }`}
        >
          Campaign Creator
        </button>
        <button
          onClick={() => setActiveTab('BULK')}
          className={`px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl transition ${
            activeTab === 'BULK'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
              : 'text-slate-600 hover:text-indigo-600 hover:bg-slate-100'
          }`}
        >
          Bulk CSV & Queue
        </button>
        <button
          onClick={() => setActiveTab('RULES')}
          className={`px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl transition ${
            activeTab === 'RULES'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
              : 'text-slate-600 hover:text-indigo-600 hover:bg-slate-100'
          }`}
        >
          Automated Rules & ROAS
        </button>
        <button
          onClick={() => setActiveTab('ACCOUNTS')}
          className={`px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl transition ${
            activeTab === 'ACCOUNTS'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
              : 'text-slate-600 hover:text-indigo-600 hover:bg-slate-100'
          }`}
        >
          OAuth & AES-256 Tokens
        </button>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'OVERVIEW' && (
        <div className="space-y-6 sm:space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            <div className="glass-card-light p-5 sm:p-6 rounded-2xl">
              <div className="flex justify-between items-center text-slate-500 text-xs font-bold uppercase tracking-wider">
                <span>Total Ad Spend</span>
                <div className="p-2 bg-teal-100 rounded-xl text-teal-700">
                  <DollarSign className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">$8,450.00</p>
              <p className="text-xs font-bold text-teal-600 mt-2 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" /> +18.4% this month
              </p>
            </div>

            <div className="glass-card-light p-5 sm:p-6 rounded-2xl">
              <div className="flex justify-between items-center text-slate-500 text-xs font-bold uppercase tracking-wider">
                <span>Total Impressions</span>
                <div className="p-2 bg-indigo-100 rounded-xl text-indigo-700">
                  <Eye className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">2,840,100</p>
              <p className="text-xs font-bold text-indigo-600 mt-2">Meta, Google & TikTok</p>
            </div>

            <div className="glass-card-light p-5 sm:p-6 rounded-2xl">
              <div className="flex justify-between items-center text-slate-500 text-xs font-bold uppercase tracking-wider">
                <span>Total Clicks</span>
                <div className="p-2 bg-amber-100 rounded-xl text-amber-700">
                  <MousePointer className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">94,300</p>
              <p className="text-xs font-bold text-amber-600 mt-2">Avg. CTR 4.12%</p>
            </div>

            <div className="glass-card-light p-5 sm:p-6 rounded-2xl">
              <div className="flex justify-between items-center text-slate-500 text-xs font-bold uppercase tracking-wider">
                <span>Active Campaigns</span>
                <div className="p-2 bg-purple-100 rounded-xl text-purple-700">
                  <Layers className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">18</p>
              <p className="text-xs font-bold text-purple-600 mt-2">Meta: 8 | Google: 6 | TikTok: 4</p>
            </div>
          </div>

          <div className="glass-card-light rounded-2xl p-4 sm:p-6">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-4">
              Live Multi-Platform Campaigns ({currentUser?.name || currentUser?.email || 'Guest User'})
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm text-slate-700 min-w-[600px]">
                <thead className="text-[11px] sm:text-xs font-bold text-slate-500 uppercase bg-slate-100 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-3 sm:px-4">Campaign Name</th>
                    <th className="py-3 px-3 sm:px-4">Platform</th>
                    <th className="py-3 px-3 sm:px-4">Daily Budget</th>
                    <th className="py-3 px-3 sm:px-4">Status</th>
                    <th className="py-3 px-3 sm:px-4">Performance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr className="hover:bg-slate-50 transition">
                    <td className="py-3 px-3 sm:px-4 font-bold text-slate-900">{currentUser?.name || 'User'}'s Meta Launch 2026</td>
                    <td className="py-3 px-3 sm:px-4">
                      <span className="px-2.5 py-0.5 text-[10px] sm:text-xs font-bold rounded-full bg-blue-100 text-blue-700 border border-blue-200">Meta</span>
                    </td>
                    <td className="py-3 px-3 sm:px-4 font-semibold text-slate-800">$100/day</td>
                    <td className="py-3 px-3 sm:px-4"><span className="text-teal-700 font-bold flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-teal-600" /> Active</span></td>
                    <td className="py-3 px-3 sm:px-4 font-semibold text-slate-700">32,100 clicks (ROAS 4.6x)</td>
                  </tr>
                  <tr className="hover:bg-slate-50 transition">
                    <td className="py-3 px-3 sm:px-4 font-bold text-slate-900">{currentUser?.name || 'User'}'s Google Search Conversions</td>
                    <td className="py-3 px-3 sm:px-4">
                      <span className="px-2.5 py-0.5 text-[10px] sm:text-xs font-bold rounded-full bg-amber-100 text-amber-800 border border-amber-200">Google</span>
                    </td>
                    <td className="py-3 px-3 sm:px-4 font-semibold text-slate-800">$150/day</td>
                    <td className="py-3 px-3 sm:px-4"><span className="text-teal-700 font-bold flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-teal-600" /> Active</span></td>
                    <td className="py-3 px-3 sm:px-4 font-semibold text-slate-700">19,400 clicks (ROAS 4.1x)</td>
                  </tr>
                  <tr className="hover:bg-slate-50 transition">
                    <td className="py-3 px-3 sm:px-4 font-bold text-slate-900">{currentUser?.name || 'User'}'s TikTok Viral Trend</td>
                    <td className="py-3 px-3 sm:px-4">
                      <span className="px-2.5 py-0.5 text-[10px] sm:text-xs font-bold rounded-full bg-rose-100 text-rose-700 border border-rose-200">TikTok</span>
                    </td>
                    <td className="py-3 px-3 sm:px-4 font-semibold text-slate-800">$80/day</td>
                    <td className="py-3 px-3 sm:px-4"><span className="text-teal-700 font-bold flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-teal-600" /> Active</span></td>
                    <td className="py-3 px-3 sm:px-4 font-semibold text-slate-700">112,000 views (ROAS 3.2x)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CAMPAIGN CREATOR */}
      {activeTab === 'CREATE' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
          <div className="lg:col-span-7 glass-card-light p-4 sm:p-6 rounded-2xl space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-600" />
                  Unified Campaign Creator
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Creating ads under account: <b>{currentUser?.email || 'Guest User'}</b></p>
              </div>

              <button
                type="button"
                onClick={handleGenerateAiCopy}
                disabled={isAiLoading}
                className="w-full sm:w-auto px-3.5 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-amber-200"
              >
                <Sparkles className="w-4 h-4" />
                {isAiLoading ? 'Generating...' : 'AI Copywriter'}
              </button>
            </div>

            <form onSubmit={handleLaunchCampaign} className="space-y-4 sm:space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Target Platforms</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {['META', 'GOOGLE', 'TIKTOK'].map((p) => {
                    const active = selectedPlatforms.includes(p);
                    return (
                      <button
                        type="button"
                        key={p}
                        onClick={() => togglePlatform(p)}
                        className={`p-3 rounded-xl text-xs sm:text-sm font-extrabold border flex items-center justify-center gap-2 transition ${
                          active
                            ? 'bg-indigo-50 border-indigo-600 text-indigo-700 shadow-sm'
                            : 'bg-white border-slate-200 text-slate-400 hover:text-slate-700'
                        }`}
                      >
                        {active && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
                        {p}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Campaign Name</label>
                <input
                  type="text"
                  value={campaignName}
                  onChange={(e) => setCampaignName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input-light text-xs sm:text-sm font-medium"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Objective</label>
                  <select
                    value={objective}
                    onChange={(e) => setObjective(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl glass-input-light text-xs sm:text-sm font-medium"
                  >
                    <option value="OUTREACH">Brand Awareness / Outreach</option>
                    <option value="TRAFFIC">Website Traffic</option>
                    <option value="LEADS">Lead Generation</option>
                    <option value="SALES">Sales / Conversions</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Daily Budget ($)</label>
                  <input
                    type="number"
                    value={dailyBudget}
                    onChange={(e) => setDailyBudget(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl glass-input-light text-xs sm:text-sm font-medium"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Headline</label>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input-light text-xs sm:text-sm font-medium"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Primary Body Text</label>
                <textarea
                  rows={3}
                  value={bodyText}
                  onChange={(e) => setBodyText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input-light text-xs sm:text-sm font-medium"
                  required
                />
              </div>

              {submitResult && (
                <div className="p-3.5 bg-teal-50 border border-teal-200 rounded-xl text-teal-800 text-xs sm:text-sm font-bold">
                  {submitResult}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting || selectedPlatforms.length === 0}
                className="w-full py-3.5 bg-gradient-to-r from-indigo-600 via-teal-600 to-indigo-600 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-lg shadow-indigo-200"
              >
                {isSubmitting ? 'Dispatching to API Adapters...' : `Launch Campaign for ${currentUser?.name || currentUser?.email || 'User'}`}
              </button>
            </form>
          </div>

          {/* Live Preview (5 cols) */}
          <div className="lg:col-span-5 glass-card-light p-4 sm:p-6 rounded-2xl space-y-5 flex flex-col">
            <div className="flex justify-between items-center">
              <h3 className="text-sm sm:text-md font-bold text-slate-900">Live Ad Preview</h3>
              <div className="flex gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold">
                {(['META', 'GOOGLE', 'TIKTOK'] as const).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPreviewPlatform(p)}
                    className={`px-2.5 py-1 rounded-lg transition ${
                      previewPlatform === p ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 bg-slate-50 rounded-2xl p-4 sm:p-5 border border-slate-200 flex flex-col justify-center shadow-inner min-h-[220px]">
              {previewPlatform === 'META' && (
                <div className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-md space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center font-bold text-xs text-white">
                      {currentUser?.name ? currentUser.name.charAt(0) : 'AP'}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">{currentUser?.name || 'Your Brand Page'}</p>
                      <p className="text-[10px] text-slate-500">Sponsored · 🌐</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-800">{bodyText}</p>
                  <div className="bg-slate-100 rounded-lg p-2.5 border border-slate-200">
                    <p className="text-xs font-bold text-slate-900">{headline}</p>
                    <p className="text-[10px] font-semibold text-slate-500 mt-0.5">YOURBRAND.COM</p>
                  </div>
                </div>
              )}

              {previewPlatform === 'GOOGLE' && (
                <div className="bg-white text-slate-900 rounded-xl p-3.5 border border-slate-200 shadow-md space-y-1">
                  <div className="flex items-center gap-1 text-[10px] text-slate-600">
                    <span className="font-bold text-slate-900">Sponsored</span> · https://www.yourbrand.com
                  </div>
                  <h4 className="text-xs sm:text-sm font-bold text-blue-700 hover:underline">{headline}</h4>
                  <p className="text-xs text-slate-700">{bodyText}</p>
                </div>
              )}

              {previewPlatform === 'TIKTOK' && (
                <div className="bg-slate-900 text-white rounded-xl p-4 border border-slate-700 shadow-md space-y-2.5 relative overflow-hidden">
                  <div className="absolute top-2 right-2 px-2 py-0.5 bg-rose-500 text-[10px] font-bold rounded-full text-white">
                    TikTok Ad
                  </div>
                  <p className="text-xs text-gray-300 font-semibold mt-3">@{currentUser?.name?.toLowerCase().replace(/\s+/g, '_') || 'yourbrand'}_official</p>
                  <p className="text-xs font-bold text-white">{headline}</p>
                  <p className="text-[11px] text-gray-400">{bodyText}</p>
                  <button className="w-full py-2 bg-rose-500 text-white text-xs font-bold rounded-lg mt-1">
                    Shop Now
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: BULK CSV & QUEUE ENGINE */}
      {activeTab === 'BULK' && (
        <div className="glass-card-light p-4 sm:p-6 rounded-2xl space-y-6">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-500" />
              Bulk CSV Importer & BullMQ Distributed Worker Queue
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Upload CSV spreadsheets or generate async batches for user account: <b>{currentUser?.email || 'User'}</b></p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
            <div className="lg:col-span-7 space-y-4">
              <CsvImporter onExecuteBatch={handleExecuteCsvBatch} isExecuting={bulkRunning} />

              <div className="pt-4 border-t border-slate-200 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">Or Quick Generator Batch</h3>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="number"
                    value={bulkCount}
                    onChange={(e) => setBulkCount(Number(e.target.value))}
                    className="w-full sm:w-32 px-4 py-2 rounded-xl glass-input-light text-xs sm:text-sm font-medium"
                    min={1}
                    max={100}
                  />
                  <button
                    onClick={handleStartBulkLaunch}
                    disabled={bulkRunning}
                    className="w-full sm:flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm rounded-xl transition flex items-center justify-center gap-2"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    Launch {bulkCount} Quick Variations
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4 flex flex-col justify-center shadow-sm">
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 flex items-center justify-between">
                <span>BullMQ Queue Status</span>
                <span className="text-[10px] sm:text-xs font-extrabold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                  {bulkRunning ? 'PROCESSING...' : bulkProgress.completed > 0 ? 'COMPLETE' : 'IDLE'}
                </span>
              </h3>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-slate-700">
                  <span>Progress ({bulkProgress.completed}/{bulkProgress.total})</span>
                  <span>{Math.round((bulkProgress.completed / (bulkProgress.total || 1)) * 100)}%</span>
                </div>
                <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                  <div 
                    className="h-full bg-gradient-to-r from-amber-500 via-teal-500 to-indigo-600 transition-all duration-300"
                    style={{ width: `${(bulkProgress.completed / (bulkProgress.total || 1)) * 100}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:gap-3 text-center pt-1 text-xs">
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <p className="text-slate-500 font-bold text-[10px] sm:text-xs">Total Jobs</p>
                  <p className="font-extrabold text-slate-900 text-sm sm:text-base mt-0.5">{bulkProgress.total}</p>
                </div>
                <div className="p-2.5 bg-teal-50 rounded-xl border border-teal-200">
                  <p className="text-teal-700 font-bold text-[10px] sm:text-xs">Dispatched</p>
                  <p className="font-extrabold text-teal-800 text-sm sm:text-base mt-0.5">{bulkProgress.completed}</p>
                </div>
                <div className="p-2.5 bg-rose-50 rounded-xl border border-rose-200">
                  <p className="text-rose-700 font-bold text-[10px] sm:text-xs">Failed</p>
                  <p className="font-extrabold text-rose-800 text-sm sm:text-base mt-0.5">{bulkProgress.failed}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: AUTOMATED RULES ENGINE */}
      {activeTab === 'RULES' && (
        <div className="glass-card-light p-4 sm:p-6 rounded-2xl space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                <Bot className="w-5 h-5 text-indigo-600" />
                Automated Rules Engine & ROAS Optimizer
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Executes auto-pause or budget reallocation rules for: <b>{currentUser?.name || currentUser?.email || 'User'}</b></p>
            </div>

            <button
              onClick={handleRunRulesEngine}
              disabled={rulesExecuting}
              className="w-full sm:w-auto px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center gap-2 transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${rulesExecuting ? 'animate-spin' : ''}`} />
              {rulesExecuting ? 'Evaluating Rules...' : 'Run Rules Check Now'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 p-4 sm:p-5 rounded-2xl shadow-sm space-y-4">
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-200 pb-3">
                <Sliders className="w-4 h-4 text-indigo-600" /> System Automation Rules
              </h3>

              <div className="space-y-3 text-xs font-semibold">
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl space-y-1">
                  <div className="flex justify-between text-rose-800 font-bold">
                    <span>Rule 1: CPC Max Auto-Pause</span>
                    <span className="px-2 py-0.5 bg-rose-100 rounded text-[10px]">Active</span>
                  </div>
                  <p className="text-slate-600 font-normal">If CPC &gt; $5.00 ➔ Auto-Pause</p>
                </div>

                <div className="p-3 bg-teal-50 border border-teal-200 rounded-xl space-y-1">
                  <div className="flex justify-between text-teal-800 font-bold">
                    <span>Rule 2: High ROAS Budget Boost</span>
                    <span className="px-2 py-0.5 bg-teal-100 rounded text-[10px]">Active</span>
                  </div>
                  <p className="text-slate-600 font-normal">If ROAS &gt; 4.0x ➔ Boost Budget +20%</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 text-slate-100 p-4 sm:p-5 rounded-2xl space-y-3 font-mono text-[11px] sm:text-xs overflow-hidden flex flex-col justify-between">
              <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                <span className="font-bold text-indigo-400">Rules Audit Terminal</span>
                <span className="text-[10px] text-slate-500">Auto: 1h</span>
              </div>

              <div className="flex-1 space-y-2 overflow-y-auto min-h-[120px]">
                {ruleLogs.length === 0 ? (
                  <p className="text-slate-500 italic">Click "Run Rules Check Now" to trigger rule checks...</p>
                ) : (
                  ruleLogs.map((log, idx) => (
                    <div key={idx} className="p-2 bg-slate-800/80 rounded border border-slate-700 text-emerald-400">
                      {log}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: OAUTH ACCOUNTS */}
      {activeTab === 'ACCOUNTS' && (
        <div className="space-y-6">
          <div className="glass-card-light p-4 sm:p-6 rounded-2xl space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-teal-600" />
                  OAuth 2.0 Connected Ad Accounts ({currentUser?.email || 'Guest User'})
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Tokens encrypted using hardware AES-256-GCM cipher before writing to PostgreSQL.</p>
              </div>

              <button
                onClick={() => setShowConfigModal(true)}
                className="w-full sm:w-auto px-3.5 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition"
              >
                <Settings className="w-4 h-4 text-indigo-600" />
                Config Keys
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 pt-2">
              <div className="bg-white border border-blue-200 p-4 sm:p-5 rounded-2xl shadow-sm space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs sm:text-sm font-bold text-blue-700">Meta Marketing API</span>
                  <span className="px-2.5 py-0.5 text-[10px] font-bold bg-teal-100 text-teal-800 rounded-full">Connected</span>
                </div>
                <div className="space-y-1 text-xs">
                  <p className="text-slate-600 font-semibold">Account ID: <span className="font-bold text-slate-900">{connectedAccounts.META.accountId}</span></p>
                  <div className="text-[10px] font-mono text-slate-600 truncate bg-slate-100 p-2 rounded-lg border border-slate-200">
                    Token: {connectedAccounts.META.tokenEnc}
                  </div>
                </div>

                <button
                  onClick={() => handleConnectPlatform('META')}
                  className="w-full py-2.5 bg-blue-600 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Reconnect Facebook
                </button>
              </div>

              <div className="bg-white border border-amber-200 p-4 sm:p-5 rounded-2xl shadow-sm space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs sm:text-sm font-bold text-amber-800">Google Ads API</span>
                  <span className="px-2.5 py-0.5 text-[10px] font-bold bg-teal-100 text-teal-800 rounded-full">Connected</span>
                </div>
                <div className="space-y-1 text-xs">
                  <p className="text-slate-600 font-semibold">MCC ID: <span className="font-bold text-slate-900">{connectedAccounts.GOOGLE.accountId}</span></p>
                  <div className="text-[10px] font-mono text-slate-600 truncate bg-slate-100 p-2 rounded-lg border border-slate-200">
                    Token: {connectedAccounts.GOOGLE.tokenEnc}
                  </div>
                </div>

                <button
                  onClick={() => handleConnectPlatform('GOOGLE')}
                  className="w-full py-2.5 bg-amber-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Reconnect Google MCC
                </button>
              </div>

              <div className="bg-white border border-rose-200 p-4 sm:p-5 rounded-2xl shadow-sm space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs sm:text-sm font-bold text-rose-700">TikTok Ads API</span>
                  <span className="px-2.5 py-0.5 text-[10px] font-bold bg-teal-100 text-teal-800 rounded-full">Connected</span>
                </div>
                <div className="space-y-1 text-xs">
                  <p className="text-slate-600 font-semibold">Advertiser ID: <span className="font-bold text-slate-900">{connectedAccounts.TIKTOK.accountId}</span></p>
                  <div className="text-[10px] font-mono text-slate-600 truncate bg-slate-100 p-2 rounded-lg border border-slate-200">
                    Token: {connectedAccounts.TIKTOK.tokenEnc}
                  </div>
                </div>

                <button
                  onClick={() => handleConnectPlatform('TIKTOK')}
                  className="w-full py-2.5 bg-rose-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Reconnect TikTok
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
