'use client';

import React, { useState } from 'react';
import { UploadCloud, FileSpreadsheet, CheckCircle2, AlertCircle, Play, Trash2 } from 'lucide-react';

export interface CsvRowData {
  id: number;
  campaignName: string;
  dailyBudget: number;
  headline: string;
  bodyText: string;
  platform: 'META' | 'GOOGLE' | 'TIKTOK';
  isValid: boolean;
}

interface CsvImporterProps {
  onExecuteBatch: (rows: CsvRowData[]) => void;
  isExecuting: boolean;
}

export default function CsvImporter({ onExecuteBatch, isExecuting }: CsvImporterProps) {
  const [parsedRows, setParsedRows] = useState<CsvRowData[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const sampleCsvText = `campaign_name,daily_budget,headline,body_text,platform
Summer Meta Blast,50,Get 30% Off New Items,Best quality items delivered fast,META
Google High Intent Search,100,Best Deals Online,Shop official store today,GOOGLE
TikTok Viral Trend Launch,75,Check This Out!,Trending product on FYP,TIKTOK
Meta Retargeting Lead Gen,60,Special Discount Code,Claim your coupon now,META`;

  const parseCsvContent = (text: string) => {
    const lines = text.trim().split('\n');
    if (lines.length <= 1) return;

    const rows: CsvRowData[] = [];
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(',').map((p) => p.trim());
      if (parts.length >= 5) {
        const campaignName = parts[0];
        const dailyBudget = Number(parts[1]) || 50;
        const headline = parts[2];
        const bodyText = parts[3];
        const platformStr = parts[4].toUpperCase();
        const platform = (['META', 'GOOGLE', 'TIKTOK'].includes(platformStr) ? platformStr : 'META') as any;

        rows.push({
          id: i,
          campaignName,
          dailyBudget,
          headline,
          bodyText,
          platform,
          isValid: Boolean(campaignName && headline)
        });
      }
    }

    setParsedRows(rows);
  };

  const handleFileUpload = (file: File) => {
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (content) parseCsvContent(content);
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleLoadSample = () => {
    setFileName('sample_campaign_variables.csv');
    parseCsvContent(sampleCsvText);
  };

  return (
    <div className="space-y-5">
      {/* Drag and Drop Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={`p-6 border-2 border-dashed rounded-2xl text-center transition flex flex-col items-center justify-center gap-3 ${
          dragActive
            ? 'border-indigo-600 bg-indigo-50/50'
            : 'border-slate-300 bg-white/70 hover:border-indigo-400'
        }`}
      >
        <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600">
          <UploadCloud className="w-8 h-8" />
        </div>

        <div>
          <p className="text-sm font-extrabold text-slate-900">
            {fileName ? `Uploaded: ${fileName}` : 'Drag & Drop Campaign Variables CSV File'}
          </p>
          <p className="text-xs text-slate-500 mt-1">Required Columns: campaign_name, daily_budget, headline, body_text, platform</p>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <label className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl cursor-pointer shadow-sm transition">
            Browse File
            <input
              type="file"
              accept=".csv"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
            />
          </label>

          <button
            type="button"
            onClick={handleLoadSample}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl border border-slate-300 transition"
          >
            Load Sample CSV
          </button>
        </div>
      </div>

      {/* Parsed Rows Preview Table */}
      {parsedRows.length > 0 && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="text-sm font-extrabold text-slate-900">
              Parsed CSV Campaign Rows ({parsedRows.length} Validated Items)
            </h4>

            <button
              onClick={() => { setParsedRows([]); setFileName(null); }}
              className="text-xs font-bold text-rose-600 flex items-center gap-1 hover:underline"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear CSV
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-100 text-slate-500 font-bold uppercase border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Row</th>
                  <th className="py-2.5 px-3">Campaign Name</th>
                  <th className="py-2.5 px-3">Platform</th>
                  <th className="py-2.5 px-3">Budget</th>
                  <th className="py-2.5 px-3">Headline</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-medium">
                {parsedRows.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50">
                    <td className="py-2 px-3 font-bold text-slate-400">#{row.id}</td>
                    <td className="py-2 px-3 font-bold text-slate-900">{row.campaignName}</td>
                    <td className="py-2 px-3">
                      <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                        row.platform === 'META' ? 'bg-blue-100 text-blue-700' :
                        row.platform === 'GOOGLE' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-700'
                      }`}>
                        {row.platform}
                      </span>
                    </td>
                    <td className="py-2 px-3 font-semibold">${row.dailyBudget}/day</td>
                    <td className="py-2 px-3 text-slate-600 truncate max-w-[150px]">{row.headline}</td>
                    <td className="py-2 px-3">
                      {row.isValid ? (
                        <span className="text-teal-700 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" /> Valid
                        </span>
                      ) : (
                        <span className="text-rose-600 font-bold flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" /> Missing Fields
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            onClick={() => onExecuteBatch(parsedRows)}
            disabled={isExecuting || parsedRows.length === 0}
            className="w-full py-3 bg-gradient-to-r from-teal-600 to-indigo-600 hover:from-teal-700 hover:to-indigo-700 disabled:opacity-50 text-white font-extrabold text-sm rounded-xl shadow-lg shadow-teal-200 transition flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4 fill-white" />
            {isExecuting ? 'Processing CSV Batch Jobs...' : `Execute CSV Batch (${parsedRows.length} Campaigns)`}
          </button>
        </div>
      )}
    </div>
  );
}
