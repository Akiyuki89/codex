> [!definicao]
>
> Uma linguagem tem **memória segura** quando o programa não consegue ler ou escrever fora do que lhe pertence, nem usar um espaço que já devolveu. **C** e **C++** não garantem isso. **Rust**, Go, Java, Python e C# garantem, cada uma à sua maneira.

> [!analogia] O armário da academia
>
> Você devolveu a chave do 14, e ficou com uma **cópia** esquecida no bolso. A moça da recepção deu o 14 a outra pessoa. Semana que vem, você abre por hábito e pega a mochila errada. Em uma academia, há placas pedindo atenção. Em outra, a recepção só aceita a devolução se você entregar **todas** as cópias.

```animacao
armario-da-academia
```

## O erro, em C

```c armario.c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    char *meu = malloc(16);
    strcpy(meu, "minha mochila");
    free(meu);                       /* devolvi o espaço */

    char *outro = malloc(16);        /* o sistema dá o mesmo espaço a outro */
    strcpy(outro, "mochila alheia");

    printf("no meu armario: %s\n", meu);   /* usei a cópia da chave */
    return 0;
}
```

Compila. Roda. E imprime a coisa **errada**, sem reclamar:

```text saída
no meu armario: mochila alheia
```

O nome é ***use after free***, “usar depois de devolver”. Aqui, saiu um texto trocado. Em um navegador, quem controla o conteúdo do “outro” pode chegar a controlar o programa.

Há uma ferramenta que acusa, o AddressSanitizer, que já vimos em [noções de C](/conceitos/nocoes-de-c-e-memoria):

```text saída
ERROR: AddressSanitizer: heap-use-after-free
READ of size 2
#3 in main armario.c:13
#1 in main armario.c:8
#1 in main armario.c:6
```

Só que ela avisa **rodando**, e só se o teste passar por aquele caminho.

## O mesmo erro, em Rust

```rust armario.rs
fn main() {
    let meu = String::from("minha mochila");
    drop(meu); // devolvi o espaço

    let outro = String::from("mochila alheia");
    println!("no meu armario: {meu}");
    println!("{outro}");
}
```

```bash
rustc armario.rs
```

```text saída
error[E0382]: borrow of moved value: `meu`
 --> armario.rs:6:32
  |
2 |     let meu = String::from("minha mochila");
  |         --- move occurs because `meu` has type `String`, which does not implement the `Copy` trait
3 |     drop(meu); // devolvi o espaço
  |          --- value moved here
...
6 |     println!("no meu armario: {meu}");
  |                                ^^^ value borrowed here after move
  |
```

O programa **não chega a existir**. O compilador diz a linha em que você devolveu, a linha em que tentou usar e o motivo.

A regra que permite isso chama-se **posse** (*ownership*): cada valor tem **um** dono. Quando o dono entrega ou devolve, a variável antiga deixa de valer. Dá para **emprestar** (*borrow*), e o compilador confere que ninguém usa o empréstimo depois do fim.

## Passar do limite

Pedir o décimo item de uma lista de três, em C, lê o que estiver ao lado. Em Rust:

```rust lista.rs
fn main() {
    let notas = vec![8, 7, 9];
    let qual = std::env::args().count() + 8;
    println!("{:?}", notas.get(qual));
    println!("{}", notas[qual]);
}
```

```text saída
None
thread 'main' panicked at lista.rs:5:25:
index out of bounds: the len is 3 but the index is 9
```

Com `get`, a resposta é “não há” (`None`), e você decide. Com `[ ]`, o programa **para**. Parar é ruim, e muito melhor que seguir com dados do vizinho.

## As outras linguagens

| Linguagem | Como evita | Preço |
| --- | --- | --- |
| Python, Java, C#, Go, JavaScript | um coletor devolve a memória quando ninguém mais usa | pausas e mais memória |
| Rust | regras conferidas na compilação | curva de aprendizado |
| C, C++ | disciplina e ferramentas | o erro humano |

Se você escreve sites em Java, PHP ou Python, já está protegido **deste** tipo de falha. Quem precisa de Rust é quem escreveria em C: sistemas, navegadores, aparelhos, vídeo.

## Funciona fora do papel?

O Google contou, em novembro de 2025, que as falhas de memória caíram para **menos de 20%** das falhas do Android, pela primeira vez, depois de escrever o código **novo** em Rust e em outras linguagens seguras. Eles não reescreveram o antigo. A maioria das falhas mora em código recente, e trocar o que se escreve **daqui em diante** já muda a conta.

## O que Rust não resolve

- Mostrar o boletim da criança errada. É [permissão](/conceitos/testes-de-seguranca-automatizados).
- SQL montado por texto.
- Senha no código.
- O bloco `unsafe`, em que a pessoa assume o risco. Ele existe e deve ser pequeno e revisado.

## Preso ao C?

- [ ] AddressSanitizer nos testes
- [ ] [Fuzzing](/conceitos/fuzzing-jogar-lixo-ate-quebrar) no que lê arquivo ou rede
- [ ] Proteções do compilador ligadas
- [ ] Parte nova, ou a que lê dados de fora, em linguagem segura
- [ ] C++ moderno, com ponteiros inteligentes

> [!nao] Reescrever tudo
>
> Um código antigo, muito usado e testado, tem poucas falhas de memória sobrando. Reescrevê-lo cria falhas **novas**, de lógica. Comece pelo que é novo e pelo que lê dados de estranhos.

> [!atencao] Leia o erro até o fim
>
> As mensagens do compilador do Rust costumam trazer a solução. `rustc --explain E0382` abre uma explicação completa, com exemplo.
