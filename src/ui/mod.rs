#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct SlashCommand {
    pub name: &'static str,
    pub description: &'static str,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum UiInput {
    Slash(String),
    Prompt(String),
}

pub fn parse_input(input: &str) -> UiInput {
    if input.trim_start().starts_with('/') {
        UiInput::Slash(input.trim().to_string())
    } else {
        UiInput::Prompt(input.trim().to_string())
    }
}

pub fn default_slash_commands() -> Vec<SlashCommand> {
    vec![
        SlashCommand {
            name: "/help",
            description: "Show command reference",
        },
        SlashCommand {
            name: "/models",
            description: "List models",
        },
        SlashCommand {
            name: "/models use",
            description: "Switch model",
        },
        SlashCommand {
            name: "/agents",
            description: "List active agents",
        },
        SlashCommand {
            name: "/spawn",
            description: "Spawn a sub-agent",
        },
        SlashCommand {
            name: "/kill",
            description: "Kill a sub-agent",
        },
        SlashCommand {
            name: "/plan",
            description: "Show execution plan",
        },
        SlashCommand {
            name: "/context",
            description: "Show repo context",
        },
        SlashCommand {
            name: "/memory",
            description: "Show memory",
        },
        SlashCommand {
            name: "/reset",
            description: "Reset session",
        },
        SlashCommand {
            name: "/review",
            description: "Run code review mode",
        },
        SlashCommand {
            name: "/test",
            description: "Run test suite",
        },
        SlashCommand {
            name: "/lint",
            description: "Run linter",
        },
        SlashCommand {
            name: "/fmt",
            description: "Run formatter",
        },
        SlashCommand {
            name: "/doctor",
            description: "Inspect environment",
        },
        SlashCommand {
            name: "/status",
            description: "Show runtime status",
        },
        SlashCommand {
            name: "/autonomy",
            description: "Toggle autonomy",
        },
        SlashCommand {
            name: "/checkpoint",
            description: "Create checkpoint",
        },
        SlashCommand {
            name: "/resume",
            description: "Resume from checkpoint",
        },
        SlashCommand {
            name: "/tools",
            description: "List tools",
        },
        SlashCommand {
            name: "/tool",
            description: "Inspect one tool",
        },
        SlashCommand {
            name: "/permissions",
            description: "Show permission mode",
        },
        SlashCommand {
            name: "/yolo",
            description: "Switch to yolo mode",
        },
        SlashCommand {
            name: "/smart",
            description: "Switch to smart mode",
        },
        SlashCommand {
            name: "/ask",
            description: "Switch to ask mode",
        },
        SlashCommand {
            name: "/connect telegram",
            description: "Configure Telegram",
        },
        SlashCommand {
            name: "/connect discord",
            description: "Configure Discord",
        },
        SlashCommand {
            name: "/logs",
            description: "Open runtime logs",
        },
        SlashCommand {
            name: "/clear",
            description: "Clear terminal context",
        },
        SlashCommand {
            name: "/export",
            description: "Export session",
        },
        SlashCommand {
            name: "/import",
            description: "Import session",
        },
    ]
}

#[cfg(test)]
mod tests {
    use super::{default_slash_commands, parse_input, UiInput};

    #[test]
    fn has_at_least_thirty_commands() {
        assert!(default_slash_commands().len() >= 30);
    }

    #[test]
    fn parses_slash_vs_prompt() {
        assert!(matches!(parse_input("/help"), UiInput::Slash(_)));
        assert!(matches!(parse_input("build a cli"), UiInput::Prompt(_)));
    }
}
