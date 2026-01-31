'use client';

import React, { useState } from 'react';
import { BLIND_MODES, BLIND_MODE_LABELS, BLIND_MODE_DESCRIPTIONS } from '@/constants';
import type { BlindMode, CreateContestData, Contest } from '@/types';

interface ContestFormProps {
  onSubmit: (data: CreateContestData) => Promise<void>;
  initialData?: Partial<Contest>;
  isEdit?: boolean;
}

const ContestForm: React.FC<ContestFormProps> = ({ onSubmit, initialData, isEdit = false }) => {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    description: initialData?.description || '',
    startTime: initialData?.startTime 
      ? new Date(initialData.startTime).toISOString().slice(0, 16)
      : '',
    endTime: initialData?.endTime 
      ? new Date(initialData.endTime).toISOString().slice(0, 16)
      : '',
    blindMode: (initialData?.blindMode || 'FOG_OF_CODE') as BlindMode,
    fogVisibleLines: initialData?.fogVisibleLines || 5,
    vanishTimeSeconds: initialData?.vanishTimeSeconds || 30,
    leaderboardLocked: initialData?.leaderboardLocked ?? true,
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      // Validate
      if (!formData.name.trim()) {
        throw new Error('Contest name is required');
      }
      if (!formData.startTime || !formData.endTime) {
        throw new Error('Start and end times are required');
      }
      if (new Date(formData.startTime) >= new Date(formData.endTime)) {
        throw new Error('End time must be after start time');
      }

      await onSubmit({
        name: formData.name.trim(),
        description: formData.description.trim() || undefined,
        startTime: formData.startTime,
        endTime: formData.endTime,
        blindMode: formData.blindMode,
        fogVisibleLines: formData.blindMode === 'FOG_OF_CODE' ? Number(formData.fogVisibleLines) : undefined,
        vanishTimeSeconds: formData.blindMode === 'VANISHING_CODE' ? Number(formData.vanishTimeSeconds) : undefined,
        leaderboardLocked: formData.leaderboardLocked,
      });
    } catch (err: any) {
      setError(err.message || 'Failed to save contest');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-500/20 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Contest Name */}
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2">
          Contest Name *
        </label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="e.g., Blind Coding Challenge 2024"
          className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg border border-gray-600 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none"
          required
        />
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-300 mb-2">
          Description (Optional)
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Brief description of the contest..."
          rows={3}
          className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg border border-gray-600 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none resize-none"
        />
      </div>

      {/* Time Settings */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="startTime" className="block text-sm font-medium text-gray-300 mb-2">
            Start Time *
          </label>
          <input
            type="datetime-local"
            id="startTime"
            name="startTime"
            value={formData.startTime}
            onChange={handleChange}
            className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg border border-gray-600 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none"
            required
          />
        </div>
        <div>
          <label htmlFor="endTime" className="block text-sm font-medium text-gray-300 mb-2">
            End Time *
          </label>
          <input
            type="datetime-local"
            id="endTime"
            name="endTime"
            value={formData.endTime}
            onChange={handleChange}
            className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg border border-gray-600 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none"
            required
          />
        </div>
      </div>

      {/* Blind Mode Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Blind Mode *
        </label>
        <div className="grid grid-cols-1 gap-3">
          {BLIND_MODES.map((mode) => (
            <label
              key={mode}
              className={`flex items-start p-4 rounded-lg border cursor-pointer transition-colors ${
                formData.blindMode === mode
                  ? 'border-purple-500 bg-purple-500/10'
                  : 'border-gray-600 bg-gray-700/50 hover:border-gray-500'
              }`}
            >
              <input
                type="radio"
                name="blindMode"
                value={mode}
                checked={formData.blindMode === mode}
                onChange={handleChange}
                className="sr-only"
              />
              <div className={`w-5 h-5 rounded-full border-2 mr-3 mt-0.5 flex items-center justify-center ${
                formData.blindMode === mode ? 'border-purple-500' : 'border-gray-500'
              }`}>
                {formData.blindMode === mode && (
                  <div className="w-2.5 h-2.5 bg-purple-500 rounded-full" />
                )}
              </div>
              <div>
                <span className="text-white font-medium">{BLIND_MODE_LABELS[mode]}</span>
                <p className="text-gray-400 text-sm mt-1">{BLIND_MODE_DESCRIPTIONS[mode]}</p>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Mode-specific settings */}
      {formData.blindMode === 'FOG_OF_CODE' && (
        <div>
          <label htmlFor="fogVisibleLines" className="block text-sm font-medium text-gray-300 mb-2">
            Visible Lines Around Cursor
          </label>
          <input
            type="number"
            id="fogVisibleLines"
            name="fogVisibleLines"
            value={formData.fogVisibleLines}
            onChange={handleChange}
            min={1}
            max={20}
            className="w-32 bg-gray-700 text-white px-4 py-3 rounded-lg border border-gray-600 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none"
          />
          <p className="text-gray-500 text-sm mt-1">How many lines above and below cursor remain visible</p>
        </div>
      )}

      {formData.blindMode === 'VANISHING_CODE' && (
        <div>
          <label htmlFor="vanishTimeSeconds" className="block text-sm font-medium text-gray-300 mb-2">
            Vanish Time (seconds)
          </label>
          <input
            type="number"
            id="vanishTimeSeconds"
            name="vanishTimeSeconds"
            value={formData.vanishTimeSeconds}
            onChange={handleChange}
            min={5}
            max={300}
            className="w-32 bg-gray-700 text-white px-4 py-3 rounded-lg border border-gray-600 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none"
          />
          <p className="text-gray-500 text-sm mt-1">How long before a line becomes hidden</p>
        </div>
      )}

      {/* Leaderboard Setting */}
      <div className="flex items-center">
        <input
          type="checkbox"
          id="leaderboardLocked"
          name="leaderboardLocked"
          checked={formData.leaderboardLocked}
          onChange={(e) => setFormData(prev => ({ ...prev, leaderboardLocked: e.target.checked }))}
          className="w-5 h-5 text-purple-500 bg-gray-700 border-gray-600 rounded focus:ring-purple-500"
        />
        <label htmlFor="leaderboardLocked" className="ml-3 text-gray-300">
          Lock leaderboard during contest (participants can't see rankings)
        </label>
      </div>

      {/* Submit Button */}
      <div className="pt-4 border-t border-gray-700">
        <button
          type="submit"
          disabled={isSubmitting}
          className={`w-full py-4 rounded-lg font-bold text-lg transition-all ${
            isSubmitting
              ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
              : 'bg-purple-600 hover:bg-purple-700 text-white'
          }`}
        >
          {isSubmitting ? 'Saving...' : isEdit ? 'Update Contest' : 'Create Contest'}
        </button>
      </div>
    </form>
  );
};

export default ContestForm;