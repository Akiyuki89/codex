> [!definicao]
>
> **Serde** é a crate que converte os seus tipos em formatos como JSON, e de volta. O nome junta *serialize* (transformar em texto) e *deserialize* (reconstruir a partir do texto).

> [!analogia] O móvel desmontável
>
> Para viajar, a estante vira uma **caixa chata** com manual. Do outro lado, alguém segue o manual e **remonta** a mesma estante. Se faltar um parafuso, a montagem para, e o papel diz qual. A estante é a struct, e a caixa é o JSON.

```animacao
movel-desmontavel-rust
```

## Instalar

```toml Cargo.toml
[dependencies]
serde = { version = "1", features = ["derive"] }
serde_json = "1"
```

## Ida e volta

```rust src/main.rs
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
struct Livro {
    titulo: String,
    ano: u16,
    autores: Vec<String>,
}

fn main() -> serde_json::Result<()> {
    let livro = Livro {
        titulo: "Torto Arado".into(),
        ano: 2019,
        autores: vec!["Itamar Vieira Junior".into()],
    };
    let texto = serde_json::to_string(&livro)?;
    println!("{texto}");

    let volta: Livro = serde_json::from_str(&texto)?;
    println!(
        "{} ({}) de {}",
        volta.titulo,
        volta.ano,
        volta.autores.join(", ")
    );
    Ok(())
}
```

```text
{"titulo":"Torto Arado","ano":2019,"autores":["Itamar Vieira Junior"]}
Torto Arado (2019) de Itamar Vieira Junior
```

Use `to_string_pretty` para um JSON com quebras de linha, bom de ler.

## A leitura confere tudo

```rust src/main.rs
use serde::Deserialize;

#[derive(Debug, Deserialize)]
#[expect(dead_code, reason = "só mostramos com Debug")]
struct Livro {
    titulo: String,
    ano: u16,
}

fn main() {
    for texto in [
        r#"{"titulo": "Quarto de Despejo", "ano": 1960}"#,
        r#"{"titulo": "Quarto de Despejo"}"#,
        r#"{"titulo": "Quarto de Despejo", "ano": "1960"}"#,
    ] {
        match serde_json::from_str::<Livro>(texto) {
            Ok(livro) => println!("ok: {livro:?}"),
            Err(erro) => println!("erro: {erro}"),
        }
    }
}
```

```text
ok: Livro { titulo: "Quarto de Despejo", ano: 1960 }
erro: missing field `ano` at line 1 column 31
erro: invalid type: string "1960", expected u16 at line 1 column 45
```

Passou da leitura, está certo: não há `undefined` escondido três funções adiante. O `r#"…"#` é um texto cru, em que as aspas não precisam de barra.

## Ajustar os nomes e as faltas

```rust src/main.rs
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct Leitor {
    nome_completo: String,
    #[serde(default)] // se faltar, usa o valor inicial
    multas: u32,
    #[serde(skip_serializing_if = "Option::is_none")]
    email: Option<String>,
    #[serde(skip_serializing, default)] // nunca sai no JSON
    senha: String,
}

fn main() -> serde_json::Result<()> {
    let ana: Leitor = serde_json::from_str(r#"{"nomeCompleto": "Ana Lima", "senha": "x"}"#)?;
    println!("{}", serde_json::to_string(&ana)?);
    println!("recebeu a senha? {}", !ana.senha.is_empty());
    Ok(())
}
```

```text
{"nomeCompleto":"Ana Lima","multas":0}
recebeu a senha? true
```

| Atributo | Faz |
| --- | --- |
| `rename = "tipo"` | Troca o nome de um campo |
| `rename_all = "camelCase"` | Troca o estilo de todos |
| `default` | Não reclama se faltar |
| `deny_unknown_fields` | Reclama de campo que sobra |
| `flatten` | Espalha os campos de uma struct de dentro |

Um campo `Option` que falta vira `None`, sem precisar de `default`.

## Enums no JSON

```rust src/main.rs
use serde::Serialize;

#[derive(Serialize)]
#[serde(tag = "tipo", rename_all = "snake_case")]
enum Evento {
    LivroEmprestado { titulo: String },
    BibliotecaFechada,
}

fn main() -> serde_json::Result<()> {
    let eventos = [
        Evento::LivroEmprestado {
            titulo: "Iracema".into(),
        },
        Evento::BibliotecaFechada,
    ];
    println!("{}", serde_json::to_string(&eventos)?);
    Ok(())
}
```

```text
[{"tipo":"livro_emprestado","titulo":"Iracema"},{"tipo":"biblioteca_fechada"}]
```

Com `tag`, o nome da variante vira um campo. É o formato mais natural para quem consome em outra linguagem.

## Quando não se conhece o formato

```rust src/main.rs
use serde_json::{Value, json};

fn main() -> serde_json::Result<()> {
    let v: Value = serde_json::from_str(r#"{"loja": {"cidade": "Recife"}}"#)?;
    println!("{} {}", v["loja"]["cidade"], v["loja"]["rua"]);

    let resposta = json!({ "ok": true, "itens": [1, 2] });
    println!("{resposta}");
    Ok(())
}
```

```text
"Recife" null
{"itens":[1,2],"ok":true}
```

`Value` aceita qualquer JSON, e perde a conferência: a rua que não existe virou `null`, sem erro. Prefira uma struct sempre que souber o formato.

> [!sim] Uma struct para fora, outra para dentro
>
> O formato da API e o modelo interno mudam por motivos diferentes. Tenha uma struct para cada, com um [From](/conceitos/conversoes-em-rust) entre elas. Assim, um campo novo no banco não vaza sem querer na resposta.

> [!atencao] Trocar de formato custa uma linha
>
> O mesmo `derive` serve para TOML (`toml::from_str`), YAML, CSV e formatos binários. O Serde define **o quê**; a crate do formato define **como**.
