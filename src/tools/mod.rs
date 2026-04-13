use crate::permissions::{PermissionMode, RiskLevel};

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ToolCategory {
    File,
    Shell,
    Git,
    Web,
    Code,
    Package,
    Database,
    Memory,
    Agent,
    Integrations,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ToolSpec {
    pub name: &'static str,
    pub category: ToolCategory,
    pub risk: RiskLevel,
}

pub fn default_tool_registry() -> Vec<ToolSpec> {
    use ToolCategory::*;
    vec![
        ToolSpec {
            name: "file.read",
            category: File,
            risk: RiskLevel::Safe,
        },
        ToolSpec {
            name: "file.write",
            category: File,
            risk: RiskLevel::Elevated,
        },
        ToolSpec {
            name: "file.edit",
            category: File,
            risk: RiskLevel::Elevated,
        },
        ToolSpec {
            name: "file.delete",
            category: File,
            risk: RiskLevel::Dangerous,
        },
        ToolSpec {
            name: "file.rename",
            category: File,
            risk: RiskLevel::Elevated,
        },
        ToolSpec {
            name: "file.search",
            category: File,
            risk: RiskLevel::Safe,
        },
        ToolSpec {
            name: "file.glob",
            category: File,
            risk: RiskLevel::Safe,
        },
        ToolSpec {
            name: "file.mkdir",
            category: File,
            risk: RiskLevel::Elevated,
        },
        ToolSpec {
            name: "file.stat",
            category: File,
            risk: RiskLevel::Safe,
        },
        ToolSpec {
            name: "file.copy",
            category: File,
            risk: RiskLevel::Elevated,
        },
        ToolSpec {
            name: "shell.exec",
            category: Shell,
            risk: RiskLevel::Dangerous,
        },
        ToolSpec {
            name: "shell.background",
            category: Shell,
            risk: RiskLevel::Dangerous,
        },
        ToolSpec {
            name: "shell.kill",
            category: Shell,
            risk: RiskLevel::Dangerous,
        },
        ToolSpec {
            name: "shell.ps",
            category: Shell,
            risk: RiskLevel::Safe,
        },
        ToolSpec {
            name: "shell.tail",
            category: Shell,
            risk: RiskLevel::Safe,
        },
        ToolSpec {
            name: "git.status",
            category: Git,
            risk: RiskLevel::Safe,
        },
        ToolSpec {
            name: "git.diff",
            category: Git,
            risk: RiskLevel::Safe,
        },
        ToolSpec {
            name: "git.add",
            category: Git,
            risk: RiskLevel::Elevated,
        },
        ToolSpec {
            name: "git.commit",
            category: Git,
            risk: RiskLevel::Elevated,
        },
        ToolSpec {
            name: "git.checkout",
            category: Git,
            risk: RiskLevel::Dangerous,
        },
        ToolSpec {
            name: "git.branch",
            category: Git,
            risk: RiskLevel::Elevated,
        },
        ToolSpec {
            name: "git.merge",
            category: Git,
            risk: RiskLevel::Dangerous,
        },
        ToolSpec {
            name: "git.push",
            category: Git,
            risk: RiskLevel::Dangerous,
        },
        ToolSpec {
            name: "git.pull",
            category: Git,
            risk: RiskLevel::Dangerous,
        },
        ToolSpec {
            name: "web.search",
            category: Web,
            risk: RiskLevel::Safe,
        },
        ToolSpec {
            name: "web.fetch",
            category: Web,
            risk: RiskLevel::Safe,
        },
        ToolSpec {
            name: "web.scrape",
            category: Web,
            risk: RiskLevel::Safe,
        },
        ToolSpec {
            name: "web.head",
            category: Web,
            risk: RiskLevel::Safe,
        },
        ToolSpec {
            name: "code.format",
            category: Code,
            risk: RiskLevel::Elevated,
        },
        ToolSpec {
            name: "code.lint",
            category: Code,
            risk: RiskLevel::Safe,
        },
        ToolSpec {
            name: "code.test",
            category: Code,
            risk: RiskLevel::Safe,
        },
        ToolSpec {
            name: "code.typecheck",
            category: Code,
            risk: RiskLevel::Safe,
        },
        ToolSpec {
            name: "code.coverage",
            category: Code,
            risk: RiskLevel::Safe,
        },
        ToolSpec {
            name: "code.ast_query",
            category: Code,
            risk: RiskLevel::Safe,
        },
        ToolSpec {
            name: "pkg.npm",
            category: Package,
            risk: RiskLevel::Elevated,
        },
        ToolSpec {
            name: "pkg.pnpm",
            category: Package,
            risk: RiskLevel::Elevated,
        },
        ToolSpec {
            name: "pkg.yarn",
            category: Package,
            risk: RiskLevel::Elevated,
        },
        ToolSpec {
            name: "pkg.pip",
            category: Package,
            risk: RiskLevel::Elevated,
        },
        ToolSpec {
            name: "pkg.uv",
            category: Package,
            risk: RiskLevel::Elevated,
        },
        ToolSpec {
            name: "pkg.cargo",
            category: Package,
            risk: RiskLevel::Elevated,
        },
        ToolSpec {
            name: "db.sqlite_query",
            category: Database,
            risk: RiskLevel::Elevated,
        },
        ToolSpec {
            name: "db.sqlite_exec",
            category: Database,
            risk: RiskLevel::Dangerous,
        },
        ToolSpec {
            name: "db.postgres_query",
            category: Database,
            risk: RiskLevel::Elevated,
        },
        ToolSpec {
            name: "db.redis_get",
            category: Database,
            risk: RiskLevel::Safe,
        },
        ToolSpec {
            name: "db.redis_set",
            category: Database,
            risk: RiskLevel::Elevated,
        },
        ToolSpec {
            name: "memory.save",
            category: Memory,
            risk: RiskLevel::Safe,
        },
        ToolSpec {
            name: "memory.search",
            category: Memory,
            risk: RiskLevel::Safe,
        },
        ToolSpec {
            name: "agent.spawn",
            category: Agent,
            risk: RiskLevel::Elevated,
        },
        ToolSpec {
            name: "agent.kill",
            category: Agent,
            risk: RiskLevel::Dangerous,
        },
        ToolSpec {
            name: "agent.message",
            category: Agent,
            risk: RiskLevel::Safe,
        },
        ToolSpec {
            name: "integration.telegram_send",
            category: Integrations,
            risk: RiskLevel::Elevated,
        },
        ToolSpec {
            name: "integration.discord_send",
            category: Integrations,
            risk: RiskLevel::Elevated,
        },
    ]
}

#[cfg(test)]
mod tests {
    use super::default_tool_registry;

    #[test]
    fn has_at_least_fifty_tools() {
        assert!(default_tool_registry().len() >= 50);
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ToolRequest {
    pub tool_name: String,
    pub args: Vec<String>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ToolResult {
    pub tool_name: String,
    pub output: String,
}

fn guarded_write(path: &str, content: &str) -> anyhow::Result<String> {
    let path_buf = std::path::PathBuf::from(path);
    if let Some(parent) = path_buf.parent() {
        std::fs::create_dir_all(parent)?;
    }

    let backup_path = if path_buf.exists() {
        let backup = format!("{}.bak", path);
        std::fs::copy(&path_buf, &backup)?;
        Some(backup)
    } else {
        None
    };

    if let Err(err) = std::fs::write(&path_buf, content) {
        if let Some(backup) = &backup_path {
            let _ = std::fs::copy(backup, &path_buf);
        }
        return Err(err.into());
    }

    Ok(format!("wrote {} bytes to {}", content.len(), path))
}

pub fn execute_safe_tool(req: &ToolRequest) -> anyhow::Result<ToolResult> {
    let output = match req.tool_name.as_str() {
        "file.read" => {
            let path = req
                .args
                .first()
                .ok_or_else(|| anyhow::anyhow!("file.read needs path"))?;
            std::fs::read_to_string(path)?
        }
        "file.write" => {
            let path = req
                .args
                .first()
                .ok_or_else(|| anyhow::anyhow!("file.write needs path and content"))?;
            let content = req
                .args
                .iter()
                .skip(1)
                .cloned()
                .collect::<Vec<_>>()
                .join(" ");
            if content.is_empty() {
                anyhow::bail!("file.write needs non-empty content");
            }
            guarded_write(path, &content)?
        }
        "file.search" => {
            let needle = req
                .args
                .first()
                .ok_or_else(|| anyhow::anyhow!("file.search needs pattern"))?;
            let root = req.args.get(1).cloned().unwrap_or_else(|| ".".to_string());
            let mut hits = vec![];
            for entry in walkdir::WalkDir::new(&root)
                .into_iter()
                .filter_map(Result::ok)
            {
                if !entry.file_type().is_file() {
                    continue;
                }
                let path = entry.path();
                if let Ok(content) = std::fs::read_to_string(path) {
                    if content.contains(needle) {
                        hits.push(path.display().to_string());
                    }
                }
                if hits.len() >= 25 {
                    break;
                }
            }
            hits.join("\n")
        }
        "git.status" => {
            let out = std::process::Command::new("git")
                .arg("status")
                .arg("--short")
                .output()?;
            String::from_utf8_lossy(&out.stdout).to_string()
        }
        other => return Err(anyhow::anyhow!("unsupported safe tool: {other}")),
    };

    Ok(ToolResult {
        tool_name: req.tool_name.clone(),
        output,
    })
}

#[cfg(test)]
mod exec_tests {
    use crate::permissions::PermissionMode;

    use super::{execute_safe_tool, execute_with_policy, ToolRequest};

    #[test]
    fn search_tool_runs() {
        let result = execute_safe_tool(&ToolRequest {
            tool_name: "file.search".to_string(),
            args: vec!["Capy".to_string(), "README.md".to_string()],
        });
        assert!(result.is_ok());
    }

    #[test]
    fn guarded_write_tool_runs() {
        let mut path = std::env::temp_dir();
        path.push(format!("capy-write-{}.txt", std::process::id()));
        let req = ToolRequest {
            tool_name: "file.write".to_string(),
            args: vec![
                path.display().to_string(),
                "hello".to_string(),
                "world".to_string(),
            ],
        };
        let result = execute_with_policy(PermissionMode::Smart, &req).expect("file.write");
        assert!(result.output.contains("wrote"));
        let data = std::fs::read_to_string(&path).expect("read file");
        assert_eq!(data, "hello world");
        std::fs::remove_file(path).ok();
    }

    #[test]
    fn permission_policy_is_enforced() {
        let req = ToolRequest {
            tool_name: "shell.exec".to_string(),
            args: vec!["echo hi".to_string()],
        };
        assert!(execute_with_policy(PermissionMode::Ask, &req).is_err());
    }
}

pub fn find_tool_spec(name: &str) -> Option<ToolSpec> {
    default_tool_registry()
        .into_iter()
        .find(|spec| spec.name == name)
}

pub fn execute_with_policy(mode: PermissionMode, req: &ToolRequest) -> anyhow::Result<ToolResult> {
    let spec = find_tool_spec(&req.tool_name)
        .ok_or_else(|| anyhow::anyhow!("unknown tool: {}", req.tool_name))?;

    if !mode.allows(spec.risk) {
        return Err(anyhow::anyhow!(
            "tool blocked by permission mode {}: {} ({:?})",
            mode.cli_name(),
            spec.name,
            spec.risk
        ));
    }

    execute_safe_tool(req)
}
