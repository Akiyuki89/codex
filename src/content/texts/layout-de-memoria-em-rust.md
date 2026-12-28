> [!definicao]
>
> O **layout** é como um tipo se arruma na memória: quantos bytes ocupa, em que ordem ficam os campos e onde sobra espaço. O Rust cuida disso, e em geral você só precisa saber olhar.

> [!analogia] Arrumar a mala
>
> Pôr o sapato, uma meia, outro sapato e outra meia deixa **buracos**. Pôr os dois sapatos juntos e as meias no canto cabe em uma mala menor. As mesmas coisas, outra ordem. O compilador arruma a sua mala.

```animacao
arrumar-a-mala-rust
```

## O alinhamento

O processador lê melhor um número de 8 bytes que começa num endereço múltiplo de 8. Esse múltiplo é o **alinhamento**. Se antes dele vem um campo de 1 byte, sobram 7 vazios: é o ***padding***.

```rust
#[allow(dead_code)]
struct Rust {
    ativo: bool,
    saldo: u64,
    nivel: u8,
}

#[allow(dead_code)]
#[repr(C)] // mantém a ordem escrita, como em C
struct ComoEmC {
    ativo: bool,
    saldo: u64,
    nivel: u8,
}

println!("Rust    {} bytes", size_of::<Rust>());
println!("ComoEmC {} bytes", size_of::<ComoEmC>());
println!("alinhamento de u64: {}", align_of::<u64>());
```

```text
Rust    16 bytes
ComoEmC 24 bytes
alinhamento de u64: 8
```

São 10 bytes de dados. Na ordem escrita, viram 24. O Rust pôs `saldo` primeiro e os dois pequenos no fim: 16.

Repare: o tamanho é sempre **múltiplo do maior alinhamento**, para os itens de um `Vec` ficarem em fila sem sair do lugar.

> [!nao] Contar com a ordem
>
> Sem `repr(C)`, a ordem dos campos na memória **não é garantida** e pode mudar entre versões. Use `repr(C)` ao trocar structs com [outra linguagem](/conceitos/ffi-em-rust).

## O tamanho de um enum

Ele precisa caber na **maior** variante e ainda dizer qual é:

```rust
#[allow(dead_code)]
enum Mensagem {
    Sair,
    Mover(i32, i32),
    Foto([u8; 1024]),
}

#[allow(dead_code)]
enum MensagemLeve {
    Sair,
    Mover(i32, i32),
    Foto(Box<[u8; 1024]>),
}

println!("Mensagem     {}", size_of::<Mensagem>());
println!("MensagemLeve {}", size_of::<MensagemLeve>());
```

```text
Mensagem     1028
MensagemLeve 16
```

Mil `Sair` numa lista ocupariam 1 MB. Se uma variante é muito maior que as outras, ponha-a num `Box`. O Clippy avisa: `large_enum_variant`.

## Option que não ocupa nada

```rust
println!("&u8          {}", size_of::<&u8>());
println!("Option<&u8>  {}", size_of::<Option<&u8>>());
println!("Box<u8>      {}", size_of::<Box<u8>>());
println!("Option<Box>  {}", size_of::<Option<Box<u8>>>());
println!("u32          {}", size_of::<u32>());
println!("Option<u32>  {}", size_of::<Option<u32>>());
println!("Option<char> {}", size_of::<Option<char>>());
```

```text
&u8          8
Option<&u8>  8
Box<u8>      8
Option<Box>  8
u32          4
Option<u32>  8
Option<char> 4
```

Uma referência **nunca é zero**. Então o Rust usa o zero para dizer `None`, sem gastar um byte. O nome é **niche**, “nicho”. No `u32`, todo valor é válido, não sobra nicho, e a marca precisa de espaço. No `char`, sobram.

Para números que nunca são zero, há `NonZeroU32`, que devolve o nicho.

## Referências gordas

```rust
println!("&u8     {}", size_of::<&u8>());
println!("&[u8]   {}", size_of::<&[u8]>());
println!("&str    {}", size_of::<&str>());
println!("&dyn    {}", size_of::<&dyn std::fmt::Debug>());
```

```text
&u8     8
&[u8]   16
&str    16
&dyn    16
```

Uma [fatia](/conceitos/slices-em-rust) leva o endereço **e o tamanho**. Um [`dyn`](/conceitos/trait-objects) leva o endereço e a tabela de métodos.

## Quando se preocupar

> [!sim] Milhões de itens
>
> Economizar 8 bytes em 10 milhões de itens são 80 MB. E, com itens menores, cabem mais de cada vez na memória rápida do processador.

> [!nao] Uma struct de configuração
>
> Existe uma só. Ordene os campos para quem lê.

> [!atencao] Um teste que trava o tamanho
>
> Se o tamanho de um tipo importa, deixe escrito: `const _: () = assert!(size_of::<Item>() <= 32);`. A conferência acontece na compilação. Quem puser um campo a mais descobre na hora.
