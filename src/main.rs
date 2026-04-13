use capy::{config::AppConfig, Engine, PermissionMode};
use clap::{Parser, ValueEnum};

#[derive(Debug, Clone, ValueEnum)]
enum CliPermissionMode {
    Ask,
    Smart,
    Yolo,
}

impl From<CliPermissionMode> for PermissionMode {
    fn from(value: CliPermissionMode) -> Self {
        match value {
            CliPermissionMode::Ask => PermissionMode::Ask,
            CliPermissionMode::Smart => PermissionMode::Smart,
            CliPermissionMode::Yolo => PermissionMode::Yolo,
        }
    }
}

#[derive(Debug, Parser)]
#[command(name = "capy")]
#[command(about = "Capy multi-agent coding harness")]
struct Cli {
    #[arg(long)]
    autonomy: bool,

    #[arg(long, default_value = "bootstrap repository improvements")]
    task: String,

    #[arg(long, default_value_t = 3)]
    steps: usize,

    #[arg(long)]
    init_config: bool,

    #[arg(long)]
    input: Option<String>,

    #[arg(long, value_enum, default_value = "smart")]
    permission_mode: CliPermissionMode,
}

fn main() -> anyhow::Result<()> {
    let cli = Cli::parse();

    if cli.init_config {
        let cfg = AppConfig::default();
        cfg.save(None)?;
        println!(
            "Config initialized at {}",
            AppConfig::default_path().display()
        );
        return Ok(());
    }

    let engine = Engine::with_permission_mode(cli.permission_mode.into());

    if let Some(input) = cli.input {
        println!("{}", engine.process_input(&input)?);
        return Ok(());
    }

    if cli.autonomy {
        engine.run_autonomy(&cli.task, cli.steps)?;
        println!("[autonomy] run logged to .capy/autonomy-log.md");
    }

    println!("{}", engine.banner());
    Ok(())
}
