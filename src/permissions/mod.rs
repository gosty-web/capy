use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Default)]
#[serde(rename_all = "kebab-case")]
pub enum PermissionMode {
    Ask,
    Yolo,
    #[default]
    Smart,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum RiskLevel {
    Safe,
    Elevated,
    Dangerous,
}

impl PermissionMode {
    pub fn allows(self, risk: RiskLevel) -> bool {
        match self {
            PermissionMode::Yolo => true,
            PermissionMode::Ask => matches!(risk, RiskLevel::Safe),
            PermissionMode::Smart => matches!(risk, RiskLevel::Safe | RiskLevel::Elevated),
        }
    }

    pub fn cli_name(self) -> &'static str {
        match self {
            PermissionMode::Ask => "ask",
            PermissionMode::Yolo => "yolo",
            PermissionMode::Smart => "smart",
        }
    }
}

#[cfg(test)]
mod tests {
    use super::{PermissionMode, RiskLevel};

    #[test]
    fn yolo_allows_everything() {
        assert!(PermissionMode::Yolo.allows(RiskLevel::Safe));
        assert!(PermissionMode::Yolo.allows(RiskLevel::Elevated));
        assert!(PermissionMode::Yolo.allows(RiskLevel::Dangerous));
    }

    #[test]
    fn smart_blocks_dangerous() {
        assert!(PermissionMode::Smart.allows(RiskLevel::Elevated));
        assert!(!PermissionMode::Smart.allows(RiskLevel::Dangerous));
    }
}
