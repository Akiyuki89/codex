> [!definicao]
>
> Há **XSS** quando um site mostra texto vindo de fora **sem transformá-lo em texto**. O navegador da outra pessoa recebe aquilo como parte da página e pode executar. No catálogo é o **CWE-79**, primeiro lugar da lista de 2026.

> [!analogia] O recorte colado no jornal da escola
>
> Alguém recorta uma notícia, cola no meio da página e devolve o jornal à pilha. Quem lê vê o papel, o nome da escola no topo e acredita. O jornal não mentiu. Deixou colar.

```animacao
recorte-no-jornal
```

## Ver acontecer com um negrito

O portal tem um mural. Caio escreve um recado com uma marca de negrito:

```py mural.py
import html

recado = "Treino às <b>14h</b> & levem água"

print("colado: ", f"<p>{recado}</p>")
print("escapado:", f"<p>{html.escape(recado)}</p>")
```

O resultado:

```text saída
colado:  <p>Treino às <b>14h</b> & levem água</p>
escapado: <p>Treino às &lt;b&gt;14h&lt;/b&gt; &amp; levem água</p>
```

Na primeira forma, o negrito **funciona**. Parece simpático. Só que o navegador obedeceu a uma marca escrita por um aluno. Se obedece ao negrito, obedece também a marcas que rodam programas. Na segunda, a tela mostra os sinais `<b>` como foram digitados: o texto continuou texto.

## Três jeitos de chegar lá

| Tipo | Onde o texto mora | Quem é atingido |
| --- | --- | --- |
| **Armazenado** | no banco: recado, nome, comentário | todos que abrem a página |
| **Refletido** | no próprio pedido: uma busca que repete o termo | quem abre um link preparado |
| **No DOM** | só no navegador, por um JavaScript da página | idem, sem passar pelo servidor |

O terceiro não aparece no registro do servidor. A causa está no código que roda na tela.

## O estrago

O código estranho roda **como se fosse o site**. Pode ler o que está na tela, fazer pedidos em nome da pessoa e trocar o formulário de lugar. `HttpOnly` impede que leia o cookie da sessão, e não impede que **use** a sessão ali mesmo.

## O escape depende do lugar

| O texto vai para | Como tratar |
| --- | --- |
| dentro de uma marca: `<p>AQUI</p>` | escapar HTML |
| valor de atributo: `title="AQUI"` | escapar HTML, **sempre entre aspas** |
| endereço: `href="AQUI"` | conferir que começa com `https:` ou `/`, e escapar |
| dentro de `<script>` | evitar; passar por um bloco JSON ou atributo `data-` |
| estilo, nome de evento (`onclick`) | não colocar |

React, Vue, Angular, Jinja com escape ligado e semelhantes tratam os dois primeiros sozinhos. O problema mora nas **saídas de emergência**: `dangerouslySetInnerHTML`, `v-html`, `|safe`, `innerHTML`.

```js
// texto vira marca: evite
aviso.innerHTML = recado;

// texto continua texto
aviso.textContent = recado;
```

## Quando a pessoa pode formatar

Um editor com negrito e listas precisa aceitar HTML. Aí a ferramenta é um **sanitizador** com lista do que é permitido, como o DOMPurify, rodando **na hora de mostrar**. Não escreva o seu com expressão regular. HTML tem cantos demais.

## A segunda barreira

A [CSP](/conceitos/cabecalhos-de-seguranca) diz ao navegador de onde pode vir código. Uma política sem `unsafe-inline` transforma muito XSS em uma linha de aviso:

```text
Content-Security-Policy: script-src 'self'; object-src 'none'; base-uri 'none'
```

**Trusted Types** vai além: o navegador recusa texto comum em lugares como `innerHTML`. Desde 2026 os principais navegadores oferecem o recurso.

As duas barreiras **não** substituem o escape. Elas compram tempo quando ele falhar.

## Reconhecer

- relatórios de CSP apontando código em página que não tem;
- `<` ou `%3C` em campos que só recebem nome;
- pedidos partindo da sessão da pessoa que ela não fez;
- no código, buscas por `innerHTML`, `v-html` e `|safe`.

```text pedidos.log
10.20.1.8 GET /busca?q=horario+de+prova 200
10.20.7.90 GET /busca?q=%3Cb%3Eoi%3C%2Fb%3E 200
10.20.1.12 GET /busca?q=reuniao 200
```

```bash
grep -ciE '%3c|<' pedidos.log && grep -iE '%3c|<' pedidos.log
```

```text saída
1
10.20.7.90 GET /busca?q=%3Cb%3Eoi%3C%2Fb%3E 200
```

Uma marca de negrito na busca costuma ser alguém **testando** se o site a obedece. É a hora de olhar aquela página.

- [ ] Escape automático ligado no gerador de páginas.
- [ ] Saídas de emergência listadas e justificadas.
- [ ] Teste automático com `<b>oi</b>` em cada campo mostrado.
- [ ] CSP em modo de aviso, depois valendo.
- [ ] Cookie de sessão com `HttpOnly`.

> [!nao] Só o negrito
>
> Nenhum exemplo daqui executa código na página. Os laboratórios de XSS da PortSwigger trazem alvos próprios para quem quer treinar o teste.

> [!atencao] O nome de teste
>
> Cadastre no ambiente de teste um aluno chamado `<b>Zé</b>`. Se em alguma tela o nome aparecer em negrito, você encontrou a página.

## Fontes

- [OWASP: prevenir XSS](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)
- [MDN: Trusted Types](https://developer.mozilla.org/en-US/docs/Web/API/Trusted_Types_API)
