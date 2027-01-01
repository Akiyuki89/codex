> [!definicao]
>
> Um **programa** é uma lista de ordens, lida de cima para baixo. A primeira ordem que todo mundo aprende é `console.log`, que **mostra alguma coisa** para quem está programando.

> [!analogia] O primeiro dia da Bia
>
> No primeiro dia, ninguém pede à Bia um sundae de três andares. Pedem que ela diga "**bom dia**" em voz alta, só para saber se o microfone funciona. O `console.log` é esse teste: se a frase apareceu, o resto pode começar.

```animacao
primeiro-bom-dia-js
```

## Jeito 1: o console do navegador

1. Abra qualquer página no navegador.
2. Aperte **F12** (no Mac, **Cmd + Option + J** no Chrome).
3. Clique na aba **Console**.
4. Digite a linha abaixo e aperte Enter.

```js
console.log('Bom dia, sorveteria!')
```

A frase aparece logo embaixo. Você acabou de programar.

> [!nao] O undefined que aparece depois
>
> O console também mostra o que a ordem **devolveu**. Como `console.log` só fala e não devolve nada, aparece `undefined`. Não é erro.

## Jeito 2: dentro de uma página

Crie um arquivo `ola.html`, escreva isto e abra com dois cliques:

```html ola.html
<!doctype html>
<h1>Sorveteria da Bia</h1>
<script>
  console.log('A página abriu!')
  document.querySelector('h1').textContent = 'Estamos abertos'
  console.log('Título agora:', document.querySelector('h1').textContent)
</script>
```

O resultado:

```text saída
A página abriu!
Título agora: Estamos abertos
```

A primeira ordem fala no console. A segunda **muda a página** na frente do visitante.

## Jeito 3: com o Node.js

Instale o Node.js pelo site oficial, `nodejs.org`, na versão marcada como LTS. Confira no terminal:

```bash
node --version
```

Crie o arquivo `caixa.js`:

```js caixa.js
console.log('Abrindo o caixa...')

const casquinha = 8
const cobertura = 2

console.log('Total:', casquinha + cobertura, 'reais')
console.log('Volte sempre!')
```

E rode, no terminal, dentro da mesma pasta:

```bash
node caixa.js
```

```text saída
Abrindo o caixa...
Total: 10 reais
Volte sempre!
```

Repare na ordem: as linhas saíram **de cima para baixo**, como em uma lista de tarefas.

## Errou uma letra? Leia a mensagem

Todo mundo erra. Troque uma letra de propósito para perder o medo:

```js errado.js
console.log('Abrindo...')
consol.log('Total: 10')
```

O resultado:

```text saída
Abrindo...
errado.js:2
consol.log('Total: 10')
^
ReferenceError: consol is not defined
```

Leia de cima para baixo: o **arquivo e a linha** (`errado.js:2`), o trecho com a setinha e o motivo. "consol is not defined" quer dizer "não conheço nada chamado consol". Faltou um `e`.

| Situação | Jeito indicado |
| --- | --- |
| Testar uma ideia de uma linha | Console do navegador |
| Mexer em uma página | Tag `script` ou arquivo ligado a ela |
| Fazer contas, arquivos, servidores | Node.js |

> [!atencao] Não cole código que você não entende no console
>
> Golpistas pedem isso em redes sociais. O console age como se fosse **você**, com a sua conta aberta. Só cole o que você mesmo escreveu ou compreendeu.
