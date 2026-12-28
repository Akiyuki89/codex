> [!definicao]
>
> No **typestate**, o **estado faz parte do tipo**. Um pedido aberto e um pedido pago são tipos diferentes. `enviar` só existe no pago, e então ninguém envia um pedido que não foi pago.

> [!analogia] A trava da montanha-russa
>
> O carrinho **não parte** com a trava aberta. Não é um aviso na parede pedindo atenção: o motor não liga. E, com o carrinho andando, a trava não abre. A ordem certa é a única que existe.

```animacao
trava-da-montanha-russa-rust
```

## O jeito comum, e o que ele deixa passar

```rust
struct Pedido {
    pago: bool,
}

impl Pedido {
    fn enviar(&self) -> Result<(), String> {
        if !self.pago {
            return Err("ainda não foi pago".into());
        }
        Ok(())
    }
}

println!("{:?}", Pedido { pago: false }.enviar());
```

```text
Err("ainda não foi pago")
```

Funciona, mas só se todo método lembrar de conferir. E o erro aparece com o programa **rodando**.

## Um tipo para cada etapa

```rust
struct Aberto;
struct Pago {
    recibo: String,
}

struct Pedido<Estado> {
    itens: Vec<String>,
    estado: Estado,
}

impl Pedido<Aberto> {
    fn novo() -> Self {
        Pedido {
            itens: Vec::new(),
            estado: Aberto,
        }
    }

    fn incluir(mut self, item: &str) -> Self {
        self.itens.push(item.to_string());
        self
    }

    fn pagar(self, recibo: &str) -> Pedido<Pago> {
        Pedido {
            itens: self.itens,
            estado: Pago {
                recibo: recibo.to_string(),
            },
        }
    }
}

impl Pedido<Pago> {
    fn enviar(self) {
        println!("enviando {:?}, recibo {}", self.itens, self.estado.recibo);
    }
}

impl<E> Pedido<E> {
    fn quantos(&self) -> usize {
        self.itens.len() // vale em qualquer estado
    }
}

let pedido = Pedido::novo().incluir("livro").incluir("caneta");
println!("{} itens", pedido.quantos());
pedido.pagar("R-77").enviar();
```

```text
2 itens
enviando ["livro", "caneta"], recibo R-77
```

Repare que o recibo **só existe** no estado `Pago`. Não é um `Option` que pode estar vazio.

## A ordem errada

```rust
struct Aberto;
struct Pago;
struct Pedido<Estado>(Estado);

impl Pedido<Aberto> {
    fn pagar(self) -> Pedido<Pago> {
        Pedido(Pago)
    }
}

impl Pedido<Pago> {
    fn enviar(self) {}
}

fn main() {
    Pedido(Aberto).pagar().enviar(); // certo
    Pedido(Aberto).enviar();
}
```

```text
error[E0599]: no method named `enviar` found for struct `Pedido<Aberto>` in the current scope
  --> src/main.rs:17:20
   |
 3 | struct Pedido<Estado>(Estado);
   | --------------------- method `enviar` not found for this struct
...
17 |     Pedido(Aberto).enviar();
   |                    ^^^^^^ method not found in `Pedido<Aberto>`
   |
   = note: the method was found for `Pedido<Pago>`
```

E pagar duas vezes também não passa. `pagar` recebe `self`, então [o pedido antigo foi embora](/conceitos/move-em-rust):

```rust
struct Aberto;
struct Pago;
struct Pedido<Estado>(Estado);

impl Pedido<Aberto> {
    fn pagar(self) -> Pedido<Pago> {
        Pedido(Pago)
    }
}

fn main() {
    let pedido = Pedido(Aberto);
    let _pago = pedido.pagar();
    let _outra_vez = pedido.pagar();
}
```

```text
error[E0382]: use of moved value: `pedido`
  --> src/main.rs:14:22
   |
12 |     let pedido = Pedido(Aberto);
   |         ------ move occurs because `pedido` has type `Pedido<Aberto>`, which does not implement the `Copy` trait
13 |     let _pago = pedido.pagar();
   |                        ------- `pedido` moved due to this method call
14 |     let _outra_vez = pedido.pagar();
   |                      ^^^^^^ value used here after move
```

É a [regra do dono](/conceitos/ownership) trabalhando para as regras do seu negócio.

## E o PhantomData

Se o estado não guarda dado nenhum, você verá este campo em outros códigos:

```rust
struct Porta<Estado> {
    numero: u32,
    _estado: PhantomData<Estado>,
}
```

O Rust exige que todo tipo declarado seja usado. `PhantomData` diz “uso, só que não guardo”, e ocupa zero bytes.

## Typestate ou enum?

| | Typestate | [Enum](/conceitos/enums-em-rust) |
| --- | --- | --- |
| Estado conhecido | Ao escrever o código | Ao rodar |
| Ordem errada | Não compila | `Err` ou `match` |
| Lista com vários estados | Não dá | Dá |
| Vem do banco | Precisa converter antes | Natural |

> [!sim] Boa hora
>
> Uma sequência curta e fixa, usada por muita gente: abrir, configurar e só então enviar. Conexões, transações, pinos de um chip.

> [!nao] Má hora
>
> Um pedido que é lido do banco e mostrado numa tela. O estado só se sabe ao ler, e um enum conta melhor essa história.

> [!atencao] Os dois juntos
>
> É comum ler do banco um enum e, dentro do `match`, criar o tipo do estado certo. Dali em diante, as funções recebem `Pedido<Pago>` e não perguntam mais nada.
