use std::{fs, path::PathBuf};

use anyhow::Context;
use serde::{Deserialize, Serialize};

use crate::permissions::PermissionMode;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AppConfig {
    pub default_model: String,
    pub permission_mode: PermissionMode,
}

impl Default for AppConfig {
    fn default() -> Self {
        Self {
            default_model: "gpt-5.3-codex".to_string(),
            permission_mode: PermissionMode::Smart,
        }
    }
}

impl AppConfig {
    pub fn default_path() -> PathBuf {
        let home = std::env::var("HOME").unwrap_or_else(|_| ".".to_string());
        PathBuf::from(home).join(".capy/config.toml")
    }

    pub fn load_or_default(path: Option<PathBuf>) -> anyhow::Result<Self> {
        let path = path.unwrap_or_else(Self::default_path);
        if !path.exists() {
            return Ok(Self::default());
        }
        let content =
            fs::read_to_string(&path).with_context(|| format!("read {}", path.display()))?;
        let cfg = toml::from_str(&content).with_context(|| format!("parse {}", path.display()))?;
        Ok(cfg)
    }

    pub fn save(&self, path: Option<PathBuf>) -> anyhow::Result<()> {
        let path = path.unwrap_or_else(Self::default_path);
        if let Some(parent) = path.parent() {
            fs::create_dir_all(parent).with_context(|| format!("mkdir {}", parent.display()))?;
        }
        let content = toml::to_string_pretty(self)?;
        fs::write(&path, content).with_context(|| format!("write {}", path.display()))
    }
}

#[cfg(test)]
mod tests {
    use std::path::PathBuf;

    use super::AppConfig;

    #[test]
    fn roundtrip_config() {
        let mut path = std::env::temp_dir();
        path.push(format!("capy-config-{}.toml", std::process::id()));
        let cfg = AppConfig::default();
        cfg.save(Some(path.clone())).expect("save config");
        let loaded = AppConfig::load_or_default(Some(PathBuf::from(&path))).expect("load config");
        assert_eq!(loaded.default_model, cfg.default_model);
        std::fs::remove_file(path).ok();
    }
}
