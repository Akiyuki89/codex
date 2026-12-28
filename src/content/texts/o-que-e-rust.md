> [!definicao]
>
> **Rust** é uma linguagem de programação **compilada**: um tradutor, o **compilador**, transforma o seu texto em um programa que o computador executa direto. O que a torna especial é que esse tradutor também é um **conferente**: ele recusa programas que mexeriam na memória do jeito errado.

> [!analogia] A biblioteca com um exemplar de cada livro
>
> Imagine uma biblioteca onde cada livro é único. Se duas pessoas rabiscam o mesmo livro ao mesmo tempo, dá briga. Se alguém joga o livro fora enquanto outro lê, dá briga maior. Nesta biblioteca, um **bibliotecário exigente** confere cada empréstimo **antes** de abrir as portas. O livro é um dado na memória. O bibliotecário é o compilador. Esta imagem vai com você até o fim da trilha.

```animacao
biblioteca-exigente-rust
```

## O problema que ela resolve

Um programa guarda dados na memória e precisa devolvê-la quando termina de usar. As linguagens escolheram caminhos diferentes:

| Caminho | Quem cuida da memória | Preço |
| --- | --- | --- |
| C e C++ | Você, na mão | Esquecer ou devolver duas vezes vira falha e brecha de segurança |
| Java, Go, Python, JavaScript | Um **coletor de lixo**, que limpa enquanto o programa roda | Um ajudante que gasta memória e processador |
| **Rust** | Regras conferidas **na compilação** | Você precisa aprender as regras |

As regras têm nome: [ownership](/conceitos/ownership), a ideia de que **cada dado tem um dono**. É o assunto mais importante da trilha, e ganha um módulo inteiro, sem pressa.

## Como é a cara dela

```rust src/main.rs
fn main() {
    let livros = ["Dom Casmurro", "Vidas Secas", "O Cortiço"];

    for livro in livros {
        println!("Na estante: {livro}");
    }
}
```

```text
Na estante: Dom Casmurro
Na estante: Vidas Secas
Na estante: O Cortiço
```

Leia assim: “crie uma lista de livros e, para cada livro, mostre uma linha”. Não se preocupe em decorar. Tudo isso volta, uma peça de cada vez.

## Onde ela é usada

- **Sistemas operacionais:** há código em Rust no Linux, no Android e no Windows.
- **Navegadores:** partes do Firefox são em Rust, projeto da mesma Mozilla que apoiou a linguagem no começo.
- **Ferramentas de terminal:** `ripgrep` (busca em arquivos) e `uv` (pacotes do Python) são exemplos conhecidos.
- **Servidores:** APIs e proxies que precisam de resposta rápida e memória previsível.
- **WebAssembly:** código que roda [dentro do navegador](/conceitos/rust-no-webassembly).

## Quando escolher

> [!sim] Bom para
>
> Programas que precisam de velocidade, pouca memória e poucas surpresas: servidores, ferramentas de terminal, jogos, dispositivos pequenos, partes pesadas de outro sistema.

> [!nao] Pense duas vezes
>
> Um roteiro de vinte linhas para renomear arquivos sai mais rápido em Python ou Bash. E uma equipe que nunca viu Rust precisa de tempo para aprender antes do prazo.

## O que esperar do aprendizado

No começo, o compilador vai reclamar bastante. Não é sinal de que você vai mal: ele está mostrando hoje um erro que, em outra linguagem, apareceria de madrugada, com o sistema no ar. E ele explica o motivo, como você verá em [erros do compilador](/conceitos/erros-do-compilador-rust).

> [!atencao] Seguro não quer dizer sem erros
>
> Rust barra erros **de memória** e de dados disputados por duas tarefas. Se você escrever um desconto de 100% onde queria 10%, ele compila sem reclamar. Para isso existem os [testes](/conceitos/testes-unitarios-em-rust).
