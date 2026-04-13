use anyhow::Context;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum Provider {
    Anthropic,
    OpenAI,
    Google,
    Xai,
    OpenRouter,
    Ollama,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ModelSpec {
    pub id: &'static str,
    pub provider: Provider,
    pub supports_tools: bool,
    pub supports_streaming: bool,
}

pub trait ModelClient {
    fn generate(&self, prompt: &str) -> anyhow::Result<String>;
}

#[derive(Debug, Clone)]
pub struct MockModelClient {
    pub model: String,
}

impl ModelClient for MockModelClient {
    fn generate(&self, prompt: &str) -> anyhow::Result<String> {
        Ok(format!("[mock:{}] {}", self.model, prompt))
    }
}

#[derive(Debug, Clone)]
pub struct OpenAiCompatibleClient {
    pub base_url: String,
    pub api_key: String,
    pub model: String,
}

impl ModelClient for OpenAiCompatibleClient {
    fn generate(&self, prompt: &str) -> anyhow::Result<String> {
        let client = reqwest::blocking::Client::new();
        let url = format!(
            "{}/v1/chat/completions",
            self.base_url.trim_end_matches('/')
        );

        let body = serde_json::json!({
            "model": self.model,
            "messages": [{"role":"user","content": prompt}],
            "temperature": 0.2
        });

        let response = client
            .post(url)
            .bearer_auth(&self.api_key)
            .json(&body)
            .send()
            .context("send model request")?;

        if !response.status().is_success() {
            let status = response.status();
            let text = response.text().unwrap_or_default();
            anyhow::bail!("model API failed: {status} {text}");
        }

        let data: serde_json::Value = response.json().context("parse model response")?;
        let content = data
            .get("choices")
            .and_then(|c| c.get(0))
            .and_then(|c| c.get("message"))
            .and_then(|m| m.get("content"))
            .and_then(|c| c.as_str())
            .unwrap_or("")
            .trim()
            .to_string();

        if content.is_empty() {
            anyhow::bail!("model API returned empty content");
        }

        Ok(content)
    }
}

pub fn default_models() -> Vec<ModelSpec> {
    vec![
        ModelSpec {
            id: "claude-opus-4.6",
            provider: Provider::Anthropic,
            supports_tools: true,
            supports_streaming: true,
        },
        ModelSpec {
            id: "claude-sonnet-4.6",
            provider: Provider::Anthropic,
            supports_tools: true,
            supports_streaming: true,
        },
        ModelSpec {
            id: "gpt-5.3-codex",
            provider: Provider::OpenAI,
            supports_tools: true,
            supports_streaming: true,
        },
        ModelSpec {
            id: "gpt-5.2",
            provider: Provider::OpenAI,
            supports_tools: true,
            supports_streaming: true,
        },
        ModelSpec {
            id: "gemini-3.1-pro",
            provider: Provider::Google,
            supports_tools: true,
            supports_streaming: true,
        },
        ModelSpec {
            id: "grok-4.1",
            provider: Provider::Xai,
            supports_tools: true,
            supports_streaming: true,
        },
        ModelSpec {
            id: "openrouter/auto",
            provider: Provider::OpenRouter,
            supports_tools: true,
            supports_streaming: true,
        },
        ModelSpec {
            id: "ollama/qwen2.5-coder",
            provider: Provider::Ollama,
            supports_tools: false,
            supports_streaming: true,
        },
    ]
}

pub fn generate_text(prompt: &str, selected_model: &str) -> anyhow::Result<String> {
    if let Ok(api_key) = std::env::var("OPENAI_API_KEY") {
        let base_url = std::env::var("OPENAI_BASE_URL")
            .unwrap_or_else(|_| "https://api.openai.com".to_string());
        let client = OpenAiCompatibleClient {
            base_url,
            api_key,
            model: selected_model.to_string(),
        };
        client.generate(prompt)
    } else {
        let client = MockModelClient {
            model: selected_model.to_string(),
        };
        client.generate(prompt)
    }
}

#[cfg(test)]
mod tests {
    use std::collections::HashSet;

    use super::{default_models, generate_text, MockModelClient, ModelClient, Provider};

    #[test]
    fn has_all_target_providers() {
        let providers = default_models()
            .into_iter()
            .map(|m| m.provider)
            .collect::<HashSet<Provider>>();
        assert!(providers.contains(&Provider::Anthropic));
        assert!(providers.contains(&Provider::OpenAI));
        assert!(providers.contains(&Provider::Google));
        assert!(providers.contains(&Provider::Xai));
        assert!(providers.contains(&Provider::OpenRouter));
        assert!(providers.contains(&Provider::Ollama));
    }

    #[test]
    fn mock_client_generates_text() {
        let client = MockModelClient {
            model: "gpt-5.3-codex".to_string(),
        };
        let out = client.generate("hello").expect("generate");
        assert!(out.contains("hello"));
    }

    #[test]
    fn generate_text_falls_back_to_mock_without_key() {
        std::env::remove_var("OPENAI_API_KEY");
        let out = generate_text("ship feature", "gpt-5.3-codex").expect("generate");
        assert!(out.contains("ship feature"));
    }
}
