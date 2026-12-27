> [!definicao]
>
> Um **teste de propriedade** não diz “para 2, espero 4”. Diz “para **qualquer** entrada, isto precisa ser verdade”. A crate **proptest** inventa as entradas e procura uma que quebre a regra.

> [!analogia] A criança e o brinquedo novo
>
> O adulto testa o brinquedo como manda a caixa. A **criança** joga na parede, põe na água, monta de cabeça para baixo. Em cinco minutos, acha o defeito em que ninguém pensou. O proptest é essa criança.

```animacao
crianca-e-brinquedo-rust
```

## Um defeito escondido

Esta função guarda uma lista de campos numa linha, separados por vírgula. Os testes comuns passam:

```toml Cargo.toml
[package]
name = "linhas"
version = "0.1.0"
edition = "2024"

[dev-dependencies]
proptest = "1"
```

```rust src/lib.rs
pub fn juntar(campos: &[String]) -> String {
    campos.join(",")
}

pub fn separar(linha: &str) -> Vec<String> {
    linha.split(',').map(String::from).collect()
}

#[cfg(test)]
mod tests {
    use super::*;
    use proptest::prelude::*;

    #[test]
    fn exemplo_do_adulto() {
        let campos = vec!["Ana".to_string(), "Recife".to_string()];
        assert_eq!(separar(&juntar(&campos)), campos);
    }

    proptest! {
        #[test]
        fn ida_e_volta(campos in prop::collection::vec("[a-z,]{0,5}", 1..4)) {
            prop_assert_eq!(separar(&juntar(&campos)), campos);
        }
    }
}
```

```bash
cargo test 2>/dev/null | grep -E -A2 '^test |minimal' | grep -vE '^(--)?$|failures|successes'
```

```text
test tests::exemplo_do_adulto ... ok
test tests::ida_e_volta ... FAILED
minimal failing input: campos = [
    ",",
]
test result: FAILED. 1 passed; 1 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s
```

A criança achou: um campo que **contém uma vírgula**. E repare no tamanho. A primeira falha talvez tivesse três campos embaralhados. O proptest foi **encolhendo** até o menor caso que ainda quebra: um campo, com uma vírgula só.

## Consertar

```rust src/lib.rs
pub fn juntar(campos: &[String]) -> String {
    let protegidos: Vec<String> = campos
        .iter()
        .map(|c| c.replace('\\', "\\\\").replace(',', "\\,"))
        .collect();
    protegidos.join(",")
}

pub fn separar(linha: &str) -> Vec<String> {
    let mut campos = vec![String::new()];
    let mut letras = linha.chars();
    while let Some(letra) = letras.next() {
        let ultimo = campos.last_mut().expect("começa com um");
        match letra {
            '\\' => ultimo.extend(letras.next()),
            ',' => campos.push(String::new()),
            outra => ultimo.push(outra),
        }
    }
    campos
}

#[cfg(test)]
mod tests {
    use super::*;
    use proptest::prelude::*;

    proptest! {
        #[test]
        fn ida_e_volta(campos in prop::collection::vec(".{0,8}", 1..5)) {
            prop_assert_eq!(separar(&juntar(&campos)), campos);
        }
    }
}
```

```bash
cargo test 2>/dev/null | grep -E '^test '
```

```text
test tests::ida_e_volta ... ok
test result: ok. 1 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.01s
test result: ok. 0 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s
```

Agora o molde é `.{0,8}`: **qualquer** texto, com acento, emoji e barra. São 256 tentativas a cada execução.

## Que propriedades procurar

| Ideia | Exemplo |
| --- | --- |
| **Ida e volta** | Gravar e ler devolve o mesmo |
| **Nunca quebra** | Nenhum texto causa panic no leitor |
| **Não muda na segunda vez** | Ordenar o que já está ordenado |
| **Algo se conserva** | A soma dos saldos, antes e depois |
| **Igual ao jeito simples** | A versão rápida dá o mesmo que a lenta |

## Descrever as entradas

```rust
use proptest::prelude::*;

fn pessoa() -> impl Strategy<Value = (String, u32)> {
    ("[A-Z][a-z]{2,8}", 0..120_u32)
}

proptest! {
    #[test]
    fn entradas_sob_medida(nota in 0..=10_u8, cep in "[0-9]{5}-[0-9]{3}", (nome, idade) in pessoa()) {
        prop_assert!(nota <= 10);
        prop_assert_eq!(cep.len(), 9);
        prop_assert!(nome.len() >= 3 && idade < 120);
    }
}
```

Cada uma é uma **estratégia**: intervalo, expressão regular ou combinação de outras.

## O arquivo que aparece

Quando acha uma falha, o proptest grava a semente em `proptest-regressions/`. **Guarde no Git**: aquele caso será testado primeiro, para sempre.

> [!sim] Junto, e não no lugar
>
> Exemplos contam a história para quem lê. Propriedades procuram o que você não imaginou. Use os dois.

> [!atencao] Mais fundo: fuzzing
>
> `cargo fuzz` faz algo parecido por horas, guiado por quais partes do código cada entrada alcançou. É o indicado para quem lê dados de estranhos: formatos de arquivo, protocolos, imagens.
