use std::{
    fs::{self, OpenOptions},
    io::Write,
    path::Path,
};

use anyhow::Context;

use crate::{
    agents::default_agent_pool,
    config::AppConfig,
    context::RepositoryMap,
    integrations::{send_telegram_message, TelegramConfig},
    memory::{append_checkpoint, load_checkpoints, EngineCheckpoint},
    models::{default_models, generate_text},
    permissions::PermissionMode,
    tools::{default_tool_registry, execute_with_policy, ToolRequest},
    ui::{default_slash_commands, parse_input, UiInput},
};

#[derive(Debug, Clone)]
pub struct Engine {
    pub permission_mode: PermissionMode,
    pub config: AppConfig,
}

#[derive(Debug, Clone)]
pub struct EngineReport {
    pub permission_mode: PermissionMode,
    pub model_count: usize,
    pub tool_count: usize,
    pub command_count: usize,
    pub agent_count: usize,
    pub repository_file_count: usize,
}

impl Default for Engine {
    fn default() -> Self {
        let config = AppConfig::load_or_default(None).unwrap_or_default();
        Self {
            permission_mode: config.permission_mode,
            config,
        }
    }
}

impl Engine {
    pub fn with_permission_mode(permission_mode: PermissionMode) -> Self {
        let mut engine = Self::default();
        engine.permission_mode = permission_mode;
        engine
    }

    pub fn run(&self) -> EngineReport {
        let repo_map = RepositoryMap::index(std::path::Path::new("."));
        EngineReport {
            permission_mode: self.permission_mode,
            model_count: default_models().len(),
            tool_count: default_tool_registry().len(),
            command_count: default_slash_commands().len(),
            agent_count: default_agent_pool().len(),
            repository_file_count: repo_map.file_count,
        }
    }

    pub fn process_input(&self, input: &str) -> anyhow::Result<String> {
        match parse_input(input) {
            UiInput::Prompt(text) => {
                let generated = generate_text(&text, &self.config.default_model)?;
                Ok(generated)
            }
            UiInput::Slash(command) => self.run_command(&command),
        }
    }

    fn run_command(&self, command: &str) -> anyhow::Result<String> {
        let mut parts = command.split_whitespace();
        let cmd = parts.next().unwrap_or_default();

        match cmd {
            "/status" => Ok(self.banner()),
            "/models" => {
                let ids = default_models()
                    .into_iter()
                    .map(|m| m.id)
                    .collect::<Vec<_>>();
                Ok(ids.join("\n"))
            }
            "/tools" => {
                let names = default_tool_registry()
                    .into_iter()
                    .map(|t| t.name)
                    .collect::<Vec<_>>();
                Ok(names.join("\n"))
            }
            "/permissions" => Ok(self.permission_mode.cli_name().to_string()),
            "/run-safe" => {
                let tool_name = parts
                    .next()
                    .ok_or_else(|| anyhow::anyhow!("usage: /run-safe <tool> [args..]"))?
                    .to_string();
                let args = parts.map(|s| s.to_string()).collect::<Vec<_>>();
                let result =
                    execute_with_policy(self.permission_mode, &ToolRequest { tool_name, args })?;
                Ok(result.output)
            }
            "/resume" => {
                let checkpoints = load_checkpoints(Path::new(".capy/memory/checkpoints.json"))?;
                if let Some(last) = checkpoints.last() {
                    Ok(format!(
                        "resume task={} from step {}/{}",
                        last.task, last.step, last.total_steps
                    ))
                } else {
                    Ok("no checkpoints found".to_string())
                }
            }
            "/notify" | "/notify-live" => {
                let live = cmd == "/notify-live";
                let message = parts.collect::<Vec<_>>().join(" ");
                if message.is_empty() {
                    anyhow::bail!("usage: /notify <message>");
                }
                let chat_id =
                    std::env::var("TELEGRAM_CHAT_ID").unwrap_or_else(|_| "demo-chat".to_string());
                let cfg = TelegramConfig {
                    bot_token_env: "TELEGRAM_BOT_TOKEN".to_string(),
                    chat_id,
                };
                let result = send_telegram_message(&cfg, &message, !live)?;
                Ok(result.detail)
            }
            _ => Err(anyhow::anyhow!("unknown command: {command}")),
        }
    }

