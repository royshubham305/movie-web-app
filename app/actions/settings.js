'use server';

import fs from 'fs/promises';
import path from 'path';
import { revalidatePath } from 'next/cache';

const SETTINGS_FILE = path.join(process.cwd(), 'data', 'settings.json');

async function ensureSettings() {
  try {
    const dataDir = path.dirname(SETTINGS_FILE);
    try {
      await fs.access(dataDir);
    } catch {
      await fs.mkdir(dataDir, { recursive: true });
    }
    await fs.access(SETTINGS_FILE);
  } catch {
    await fs.writeFile(SETTINGS_FILE, JSON.stringify({}), 'utf-8');
  }
}

async function getSettings() {
  await ensureSettings();
  try {
    const data = await fs.readFile(SETTINGS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading settings:', error);
    return {};
  }
}

async function saveSettings(settings) {
  await ensureSettings();
  try {
    await fs.writeFile(SETTINGS_FILE, JSON.stringify(settings, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error('Error saving settings:', error);
    return false;
  }
}

export async function getTrendingMode(category) {
  const settings = await getSettings();
  // Default to 'custom' if not set, to preserve existing behavior
  return settings[`trending_mode_${category}`] || 'custom';
}

export async function setTrendingMode(category, mode) {
  const settings = await getSettings();
  settings[`trending_mode_${category}`] = mode;
  const success = await saveSettings(settings);
  
  if (success) {
    revalidatePath('/', 'layout');
    revalidatePath('/admin/dashboard');
  }

  return { success, message: success ? 'Mode updated' : 'Failed to update mode' };
}

export async function getPopularMode(category) {
  const settings = await getSettings();
  // Default to 'api' (standard behavior for popular usually) or 'custom'
  // Let's default to 'custom' to match user intent of full control
  return settings[`popular_mode_${category}`] || 'custom';
}

export async function setPopularMode(category, mode) {
  const settings = await getSettings();
  settings[`popular_mode_${category}`] = mode;
  const success = await saveSettings(settings);

  if (success) {
    revalidatePath('/', 'layout');
    revalidatePath('/admin/dashboard');
  }

  return { success, message: success ? 'Mode updated' : 'Failed to update mode' };
}
