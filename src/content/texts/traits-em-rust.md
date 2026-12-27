> [!definicao]
>
> Uma **trait** é um **contrato**: uma lista de métodos com nome, sem dizer como são feitos. Um tipo que implementa a trait promete oferecer todos eles.

> [!analogia] O crachá de habilidades
>
> Numa brigada, há crachás: “**sabe dirigir**”, “**sabe primeiros socorros**”. Não importa se a pessoa é padeira ou professora. Precisando de um motorista, você procura o crachá, e não a profissão. A trait é o crachá.

```animacao
cracha-de-habilidades-rust
```

## Definir e assinar

```rust src/main.rs
trait Anunciar {
    fn nome(&self) -> String;

    // já vem pronto; cada tipo pode trocar
    fn anunciar(&self) -> String {
        format!("Com vocês, {}!", self.nome())
    }
}

struct Cantora {
    apelido: String,
}

struct Trem {
    numero: u32,
}

impl Anunciar for Cantora {
    fn nome(&self) -> String {
        self.apelido.clone()
    }
}

impl Anunciar for Trem {
    fn nome(&self) -> String {
        format!("trem {}", self.numero)
    }

    fn anunciar(&self) -> String {
        format!("Atenção: {} na plataforma", self.nome())
    }
}

fn main() {
    println!(
        "{}",
        Cantora {
            apelido: "Marisa".into()
        }
        .anunciar()
    );
    println!("{}", Trem { numero: 42 }.anunciar());
}
```

```text
Com vocês, Marisa!
Atenção: trem 42 na plataforma
```

`nome` é obrigatório. `anunciar` tem um **corpo padrão**: a cantora usou o que veio, o trem escreveu o dele.

## Esquecer um método não compila

```rust src/main.rs
trait Anunciar {
    fn nome(&self) -> String;
}

struct Trem;

impl Anunciar for Trem {}

fn main() {
    println!("{}", Trem.nome());
}
```

```text
error[E0046]: not all trait items implemented, missing: `nome`
 --> src/main.rs:7:1
  |
2 |     fn nome(&self) -> String;
  |     ------------------------- `nome` from trait
...
7 | impl Anunciar for Trem {}
  | ^^^^^^^^^^^^^^^^^^^^^^ missing `nome` in implementation
```

## Usar o crachá

Uma função pode pedir **qualquer um** que tenha a capacidade:

```rust src/main.rs
trait Falar {
    fn falar(&self) -> String;
}

struct Gato;
struct Cachorro;

impl Falar for Gato {
    fn falar(&self) -> String {
        "miau".into()
    }
}

impl Falar for Cachorro {
    fn falar(&self) -> String {
        "au".into()
    }
}

fn apresentar(bicho: &impl Falar) {
    println!("Ele diz {}", bicho.falar());
}

fn main() {
    apresentar(&Gato);
    apresentar(&Cachorro);
}
```

```text
Ele diz miau
Ele diz au
```

O `&impl Falar` é aprofundado em [trait bounds](/conceitos/trait-bounds).

## Não existe herança

Em Rust, `Cachorro` não “é um” `Animal`. Os tipos **não herdam campos nem código** uns dos outros. Eles juntam capacidades, e um campo pode conter outro tipo. Uma trait pode **exigir** outra: `trait Relatorio: Display` só pode ser assinada por quem já sabe se mostrar.

## Dar habilidade a tipos dos outros

Você pode ensinar um método novo até a `str`, da biblioteca padrão:

```rust src/main.rs
trait Gritar {
    fn gritar(&self) -> String;
}

impl Gritar for str {
    fn gritar(&self) -> String {
        format!("{}!!!", self.to_uppercase())
    }
}

fn main() {
    println!("{}", "socorro".gritar());
}
```

```text
SOCORRO!!!
```

O nome disso é **trait de extensão**. Para usá-la em outro arquivo, é preciso trazê-la com `use`. Muito “método não encontrado” é só um `use` que falta.

## O limite: a regra do órfão

Só pode assinar quem é dono de **um dos lados**: da trait ou do tipo.

| Quero | Pode? |
| --- | --- |
| Minha trait no meu tipo | Sim |
| Minha trait em `Vec` | Sim |
| `Display` no meu tipo | Sim |
| `Display` em `Vec` | **Não**: nenhum dos dois é meu |

Sem isso, duas bibliotecas poderiam ensinar coisas opostas ao mesmo tipo. A saída é embrulhar o `Vec` num [newtype](/conceitos/newtype-em-rust).

> [!atencao] Traits pequenas viajam melhor
>
> Um contrato com doze métodos é difícil de assinar. Um com um ou dois serve para muita gente. As da biblioteca padrão são assim: `Display` pede um método, `Iterator` pede um, `Drop` pede um.