    pub fn run_autonomy(&self, task: &str, max_steps: usize) -> anyhow::Result<()> {
        let log_path = Path::new(".capy/autonomy-log.md");
        if let Some(parent) = log_path.parent() {
            fs::create_dir_all(parent).with_context(|| format!("mkdir {}", parent.display()))?;
        }

        let mut log = OpenOptions::new()
            .create(true)
            .append(true)
            .open(log_path)
            .with_context(|| format!("open {}", log_path.display()))?;

        writeln!(log, "## Autonomy run")?;
        writeln!(log, "- task: {task}")?;
        writeln!(log, "- steps: {max_steps}")?;
        writeln!(log, "- mode: {}", self.permission_mode.cli_name())?;

        for step in 1..=max_steps {
            writeln!(log, "- step {step}: planned/executed placeholder")?;
            append_checkpoint(
                Path::new(".capy/memory/checkpoints.json"),
                EngineCheckpoint {
                    task: task.to_string(),
                    step,
                    total_steps: max_steps,
                },
            )?;
        }
        writeln!(log)?;
        Ok(())
    }

    pub fn banner(&self) -> String {
        let report = self.run();
        format!(
            "Capy bootstrap | model={} | mode={} | models={} | tools={} | commands={} | agents={} | files={}",
            self.config.default_model,
            report.permission_mode.cli_name(),
            report.model_count,
            report.tool_count,
            report.command_count,
            report.agent_count,
            report.repository_file_count,
        )
    }
}

#[cfg(test)]
mod tests {
    use crate::permissions::PermissionMode;

    use super::Engine;

    #[test]
    fn report_includes_expected_counts() {
        let report = Engine::with_permission_mode(PermissionMode::Ask).run();
        assert!(report.model_count >= 8);
        assert!(report.tool_count >= 50);
        assert!(report.command_count >= 30);
        assert!(report.agent_count >= 5);
    }

    #[test]
    fn autonomy_log_writes() {
        let engine = Engine::with_permission_mode(PermissionMode::Smart);
        engine
            .run_autonomy("test autonomy", 2)
            .expect("autonomy run");
        let data = std::fs::read_to_string(".capy/autonomy-log.md").expect("read log");
        assert!(data.contains("test autonomy"));
    }

    #[test]
    fn slash_tools_returns_registry() {
        let engine = Engine::with_permission_mode(PermissionMode::Smart);
        let output = engine.process_input("/tools").expect("tools output");
        assert!(output.contains("file.read"));
    }

    #[test]
    fn prompt_uses_model_client_path() {
        let engine = Engine::with_permission_mode(PermissionMode::Smart);
        let output = engine
            .process_input("create release notes")
            .expect("prompt output");
        assert!(output.contains("create release notes"));
    }

    #[test]
    fn resume_command_reads_checkpoint() {
        let engine = Engine::with_permission_mode(PermissionMode::Smart);
        engine.run_autonomy("resume-me", 1).expect("autonomy");
        let output = engine.process_input("/resume").expect("resume output");
        assert!(output.contains("resume task=resume-me"));
    }

    #[test]
    fn run_safe_tool_command_works() {
        let engine = Engine::with_permission_mode(PermissionMode::Smart);
        let output = engine
            .process_input("/run-safe file.search Capy README.md")
            .expect("run-safe output");
        assert!(output.contains("README.md") || output.is_empty());
    }

    #[test]
    fn notify_dry_run_command_works() {
        let engine = Engine::with_permission_mode(PermissionMode::Smart);
        let output = engine
            .process_input("/notify build complete")
            .expect("notify output");
        assert!(output.contains("dry-run telegram send"));
    }

    #[test]
    fn run_safe_file_write_command_works() {
        let engine = Engine::with_permission_mode(PermissionMode::Smart);
        let mut path = std::env::temp_dir();
        path.push(format!("capy-engine-write-{}.txt", std::process::id()));
        let cmd = format!("/run-safe file.write {} hello from engine", path.display());
        let output = engine.process_input(&cmd).expect("file write output");
        assert!(output.contains("wrote"));
        let data = std::fs::read_to_string(&path).expect("read file");
        assert_eq!(data, "hello from engine");
        std::fs::remove_file(path).ok();
    }
}
