import { ipcMain } from 'electron';
import { anthropic } from '@ai-sdk/anthropic';
import { google } from '@ai-sdk/google';
import { mistral } from '@ai-sdk/mistral';
import { createOpenAI, openai } from '@ai-sdk/openai';
import type { LanguageModel } from 'ai';

export const supportedModels = [
  { provider: 'anthropic', id: 'claude-opus-4-5', label: 'Claude Opus 4.5' },
  { provider: 'anthropic', id: 'claude-sonnet-4-5', label: 'Claude Sonnet 4.5' },
  { provider: 'anthropic', id: 'claude-haiku-4-5', label: 'Claude Haiku 4.5' },
  { provider: 'openai', id: 'gpt-4o', label: 'GPT-4o' },
  { provider: 'openai', id: 'gpt-4o-mini', label: 'GPT-4o mini' },
  { provider: 'openai', id: 'o3', label: 'o3' },
  { provider: 'openai', id: 'o3-mini', label: 'o3 mini' },
  { provider: 'openai', id: 'o4-mini', label: 'o4 mini' },
  { provider: 'google', id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro' },
  { provider: 'google', id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' },
  { provider: 'google', id: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash' },
  { provider: 'mistral', id: 'mistral-large-latest', label: 'Mistral Large' },
  { provider: 'mistral', id: 'codestral-latest', label: 'Codestral' },
  { provider: 'ollama', id: 'llama3', label: 'Ollama llama3' },
  { provider: 'ollama', id: 'deepseek-coder', label: 'Ollama deepseek-coder' },
  { provider: 'ollama', id: 'qwen2.5-coder', label: 'Ollama qwen2.5-coder' },
  { provider: 'openrouter', id: 'openrouter/auto', label: 'OpenRouter passthrough' },
];

export function resolveModel(provider: string, modelId: string): LanguageModel {
  if (provider === 'anthropic') return anthropic(modelId);
  if (provider === 'openai') return openai(modelId);
  if (provider === 'google') return google(modelId);
  if (provider === 'mistral') return mistral(modelId);
  if (provider === 'ollama') {
    const ollama = createOpenAI({
      name: 'ollama',
      baseURL: process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434/v1',
      apiKey: process.env.OLLAMA_API_KEY ?? 'ollama',
    });
    return ollama(modelId);
  }
  if (provider === 'openrouter') {
    const openrouter = createOpenAI({
      name: 'openrouter',
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey: process.env.OPENROUTER_API_KEY,
    });
    return openrouter(modelId);
  }
  throw new Error(`Unsupported provider: ${provider}`);
}

export function setupModelsIPC() {
  ipcMain.handle('models:list', async () => ({ models: supportedModels }));
}
