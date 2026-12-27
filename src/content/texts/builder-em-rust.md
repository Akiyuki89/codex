> [!definicao]
>
> Um **builder** é um tipo auxiliar que **monta** outro aos poucos. Cada método ajusta uma opção, e o último, em geral `build`, confere e entrega o valor pronto.

> [!analogia] O lanche no balcão
>
> “Pão integral. Queijo branco. Sem cebola. Pode fechar.” Você fala só o que importa, na ordem que quiser, e o resto vem **como sempre**. Ninguém preenche um formulário com vinte itens para pedir um lanche.

```animacao
lanche-no-balcao-rust
```

## O problema

```rust
Relatorio::novo("vendas", true, false, None, 50, true)
```

O que é cada `true`? Ninguém sabe sem abrir a função. E o Rust não tem argumento com nome nem valor padrão.

## Antes do builder: Default

Se tudo tem um valor razoável, basta isto:

```rust
#[derive(Debug)]
struct Opcoes {
    por_pagina: u32,
    com_total: bool,
    titulo: Option<String>,
}

impl Default for Opcoes {
    fn default() -> Self {
        Self {
            por_pagina: 50,
            com_total: true,
            titulo: None,
        }
    }
}

let opcoes = Opcoes {
    por_pagina: 10,
    ..Default::default()
};
println!("{opcoes:?}");
```

```text
Opcoes { por_pagina: 10, com_total: true, titulo: None }
```

O `..Default::default()` quer dizer “o resto, como sempre”. Para muitos casos, **pare aqui**.

## O builder

Quando há algo **obrigatório** ou uma regra para conferir:

```rust
#[derive(Debug)]
struct Relatorio {
    nome: String,
    por_pagina: u32,
    colunas: Vec<String>,
}

struct RelatorioBuilder {
    nome: String,
    por_pagina: u32,
    colunas: Vec<String>,
}

impl Relatorio {
    fn builder(nome: impl Into<String>) -> RelatorioBuilder {
        RelatorioBuilder {
            nome: nome.into(),
            por_pagina: 50,
            colunas: Vec::new(),
        }
    }
}

impl RelatorioBuilder {
    fn por_pagina(mut self, quantos: u32) -> Self {
        self.por_pagina = quantos;
        self
    }

    fn coluna(mut self, nome: impl Into<String>) -> Self {
        self.colunas.push(nome.into());
        self
    }

    fn build(self) -> Result<Relatorio, String> {
        if self.colunas.is_empty() {
            return Err(format!("o relatório {} não tem colunas", self.nome));
        }
        Ok(Relatorio {
            nome: self.nome,
            por_pagina: self.por_pagina,
            colunas: self.colunas,
        })
    }
}

let pronto = Relatorio::builder("vendas")
    .coluna("dia")
    .coluna("total")
    .por_pagina(20)
    .build();
println!("{pronto:?}");
println!("{:?}", Relatorio::builder("vazio").build());
```

```text
Ok(Relatorio { nome: "vendas", por_pagina: 20, colunas: ["dia", "total"] })
Err("o relatório vazio não tem colunas")
```

Três decisões:

- **O obrigatório** entra logo em `builder(nome)`. Não há como esquecer.
- **Cada método recebe `self` e devolve `Self`.** Por isso, dá para encadear.
- **A conferência fica no `build`**, que devolve `Result` se algo pode faltar.

Você já usou builders prontos: `Command::new("ls").arg("-l")`, `reqwest::Client::builder()`.

## Sem escrever tudo isso

A crate **bon** gera o builder, e transforma o obrigatório que faltou em **erro de compilação**:

```toml Cargo.toml
[package]
name = "lanche"
version = "0.1.0"
edition = "2024"

[dependencies]
bon = "3"
```

```rust src/main.rs
#[derive(bon::Builder)]
struct Lanche {
    #[builder(into)]
    pao: String,
    #[builder(default = 1)]
    quantidade: u32,
    molho: Option<String>,
}

fn main() {
    let pedido = Lanche::builder().pao("integral").quantidade(2).build();
    println!(
        "{} de pão {}, molho: {:?}",
        pedido.quantidade, pedido.pao, pedido.molho
    );
}
```

```bash
cargo run -q
```

```text
2 de pão integral, molho: None
```

O `Option` já é tratado como opcional. A mesma anotação, `#[bon::builder]`, serve em cima de uma **função**, e dá a ela argumentos com nome.

## O que escolher

| Situação | Use |
| --- | --- |
| Até 3 ou 4 campos, todos obrigatórios | `Tipo::new(a, b)` |
| Tudo tem um padrão razoável | `Default` |
| Obrigatórios, opcionais e regras | Builder à mão ou `bon` |
| A ordem dos passos importa | [Typestate](/conceitos/typestate-em-rust) |

> [!nao] Um builder para tudo
>
> Uma struct de dois campos com quarenta linhas de builder só dá trabalho a quem lê.

> [!atencao] Avise quem esquecer o build
>
> Ponha `#[must_use]` no builder. Se alguém montar tudo e não chamar `build`, o compilador avisa que aquilo não fez nada.
