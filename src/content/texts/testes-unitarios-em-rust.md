> [!definicao]
>
> Um **teste unitário** confere uma parte pequena do código, em geral uma função. Em Rust, ele é uma função comum com `#[test]` em cima. Passa se terminar sem [panic](/conceitos/panic-em-rust).

> [!analogia] Provar o molho
>
> Quem cozinha não espera o jantar para saber se salgou. **Prova com a colher**, a cada passo. Leva um segundo, e o problema aparece quando ainda dá para consertar. Cada teste é uma colherada.

```animacao
provar-o-molho-rust
```

## O primeiro


```rust src/lib.rs
pub fn multa(dias: u32) -> u32 {
    let cobrados = descontar_carencia(dias);
    cobrados * 50
}

fn descontar_carencia(dias: u32) -> u32 {
    dias.saturating_sub(2)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn dois_dias_sao_perdoados() {
        assert_eq!(multa(2), 0);
    }

    #[test]
    fn cobra_so_depois_da_carencia() {
        assert_eq!(multa(5), 150);
    }

    #[test]
    fn a_carencia_nunca_fica_negativa() {
        assert_eq!(descontar_carencia(0), 0); // função privada
    }
}
```

```bash
cargo test --lib
```

```text
   Compiling multas v0.1.0 (/projetos/multas)
    Finished `test` profile [unoptimized + debuginfo] target(s) in 1.38s
     Running unittests src/lib.rs (/target/debug/build/multas/bc4a8c464a5f10c2/out/multas-bc4a8c464a5f10c2)

running 3 tests
test tests::a_carencia_nunca_fica_negativa ... ok
test tests::cobra_so_depois_da_carencia ... ok
test tests::dois_dias_sao_perdoados ... ok

test result: ok. 3 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s
```

- **`#[cfg(test)]`** — este módulo só existe na hora de testar. Não vai para o programa final.
- **`use super::*`** — traz tudo do módulo de cima, inclusive o que é **privado**.

## Quando falha


```rust src/lib.rs
pub fn multa(dias: u32) -> u32 {
    dias * 50 // esqueceram a carência
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn cobra_so_depois_da_carencia() {
        assert_eq!(multa(5), 150, "5 dias, menos 2 de carência");
    }
}
```

```bash
cargo test --lib 2>/dev/null
```

```text
running 1 test
test tests::cobra_so_depois_da_carencia ... FAILED

failures:

---- tests::cobra_so_depois_da_carencia stdout ----

thread 'tests::cobra_so_depois_da_carencia' (65875) panicked at src/lib.rs:11:9:
assertion `left == right` failed: 5 dias, menos 2 de carência
  left: 250
 right: 150
```

O `left` é o que saiu; o `right`, o que você esperava. Por isso, prefira `assert_eq!(a, b)` a `assert!(a == b)`, que só diria “falso”.

## Escolher o que rodar

| Comando | Roda |
| --- | --- |
| `cargo test` | Tudo |
| `cargo test carencia` | Os que têm “carencia” no nome |
| `cargo test -- --nocapture` | Mostrando os `println!` |
| `cargo test -- --test-threads=1` | Um de cada vez |
| `cargo test -- --ignored` | Só os marcados com `#[ignore]` |

Os testes rodam **ao mesmo tempo**, em várias threads. Dois que gravam no mesmo arquivo vão brigar: dê uma pasta temporária para cada um.

## Testar o erro

```rust
fn sacar(saldo: u32, valor: u32) -> Result<u32, String> {
    saldo
        .checked_sub(valor)
        .ok_or_else(|| format!("faltam {}", valor - saldo))
}

#[test]
fn avisa_quanto_falta() {
    assert_eq!(sacar(100, 130), Err("faltam 30".to_string()));
}

#[test]
fn com_interrogacao() -> Result<(), String> {
    let resto = sacar(100, 40)?; // se der Err, o teste falha
    assert_eq!(resto, 60);
    Ok(())
}

#[test]
#[should_panic(expected = "index out of bounds")]
fn posicao_que_nao_existe() {
    let lista = [1, 2, 3];
    let posicao = lista.len();
    let _ = lista[posicao];
}
```

```text
running 3 tests
test avisa_quanto_falta ... ok
test com_interrogacao ... ok
test posicao_que_nao_existe - should panic ... ok

test result: ok. 3 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s
```

Para conferir só o formato, `assert!(matches!(r, Err(Erro::SemSaldo { .. })))`. Desde o Rust 1.96, há também `assert_matches!`, que mostra o valor quando falha.

## O que testar

> [!sim] Bons candidatos
>
> Regras com números, limites (0, 1, o máximo), entradas tortas, e todo defeito que já apareceu: primeiro o teste que falha, depois o conserto.

> [!nao] Pouco proveito
>
> Testar se o `Vec` guarda itens, ou repetir a conta da função dentro do teste. O compilador já cuida de tipos e de valores ausentes.

> [!atencao] Nome de teste é documentação
>
> `teste_1` não ajuda ninguém. `cobra_so_depois_da_carencia` conta a regra, e aparece na tela quando quebra. Escreva o nome como uma frase.
