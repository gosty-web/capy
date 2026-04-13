use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum AgentRole {
    Coordinator,
    Frontend,
    Backend,
    Testing,
    Docs,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct AgentSpec {
    pub id: String,
    pub role: AgentRole,
    pub persistent: bool,
}

pub fn default_agent_pool() -> Vec<AgentSpec> {
    vec![
        AgentSpec {
            id: "ceo".into(),
            role: AgentRole::Coordinator,
            persistent: true,
        },
        AgentSpec {
            id: "frontend-1".into(),
            role: AgentRole::Frontend,
            persistent: true,
        },
        AgentSpec {
            id: "backend-1".into(),
            role: AgentRole::Backend,
            persistent: true,
        },
        AgentSpec {
            id: "test-1".into(),
            role: AgentRole::Testing,
            persistent: true,
        },
        AgentSpec {
            id: "docs-1".into(),
            role: AgentRole::Docs,
            persistent: true,
        },
    ]
}
