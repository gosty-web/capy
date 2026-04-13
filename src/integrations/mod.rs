#[derive(Debug, Clone, Default)]
pub struct TelegramConfig {
    pub bot_token_env: String,
    pub chat_id: String,
}

impl TelegramConfig {
    pub fn api_endpoint(&self, method: &str) -> String {
        format!(
            "https://api.telegram.org/bot${{{}}}/{method}",
            self.bot_token_env
        )
    }
}

#[derive(Debug, Clone)]
pub struct NotifyResult {
    pub ok: bool,
    pub detail: String,
}

pub fn send_telegram_message(
    cfg: &TelegramConfig,
    text: &str,
    dry_run: bool,
) -> anyhow::Result<NotifyResult> {
    let endpoint = cfg.api_endpoint("sendMessage");

    if dry_run {
        return Ok(NotifyResult {
            ok: true,
            detail: format!("dry-run telegram send to {}: {}", cfg.chat_id, text),
        });
    }

    let token = std::env::var(&cfg.bot_token_env)
        .map_err(|_| anyhow::anyhow!("missing telegram token env: {}", cfg.bot_token_env))?;
    let resolved_endpoint = endpoint.replace(&format!("${{{}}}", cfg.bot_token_env), &token);

    let client = reqwest::blocking::Client::new();
    let body = serde_json::json!({"chat_id": cfg.chat_id, "text": text});
    let response = client.post(&resolved_endpoint).json(&body).send()?;

    if !response.status().is_success() {
        let status = response.status();
        let msg = response.text().unwrap_or_default();
        anyhow::bail!("telegram send failed: {status} {msg}");
    }

    Ok(NotifyResult {
        ok: true,
        detail: "telegram send ok".to_string(),
    })
}

#[derive(Debug, Clone, Default)]
pub struct DiscordConfig {
    pub bot_token_env: String,
    pub channel_id: String,
}

impl DiscordConfig {
    pub fn api_endpoint(&self) -> String {
        format!(
            "https://discord.com/api/v10/channels/{}/messages",
            self.channel_id
        )
    }
}

#[cfg(test)]
mod tests {
    use super::{send_telegram_message, TelegramConfig};

    #[test]
    fn telegram_dry_run_works() {
        let cfg = TelegramConfig {
            bot_token_env: "TELEGRAM_BOT_TOKEN".to_string(),
            chat_id: "1234".to_string(),
        };
        let result = send_telegram_message(&cfg, "hello", true).expect("dry run");
        assert!(result.ok);
        assert!(result.detail.contains("dry-run"));
    }
}
