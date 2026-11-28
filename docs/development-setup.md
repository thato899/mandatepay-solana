# Development setup (Windows 11 + WSL)

Use Ubuntu under WSL for the Solana/Rust toolchain. Keep the repository inside the WSL Linux filesystem, such as ~/src/mandatepay-solana, for faster file operations and fewer file-watcher issues. Open it from WSL with code . if VS Code is installed.

## 1. Check WSL
In Windows PowerShell:
~~~powershell
wsl --status
wsl --list --verbose
~~~
If WSL is not installed, the official Solana setup guide says to install it with wsl --install, restart if requested, then open Ubuntu.

## 2. Install Solana development tools
In the Ubuntu terminal, use the official Solana installer:
~~~bash
curl --proto '=https' --tlsv1.2 -sSfL https://solana-install.solana.workers.dev | bash
~~~
Review the installer source before running it if you want to inspect the exact steps. Restart the terminal after installation, then verify:
~~~bash
rustc --version
solana --version
anchor --version
node --version
yarn --version
~~~
The official docs currently show the installer includes Rust, Solana CLI, Anchor CLI, Node.js, and Yarn. Tool versions change; record the actual output here before submission.

## 3. Clone the repository
Run these in Ubuntu/WSL:
~~~bash
mkdir -p ~/src
cd ~/src
git clone https://github.com/thato899/mandatepay-solana.git
cd mandatepay-solana
~~~

## 4. Generate the Anchor project
After the toolchain is verified:
~~~bash
anchor init mandatepay
~~~
Copy the generated project into this repository (or initialize directly in the repo after carefully preserving the starter README and license). Keep generated CLI/crate versions aligned. Check the official compatibility matrix before upgrading versions.

## 5. Configure devnet
Use a development keypair only. Never commit it.
~~~bash
solana config set --url devnet
solana address
solana balance
~~~
Use the Dev3Pack dashboard's Solana Devnet Faucet link or the official Solana faucet to request test SOL. Do not use a mainnet wallet or funds.

## Official references
- [Solana installation quickstart](https://solana.com/docs/intro/installation)
- [Anchor installation](https://www.anchor-lang.com/docs/installation)
- [Anchor local development](https://www.anchor-lang.com/docs/quickstart/local)
- [Anchor/Solana compatibility matrix](https://github.com/solana-foundation/solana-dev-skill/blob/main/skills/solana-dev/references/compatibility-matrix.md)
- [Solana 2026 Developer Bootcamp](https://solana.com/docs/video-guides/2026-developer-bootcamp)
