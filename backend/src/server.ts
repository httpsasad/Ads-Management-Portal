import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { encryptToken, decryptToken } from './utils/crypto.js';
import { AdPlatformFactory } from './adapters/factory.js';
import { CanonicalCampaign, PlatformType } from './types/campaign.js';
import { AICopywriterService } from './services/ai.service.js';
import { OAuthAuthService } from './services/auth.service.js';
import { BullMQQueueEngine } from './services/bullmq.service.js';
import { AutomatedRulesEngine } from './services/rules.service.js';
import { DBService } from './services/db.service.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Health Check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    supportedPlatforms: AdPlatformFactory.getSupportedPlatforms(),
    features: ['AES-256 Security', 'OAuth Callbacks', 'BullMQ Queue', 'Automated Rules Engine', 'AI Copywriter'],
    version: '3.0.0'
  });
});

// AES-256 Security Test
app.post('/api/security/test-encryption', (req: Request, res: Response) => {
  const { token } = req.body;
  if (!token) return res.status(400).json({ error: 'token is required' });

  const encrypted = encryptToken(token);
  const decrypted = decryptToken(encrypted);
  res.json({ original: token, encrypted, decrypted, secureMatch: token === decrypted });
});

// Single Campaign Dispatch
app.post('/api/campaigns/dispatch', async (req: Request, res: Response) => {
  try {
    const { platform, accessToken, adAccountId, campaignData } = req.body;
    if (!platform || !accessToken || !adAccountId || !campaignData) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }

    const adapter = AdPlatformFactory.getAdapter(platform as PlatformType);
    const result = await adapter.createCampaign(accessToken, adAccountId, campaignData as CanonicalCampaign);

    if (result.success) {
      await DBService.saveCampaign(adAccountId, campaignData, result.platformCampaignId);
    }

    res.json({ platform, result });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 🔑 2. OAuth Authentication Redirect & Callback Routes
app.get('/api/auth/:platform/login-url', (req: Request, res: Response) => {
  const platform = req.params.platform.toUpperCase() as PlatformType;
  const redirectUri = (req.query.redirect_uri as string) || `http://localhost:5000/api/auth/${platform.toLowerCase()}/callback`;

  const url = OAuthAuthService.getAuthorizationUrl(platform, redirectUri);
  res.json({ platform, authorizationUrl: url });
});

app.get('/api/auth/:platform/callback', async (req: Request, res: Response) => {
  const platform = req.params.platform.toUpperCase() as PlatformType;
  const code = (req.query.code as string) || 'demo_code_123';
  const redirectUri = `http://localhost:5000/api/auth/${platform.toLowerCase()}/callback`;

  const oauthResult = await OAuthAuthService.handleOAuthCallback(platform, code, redirectUri);

  if (oauthResult.success && oauthResult.accessToken) {
    await DBService.saveAdAccount(
      'demo_user_1',
      platform as any,
      oauthResult.externalAccountId || 'demo_acc_100',
      `${platform} Connected Account`,
      oauthResult.accessToken,
      oauthResult.refreshToken
    );
  }

  res.json({ success: true, oauthResult });
});

// 🔴 3. BullMQ Queue Engine Routes
app.post('/api/bullmq/submit', (req: Request, res: Response) => {
  try {
    const { jobs } = req.body;
    if (!Array.isArray(jobs) || jobs.length === 0) return res.status(400).json({ error: 'jobs array required' });

    const queueJobs = BullMQQueueEngine.addBulkJobs(jobs);
    res.json({ success: true, submittedJobsCount: queueJobs.length, stats: BullMQQueueEngine.getQueueStats() });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/bullmq/stats', (req: Request, res: Response) => {
  res.json({ success: true, stats: BullMQQueueEngine.getQueueStats() });
});

// 🤖 5. Automated Rules Engine Routes
app.get('/api/rules/list', (req: Request, res: Response) => {
  res.json({ success: true, rules: AutomatedRulesEngine.getActiveRules() });
});

app.post('/api/rules/execute', async (req: Request, res: Response) => {
  const results = await AutomatedRulesEngine.executeRulesEngine();
  res.json({ success: true, results });
});

// AI Copywriter Endpoint
app.post('/api/ai/generate-copy', async (req: Request, res: Response) => {
  try {
    const { productName, productDescription, targetAudience } = req.body;
    const copy = await AICopywriterService.generateAdCopy({ productName, productDescription, targetAudience });
    res.json({ success: true, copy });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Multi-Platform Ads Backend API v3.0 (Enterprise SaaS) running on http://localhost:${PORT}`);
});
