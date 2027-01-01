> [!definicao]
>
> Um **segredo** é uma senha, uma chave ou um token que dá acesso a algo. Deixado no código, ele fica no histórico do Git, em cada cópia do repositório. O SonarQube tem um conjunto de regras que reconhece o **formato** dessas chaves.

> [!analogia] A chave embaixo do tapete
>
> Deixar a chave debaixo do tapete é prático, e **todo mundo olha ali primeiro**. Tirar a chave do tapete no dia seguinte não resolve: alguém pode ter feito uma **cópia**. Só há um conserto de verdade, e é **trocar a fechadura**.

```animacao
chave-no-tapete-sonar
```

## Por que o formato denuncia

Muitas chaves têm um começo fixo e um tamanho certo, para o próprio fornecedor reconhecê-las. Isso ajuda quem procura, seja para proteger, seja para abusar. Programas vasculham repositórios públicos o dia inteiro, e uma chave exposta é usada em **minutos**.

## Veja

Este arquivo tem um token do GitHub inventado, no formato de um verdadeiro, e duas senhas. O texto foi cortado aqui, mas o arquivo analisado tinha o token completo:

```js
export const tokenDoGithub = '<40 letras e números, com o começo fixo do GitHub>'
export const password = 'oficina2026'
export const senhaDoBanco = 'oficina2026'
```

```text o que o servidor achou
src/nuvem.js:1  secrets:S6689  SECURITY BLOCKER
    Make sure this GitHub token gets revoked, changed, and removed from the code.
src/nuvem.js:2  javascript:S2068  SECURITY MEDIUM
    Review this potentially hard-coded password.
```

O formato conhecido é reconhecido pelo conjunto **secrets**. A senha comum não tem formato, e quem a pega é outra regra, que desconfia do **nome** da variável.

Agora olhe a terceira linha: a **mesma** senha, guardada em `senhaDoBanco`, passou em silêncio. A regra conhece nomes em inglês, como `password` e `passwd`. Quem programa em português precisa saber disso. Em linguagens com esse ajuste, dá para acrescentar `senha` à lista de palavras da regra, no seu perfil.

## O conserto, na ordem

**Uma chave foi parar no Git**

```fluxo
Troque a chave no fornecedor, agora
Procure no histórico de uso do fornecedor se alguém a usou
Passe o valor para uma variável de ambiente ou um cofre
Só então limpe o histórico do repositório, se fizer sentido
Ponha uma barreira antes do commit
```

O erro comum é começar pelo quarto passo. Limpar o histórico dá trabalho, e a chave continua valendo enquanto isso.

## No código, o lugar certo

```js src/config.js
export const senhaDoBanco = process.env.SENHA_DO_BANCO
if (!senhaDoBanco) throw new Error('Falta a variável SENHA_DO_BANCO')
```

O programa para com uma mensagem clara quando falta a variável, em vez de falhar de um jeito estranho mais tarde.

## O que ele não pega

```ramos
Esta senha seria encontrada?
Chave de um fornecedor conhecido -> Quase sempre
const password = "..." -> Costuma ser
const senha = "..." -> Não, com a regra de fábrica
const x = "..." -> Não: nem formato, nem nome suspeito
Em um commit antigo, já apagada do arquivo -> Não: ele lê os arquivos de hoje
Em uma imagem ou PDF -> Não
```

Para varrer o **histórico** inteiro existem ferramentas próprias, como o gitleaks. Veja [barrar segredos antes do commit](/conceitos/barrar-segredos-antes-do-commit).

> [!nao] Exemplo também conta
>
> "É só a senha de teste" vira a senha de verdade com uma frequência assustadora. Use um valor obviamente falso, como `troque-me`, e leia o real do ambiente.

> [!atencao] Troque a fechadura
>
> Tirar a chave do tapete não desfaz a cópia. Achou um segredo no Git: troque primeiro, limpe depois.
