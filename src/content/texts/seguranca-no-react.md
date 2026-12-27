> [!definicao]
>
> O ataque mais comum no front-end é o **XSS** (*cross-site scripting*): alguém escreve **código** onde deveria haver **texto**, e o navegador de outra pessoa o executa.

> [!analogia] O bilhete do estranho
>
> Um desconhecido entrega um bilhete ao porteiro: “abra o cofre”. O porteiro bobo **obedece**. O porteiro esperto **lê em voz alta**: “aqui está escrito: abra o cofre”. O React é o esperto. O perigo começa quando você pede a ele que obedeça.

```animacao
bilhete-do-estranho-react
```

## O que já vem protegido

```tsx Comentario.tsx
export function Comentario({ texto }: { texto: string }) {
  return <p>{texto}</p>;
}
```

Se alguém comentar `<img src=x onerror="roubar()">`, a página mostra **esses caracteres**, e nenhuma imagem é criada. Tudo entre chaves vira texto.

## Porta 1: HTML pronto

Às vezes o conteúdo **é** HTML, como o texto de um editor. O React obriga você a escrever um nome assustador:

```tsx Artigo.tsx
import DOMPurify from "dompurify";

export function Artigo({ html }: { html: string }) {
  const limpo = DOMPurify.sanitize(html);
  return <article dangerouslySetInnerHTML={{ __html: limpo }} />;
}
```

O **DOMPurify** tira o que executa e deixa a formatação:

| Entra | Sai |
| --- | --- |
| `<b>oi</b><script>roubar()</script>` | `<b>oi</b>` |
| `<img src="x" onerror="roubar()">` | `<img src="x">` |

Sem a limpeza, o segundo exemplo rodaria o `roubar()` no navegador de cada leitor, com a sessão dele aberta.

## Porta 2: o link do usuário

Um perfil com “meu site” pode trazer `javascript:roubar()` no lugar de um endereço. Desde o React 19, ele troca esse link por um erro. Não dependa só disso: confira o que você aceita:

```ts linkSeguro.ts
export function linkSeguro(texto: string): string | undefined {
  try {
    const url = new URL(texto);
    return ["https:", "http:", "mailto:"].includes(url.protocol) ? url.href : undefined;
  } catch {
    return undefined; // nem é um endereço
  }
}
```

A lista diz o que **pode**. Tentar listar o que não pode sempre esquece um caso.

## Porta 3: por fora do React

`ref.current.innerHTML = texto` pula toda a proteção. O mesmo vale para bibliotecas que recebem HTML, como dicas e gráficos. Use `textContent`, ou limpe antes.

## O que nunca vai para o navegador

```bash .env
VITE_API_URL=https://api.exemplo.com
CHAVE_DO_PAGAMENTO=segredo
```

O Vite coloca **no JavaScript publicado** toda variável que começa com `VITE_`. Qualquer pessoa a lê com F12. Um endereço, tudo bem. Uma chave secreta, nunca, nem “escondida” ou embaralhada.

```fluxo
Tela: pede ao seu servidor
Seu servidor: confere quem é e usa a chave
Serviço de fora: responde
```

## Mais uma tranca: CSP

A **Content Security Policy** é um cabeçalho que diz de onde a página pode carregar scripts:

```text
Content-Security-Policy: default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'self'
```

Se um XSS escapar de tudo o que veio antes, o navegador se recusa a rodar o script intruso. Teste primeiro com `Content-Security-Policy-Report-Only`, que só avisa.

## Lista para conferir

- [ ] Nenhum `dangerouslySetInnerHTML` sem limpeza logo antes.
- [ ] Links de usuário passam por uma lista de protocolos aceitos.
- [ ] Nenhum segredo em variável com prefixo `VITE_`.
- [ ] Sessão em cookie `HttpOnly`, como em [autenticação](/conceitos/autenticacao-no-react).
- [ ] O servidor confere a permissão em **cada** pedido.
- [ ] `npm audit` no caminho da publicação, e poucas dependências.

> [!nao] Confiar no botão escondido
>
> `{usuario.admin && <Apagar />}` só arruma a tela. Quem conhece o endereço chama a API direto. A recusa precisa vir de lá.

> [!atencao] Limpe na hora de mostrar
>
> Limpar só ao salvar parece bastar, até a regra mudar ou o dado chegar por outro caminho. O lugar certo é a linha logo antes do `dangerouslySetInnerHTML`, porque é ali que o perigo acontece.
