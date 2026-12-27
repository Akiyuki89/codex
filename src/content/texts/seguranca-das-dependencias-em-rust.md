> [!definicao]
>
> Cuidar da **segurança das dependências** é conferir, de forma automática, se alguma crate do seu projeto tem falha conhecida, licença proibida ou origem suspeita.

> [!analogia] Os ingredientes da festa
>
> Você fez o bolo, e o leite veio de fora. Se saiu no jornal que **aquele lote** tem problema, você precisa saber. E ninguém compra leite de um caminhão que apareceu **há dez minutos** na esquina.

```animacao
ingredientes-da-festa-rust
```

## cargo audit: o jornal dos lotes ruins

O projeto **RustSec** mantém uma lista pública de falhas. O `cargo audit` lê o seu `Cargo.lock` e compara:

```bash
cargo install cargo-audit --locked
```

Veja um projeto com uma versão antiga da crate `time`:

```toml Cargo.toml
[package]
name = "festa"
version = "0.1.0"
edition = "2024"
publish = false

[dependencies]
time = "=0.1.43"
```


```bash
cargo audit
```

```text
Crate:     time
Version:   0.1.43
Title:     Potential segfault in the time crate
Date:      2020-11-18
ID:        RUSTSEC-2020-0071
URL:       https://rustsec.org/advisories/RUSTSEC-2020-0071
Severity:  6.2 (medium)
Solution:  Upgrade to >=0.2.23 (patched)
```

O relatório diz a crate, o problema, o número do aviso e o conserto. Quase sempre, a crate com problema veio de carona em outra. `cargo tree -i time` mostra **quem a trouxe**.

## cargo deny: as regras da casa

O `cargo deny` confere quatro coisas de uma vez. As regras ficam num arquivo `deny.toml`:

```toml deny.toml
[advisories]
version = 2

[licenses]
allow = ["MIT", "Apache-2.0", "BSD-3-Clause", "Unicode-3.0"]
private = { ignore = true }

[bans]
multiple-versions = "warn"
deny = ["openssl"]

[sources]
unknown-registry = "deny"
unknown-git = "deny"
```

| Parte | Pergunta |
| --- | --- |
| `advisories` | Tem falha conhecida? |
| `licenses` | A empresa pode usar esta licença? |
| `bans` | Tem crate proibida ou repetida? |
| `sources` | Veio do `crates.io`, ou de outro lugar? |

```bash
cargo deny check 2>&1 | tail -1
```

```text
advisories FAILED, bans ok, licenses ok, sources ok
```

Aqui, só a parte das falhas conhecidas reprovou, por causa da mesma `time` antiga.

## Esperar a poeira baixar

Muitos ataques usam uma conta roubada para publicar uma versão com veneno. Em geral, alguém descobre em poucos dias. Desde o Rust 1.100, o Cargo sabe **esperar**:

```toml .cargo/config.toml
[registry]
global-min-publish-age = "7 days"
```

Versões com menos de sete dias ficam de fora da escolha, a menos que já estejam no `Cargo.lock`. Para uma correção urgente, você libera na hora.

## Jogar fora o que sobra

Dependência que ninguém usa só traz risco. O próprio Cargo avisa, desde a 1.100:


```bash
cargo check -q
```

```text
warning: unused dependency `time`
 --> Cargo.toml:8:1
  |
8 | time = "=0.1.43"
  | ^^^^
  |
  = note: `cargo::unused_dependencies` is set to `warn` by default
help: consider removing the dependency on `time`
```

## No servidor de integração

```yaml .github/workflows/seguranca.yml
name: seguranca
on:
  push:
  schedule:
    - cron: "0 9 * * 1"
jobs:
  auditoria:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: EmbarkStudios/cargo-deny-action@v2
```

O agendamento importa: uma falha pode ser descoberta **depois** do seu último commit. Para propor as atualizações sozinho, há o [Dependabot](/conceitos/dependabot).

> [!atencao] build.rs e macros rodam na sua máquina
>
> Uma crate pode ter um `build.rs` ou uma [macro procedural](/conceitos/macros-procedurais-em-rust), que **executam código** durante o `cargo build`, com as suas permissões. Não é preciso nem rodar o programa. Antes de adicionar uma crate desconhecida, leia o que ela faz ao compilar.
