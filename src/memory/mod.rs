use std::{fs, path::Path};

use anyhow::Context;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct MemoryEntry {
    pub key: String,
    pub value: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct EngineCheckpoint {
    pub task: String,
    pub step: usize,
    pub total_steps: usize,
}

pub fn save_entries(path: &Path, entries: &[MemoryEntry]) -> anyhow::Result<()> {
    let bytes = serde_json::to_vec_pretty(entries)?;
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).with_context(|| format!("creating {}", parent.display()))?;
    }
    fs::write(path, bytes).with_context(|| format!("writing {}", path.display()))
}

pub fn load_entries(path: &Path) -> anyhow::Result<Vec<MemoryEntry>> {
    if !path.exists() {
        return Ok(vec![]);
    }
    let data = fs::read(path).with_context(|| format!("reading {}", path.display()))?;
    Ok(serde_json::from_slice(&data)?)
}

pub fn append_checkpoint(path: &Path, checkpoint: EngineCheckpoint) -> anyhow::Result<()> {
    let mut checkpoints = load_checkpoints(path)?;
    checkpoints.push(checkpoint);
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).with_context(|| format!("creating {}", parent.display()))?;
    }
    let bytes = serde_json::to_vec_pretty(&checkpoints)?;
    fs::write(path, bytes).with_context(|| format!("writing {}", path.display()))
}

pub fn load_checkpoints(path: &Path) -> anyhow::Result<Vec<EngineCheckpoint>> {
    if !path.exists() {
        return Ok(vec![]);
    }
    let data = fs::read(path).with_context(|| format!("reading {}", path.display()))?;
    Ok(serde_json::from_slice(&data)?)
}

#[cfg(test)]
mod tests {
    use super::{append_checkpoint, load_checkpoints, EngineCheckpoint};

    #[test]
    fn checkpoint_roundtrip() {
        let mut path = std::env::temp_dir();
        path.push(format!("capy-checkpoints-{}.json", std::process::id()));

        append_checkpoint(
            &path,
            EngineCheckpoint {
                task: "ship".to_string(),
                step: 1,
                total_steps: 3,
            },
        )
        .expect("append checkpoint");

        let loaded = load_checkpoints(&path).expect("load checkpoints");
        assert_eq!(loaded.len(), 1);
        assert_eq!(loaded[0].task, "ship");
        std::fs::remove_file(path).ok();
    }
}
