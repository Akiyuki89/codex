> [!definicao]
>
> **Ownership** (posse) é a regra central do Rust: cada valor na memória tem **um dono**, e só um. Quando o dono sai de cena, o valor é apagado e a memória volta para o sistema.

> [!analogia] O livro com ficha de dono
>
> Na nossa biblioteca, cada livro tem uma **ficha** com um nome só. Quem está na ficha responde pelo livro. Quando essa pessoa vai embora, ela **devolve** o livro na saída, sempre, sem ninguém pedir. Assim, nenhum livro fica perdido e nenhum é devolvido duas vezes.

```animacao
ficha-do-dono-rust
```

## As três regras

1. Cada valor tem um **dono**.
2. Só existe **um dono por vez**.
3. Quando o dono sai de **escopo**, o valor é liberado.

**Escopo** é o trecho em que a variável existe: em geral, da criação até a chave `}` que fecha o bloco.

## Ver acontecendo

Este programa cria um tipo que avisa quando é jogado fora. Não ligue para o começo; olhe a `main`:

```rust src/main.rs
struct Livro(&'static str);

impl Drop for Livro {
    fn drop(&mut self) {
        println!("  devolvido: {}", self.0);
    }
}

fn main() {
    let _a = Livro("Dom Casmurro");
    println!("entrou o primeiro");
    {
        let _b = Livro("Vidas Secas");
        println!("entrou o segundo");
    } // _b sai de escopo aqui
    println!("fim da main");
} // _a sai de escopo aqui
```

```text
entrou o primeiro
entrou o segundo
  devolvido: Vidas Secas
fim da main
  devolvido: Dom Casmurro
```

Ninguém escreveu “devolva”. O compilador colocou a devolução no lugar certo: na chave que fecha o escopo de cada dono. Esse gesto automático se chama [drop](/conceitos/drop-em-rust).

## O que isso resolve

| Erro clássico | O que é | Por que não acontece aqui |
| --- | --- | --- |
| Vazamento | Esquecer de devolver | A devolução é automática |
| Devolver duas vezes | Duas partes do código liberam o mesmo pedaço | Só há um dono |
| Usar depois de devolver | Ler memória que já é de outro | O compilador recusa o programa |

Em C, os três compilam. Aqui, os dois últimos **nem passam** da compilação.

## Onde ficam os dados

Uma `String` tem duas partes. Na mão do dono fica uma **etiqueta**: endereço, tamanho e capacidade. O texto fica numa área maior, chamada *heap*. É a parte do heap que precisa ser devolvida, e é o dono da etiqueta que cuida disso.

```rust
let titulo = String::from("Vidas Secas");
println!("etiqueta: {} bytes", size_of::<String>());
println!("texto: {} bytes", titulo.len());
```

```text
etiqueta: 24 bytes
texto: 11 bytes
```

Os detalhes estão em [pilha e heap](/conceitos/pilha-e-heap-em-rust).

## As perguntas que vêm agora

- Dar o valor para outra variável **troca o dono**? Sim: é o [move](/conceitos/move-em-rust).
- E se eu precisar de dois iguais? Faça uma [cópia](/conceitos/copy-e-clone).
- E se eu só quiser **ler**, sem virar dono? Peça [emprestado](/conceitos/emprestimos-em-rust).

> [!atencao] Vazar não é impossível
>
> Rust impede usar memória errada, e não garante que você nunca **acumule** memória. Uma lista que só cresce continua sendo sua, e continua ocupando espaço. Dois valores que se seguram um ao outro também: veja [Rc e Weak](/conceitos/rc-e-weak).
