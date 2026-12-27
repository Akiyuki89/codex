> [!definicao]
>
> O **rustup** é o instalador oficial do Rust. Ele baixa o compilador e as ferramentas, avisa quando há versão nova e deixa várias versões convivendo no mesmo computador.

> [!analogia] A caixa de ferramentas com garantia
>
> Você não compra martelo, trena e chave em lojas diferentes. Leva uma **caixa** completa. Quando sai um modelo novo, a loja troca a caixa inteira, e tudo continua se encaixando. O rustup é a loja; a caixa tem nome próprio: *toolchain*.

```animacao
caixa-de-ferramentas-rust
```

## Instalar

No **Linux** e no **macOS**, o site oficial, `rustup.rs`, mostra este comando:

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

No **Windows**, baixe o `rustup-init.exe` em `rustup.rs`. Ele também pede as *Build Tools* do Visual Studio, que trazem o programa que junta as peças do executável, o **linker**.

No Linux, o linker vem com o compilador C. No Debian e no Ubuntu:

```bash
sudo apt install build-essential
```

Feche e abra o terminal. Depois confira:

```bash
rustc --version
cargo --version
```

```text
rustc 1.101.0 (4fe83d837 2026-12-22)
cargo 1.101.0 (6b5fa4792 2026-12-16)
```

Se aparecer `command not found`, o terminal ainda é o antigo. Abra outro.

## O que veio na caixa

| Ferramenta | Serve para |
| --- | --- |
| `rustc` | Compilar. Você quase nunca o chama direto |
| `cargo` | Criar, rodar, testar e montar o projeto. É o seu [comando de todo dia](/conceitos/cargo-no-dia-a-dia) |
| `rustfmt` | Arrumar espaços e quebras de linha |
| `clippy` | Dar conselhos sobre o código |
| `rustdoc` | Gerar páginas de documentação |

## O editor

No **VS Code**, instale a extensão **rust-analyzer**. Ela mostra os tipos, completa nomes e sublinha o erro enquanto você digita. O **RustRover**, da JetBrains, já vem com suporte próprio. Vim, Neovim, Zed e Helix também falam com o rust-analyzer.

## Atualizar

Sai uma versão estável a cada **seis semanas**. Esta trilha usa a **1.101**, de dezembro de 2026.

```bash
rustup update
```

Versão nova não quebra código antigo que usa só recursos estáveis. Essa promessa existe desde a 1.0, de 2015.

## Fixar a versão de um projeto

Num time, todos devem usar a mesma caixa. Ponha este arquivo na raiz do projeto, e o rustup escolhe a versão certa sozinho:

```toml rust-toolchain.toml
[toolchain]
channel = "1.101"
components = ["rustfmt", "clippy"]
```

> [!atencao] Prefira o rustup ao pacote do sistema
>
> O `apt install rustc` funciona, mas costuma trazer uma versão bem mais velha e sem o rustup para trocar. Se uma biblioteca disser que exige um Rust mais novo, essa é a causa mais comum.
