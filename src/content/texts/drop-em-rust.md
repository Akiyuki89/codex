> [!definicao]
>
> **`Drop`** é a trait com o código que roda **no fim da vida** de um valor. O Rust a chama sozinho, quando o [dono](/conceitos/ownership) sai de escopo.

> [!analogia] A luz com sensor de presença
>
> Você sai da sala, e a luz **apaga**. Não importa se saiu andando, correndo ou porque tocou o alarme de incêndio. Ninguém precisa lembrar do interruptor. O `Drop` é o sensor.

```animacao
sensor-de-presenca-rust
```

## Ver o sensor funcionar

```rust src/main.rs
struct Luz(&'static str);

impl Drop for Luz {
    fn drop(&mut self) {
        println!("apagou: {}", self.0);
    }
}

fn visitar(tem_alarme: bool) -> Result<(), String> {
    let _sala = Luz("sala");
    let _cozinha = Luz("cozinha");
    if tem_alarme {
        return Err("alarme!".to_string());
    }
    println!("visita completa");
    Ok(())
}

fn main() {
    println!("{:?}", visitar(false));
    println!("{:?}", visitar(true));
}
```

```text
visita completa
apagou: cozinha
apagou: sala
Ok(())
apagou: cozinha
apagou: sala
Err("alarme!")
```

Duas coisas para notar:

1. As luzes apagam na **ordem contrária**: a última acesa é a primeira a apagar. Como pratos empilhados.
2. Na segunda visita, a função saiu no meio, e as luzes apagaram **do mesmo jeito**.

## Para que serve

A ideia se chama **RAII**: quem pega um recurso fica responsável por devolvê-lo, e a devolução é automática.

| Valor | No fim da vida |
| --- | --- |
| `String`, `Vec`, `Box` | Devolve a memória |
| `File` | Fecha o arquivo |
| `MutexGuard` | Destranca o [mutex](/conceitos/arc-e-mutex-em-rust) |
| `TcpStream` | Fecha a conexão |
| `TempDir` (crate `tempfile`) | Apaga a pasta temporária |

Por isso Rust não tem `finally`, `defer` nem `with`.

## Apagar antes da hora

```rust src/main.rs
struct Luz(&'static str);

impl Drop for Luz {
    fn drop(&mut self) {
        println!("apagou: {}", self.0);
    }
}

fn main() {
    let sala = Luz("sala");
    println!("terminei de ler");
    drop(sala);
    println!("agora vou dormir");
}
```

```text
terminei de ler
apagou: sala
agora vou dormir
```

A função `drop` só recebe o valor e o deixa morrer. Chamar o método, `sala.drop()`, é proibido: se fosse permitido, ele rodaria **duas** vezes.

## A armadilha do sublinhado

`let _guarda = …` mantém o valor vivo até o fim do bloco. `let _ = …` **joga fora na hora**:

```rust src/main.rs
struct Luz(&'static str);

impl Drop for Luz {
    fn drop(&mut self) {
        println!("apagou: {}", self.0);
    }
}

fn main() {
    let _guarda = Luz("com nome");
    let _ = Luz("só o traço");
    println!("trabalhando...");
}
```

```text
apagou: só o traço
trabalhando...
apagou: com nome
```

Com uma trava ou uma pasta temporária, essa diferença de uma palavra vira um defeito difícil de achar.

## Um cronômetro de brinde

```rust src/main.rs
use std::time::Instant;

struct Cronometro {
    inicio: Instant,
}

impl Drop for Cronometro {
    fn drop(&mut self) {
        let passou = self.inicio.elapsed();
        println!("levou mais de 20 ms? {}", passou.as_millis() >= 20);
    }
}

fn main() {
    let _c = Cronometro {
        inicio: Instant::now(),
    };
    std::thread::sleep(std::time::Duration::from_millis(20));
}
```

```text
levou mais de 20 ms? true
```

Um valor criado no topo da função mede tudo, por qualquer saída que ela tenha.

> [!nao] Trabalho sério dentro do drop
>
> `drop` não devolve erro e não espera código [async](/conceitos/async-em-rust). Para gravar algo importante, ofereça um método `fechar(self) -> Result<…>` e deixe o `Drop` só como rede de segurança.

> [!atencao] Nem sempre ele roda
>
> Encerrar com `std::process::exit`, `kill -9` ou falta de energia não chama `drop` nenhum. Não dependa dele para algo que precisa sobreviver à queda.
