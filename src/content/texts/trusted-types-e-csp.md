> [!definicao]
>
> **CSP** (*Content Security Policy*) é um cabeçalho do servidor que diz ao navegador **de onde** a página pode carregar e executar código. **Trusted Types** vai além: proíbe passar um **texto comum** para lugares perigosos como `innerHTML`.

> [!analogia] A lista na porta
>
> O segurança tem uma **lista de convidados**. Quem não está nela não entra, por mais convincente que seja. Mesmo que alguém pule o muro (uma falha no seu código), **lá dentro** há outro segurança conferindo crachás. São duas barreiras, e a segunda existe para o dia em que a primeira falhar.

```animacao
lista-de-convidados-js
```

## A lista em ação

```html pagina.html
<script src="/meu.js"></script>
<script>
  console.log('código no meio do HTML')
</script>
<script nonce="a1b2c3">
  console.log('código com a senha do dia')
</script>
```

Com o servidor mandando `Content-Security-Policy: script-src 'self' 'nonce-a1b2c3'`:

```text saída
meu arquivo
[erro] Executing inline script violates the following Content Security Policy directive 'script-src 'self' 'no
código com a senha do dia
```

O arquivo do próprio site rodou, e o trecho com a **senha do dia** também. O outro foi recusado. Se alguém conseguisse enfiar um `<script>` na sua página, cairia no mesmo lugar, porque não sabe o `nonce`.

O `nonce` precisa ser **sorteado a cada resposta**. Aqui é fixo só para o exemplo.

## Trusted Types

```html tipos.html
<p id="p"></p>
<script nonce="a1b2c3">
  try {
    p.innerHTML = 'sorvete <b>de uva</b>'
  } catch (erro) {
    console.log(erro.name)
  }

  const politica = trustedTypes.createPolicy('limpeza', {
    createHTML: (texto) => texto.replaceAll('<', '&lt;'),
  })
  p.innerHTML = politica.createHTML('sorvete <b>de uva</b>')
  console.log(p.textContent)
</script>
```

Com `require-trusted-types-for 'script'` no cabeçalho:

```text saída
TypeError
sorvete <b>de uva</b>
```

A atribuição direta virou **erro**. Só passa o que saiu de uma **política**, e assim há um lugar só para revisar. Em um projeto de verdade, `createHTML` chamaria a DOMPurify.

## Começar sem quebrar o site

1. Envie primeiro `Content-Security-Policy-Report-Only`: ele **avisa** e não bloqueia.
2. Leia os avisos por alguns dias.
3. Mude os `onclick="…"` para `addEventListener`.
4. Troque para o cabeçalho de verdade.

| Diretiva | Controla |
| --- | --- |
| `default-src` | O que não foi dito nas outras |
| `script-src` | Scripts |
| `connect-src` | `fetch`, WebSocket |
| `img-src`, `style-src` | Imagens e estilos |
| `frame-ancestors` | Quem pode pôr o seu site em um iframe |

> [!atencao] unsafe-inline desliga a proteção
>
> Ao ver um erro de CSP, a internet sugere acrescentar `'unsafe-inline'`. Funciona porque **abre a porta** para qualquer código no HTML. Use `nonce` ou mova o código para um arquivo.
