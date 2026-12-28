> [!definicao]
>
> Uma **abstração de custo zero** é um recurso confortável de escrever que **não deixa rastro** no programa pronto. Você usa `filter` e `sum`, e o resultado é tão bom quanto um laço feito à mão.

> [!analogia] O andaime
>
> Para erguer a parede, o pedreiro monta um **andaime**. Ele ajuda, dá segurança, e no fim é **desmontado**. Ninguém mora com o andaime na sala. Iteradores, closures e generics são andaimes: ajudam você, e o compilador os desmonta.

```animacao
andaime-rust
```

## Conferir de verdade

Duas funções com o mesmo trabalho. Uma no laço, outra com iterador:


```rust src/lib.rs
#[unsafe(no_mangle)]
pub fn com_laco(notas: &[u64]) -> u64 {
    let mut total = 0;
    for i in 0..notas.len() {
        if notas[i] >= 7 {
            total += notas[i];
        }
    }
    total
}

#[unsafe(no_mangle)]
pub fn com_iterador(notas: &[u64]) -> u64 {
    notas.iter().filter(|n| **n >= 7).sum()
}
```

O `no_mangle` só mantém o nome original, para acharmos as funções depois. Agora, o código de máquina que saiu de cada uma, em número de instruções:

```bash
rustc -O --edition 2024 --crate-type lib --emit asm -o /tmp/custo.s src/lib.rs
for f in com_laco com_iterador; do
  echo "$f: $(sed -n "/^$f:/,/cfi_endproc/p" /tmp/custo.s | grep -c '^\s[a-z]') instruções"
done
```

```text
com_laco: 48 instruções
com_iterador: 48 instruções
```

O mesmo tamanho. O `filter`, a closure e o `sum` desapareceram.

## Como isso acontece

- **Uma cópia por tipo.** Uma função [genérica](/conceitos/generics-em-rust) usada com `u64` e com `f32` vira duas funções comuns. O nome é **monomorfização**.
- **Função pequena é colada no lugar.** Em vez de chamar, o compilador escreve o corpo dela ali. É o *inlining*.
- **Um tipo que não guarda nada não ocupa nada.**

```rust
struct Metros(f64); // um tipo só para não confundir medidas
struct Aberta; // só uma marca

let dobro = |x: u32| x * 2; // não captura nada

println!("f64    {}", size_of::<f64>());
println!("Metros {}", size_of::<Metros>());
println!("Aberta {}", size_of::<Aberta>());
println!("dobro  {}", size_of_val(&dobro));
```

```text
f64    8
Metros 8
Aberta 0
dobro  0
```

## O que tem custo

| Recurso | O que se paga |
| --- | --- |
| `clone()` de `String` ou `Vec` | Memória nova e a cópia de tudo |
| `format!`, `to_string`, `collect` | Memória nova |
| [`dyn Trait`](/conceitos/trait-objects) | Uma consulta à tabela, e nada de colar no lugar |
| [`Rc`](/conceitos/rc-e-weak) e `Arc` | Contar a cada cópia e a cada saída |
| [`RefCell`](/conceitos/refcell-em-rust), `Mutex` | Conferir a cada uso |
| `lista[i]` | Conferir o limite, quando o compilador não prova sozinho |

São preços baixos, e às vezes valem muito a pena. O ponto é saber que existem.

E há o custo fora da execução: uma cópia por tipo deixa a **compilação mais demorada** e o arquivo maior.

## Só com release

`cargo run` compila sem otimizar, para você testar rápido. O andaime **fica montado**. Meça e publique com `--release`.

> [!sim] Escreva do jeito claro
>
> Use iteradores, tipos pequenos e funções curtas sem culpa. A versão clara costuma ser também a rápida.

> [!nao] Trocar por laço “para garantir”
>
> Sem medir, a troca só piora a leitura. E o laço com índice ainda pode ser pior, porque confere o limite a cada acesso.

> [!atencao] O lema do C++
>
> A ideia veio de lá: “o que você não usa, você não paga; o que usa, não faria melhor à mão”. Rust juntou a ela as conferências do dono e do empréstimo, que também acontecem **só na compilação**.
