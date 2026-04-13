use std::path::Path;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct RepositoryMap {
    pub file_count: usize,
}

impl RepositoryMap {
    pub fn index(path: &Path) -> Self {
        let count = walkdir::WalkDir::new(path)
            .into_iter()
            .filter_map(Result::ok)
            .filter(|e| e.file_type().is_file())
            .count();
        Self { file_count: count }
    }
}

#[cfg(test)]
mod tests {
    use std::path::Path;

    use super::RepositoryMap;

    #[test]
    fn indexes_repo_files() {
        let map = RepositoryMap::index(Path::new("."));
        assert!(map.file_count > 0);
    }
}
