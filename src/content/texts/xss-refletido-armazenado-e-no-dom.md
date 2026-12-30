> [!definicao]
>
> No **XSS**, um texto de fora vira **código da página**. Os três tipos dizem **por onde** ele passou: pela resposta do servidor (refletido), pelo banco (armazenado) ou só pelo JavaScript do navegador (DOM).

> [!analogia] O eco, a pichação e o espelho
>
> O eco repete para quem gritou, e some. A pichação fica na parede, e cada pessoa que passa lê. O espelho nem sai do quarto: a imagem se forma ali, e quem está na rua jura que não aconteceu nada.

```animacao
eco-pichacao-e-espelho
```

## Onde cada um mora

| Tipo | Caminho | Quem é atingido | No registro do servidor |
| --- | --- | --- | --- |
| refletido | endereço → resposta | quem abrir aquele endereço | aparece |
| armazenado | formulário → banco → página | **todos** que virem | só na gravação |
| no DOM | endereço → JavaScript → página | quem abrir | às vezes **não aparece** |

O armazenado costuma ser o mais grave. Não depende de ninguém clicar em nada, e o alvo pode ser justamente quem tem mais poder: a secretaria, abrindo a lista de recados.

## Os três com um negrito

O teste inofensivo é mandar `<b>oi</b>`. Se a palavra aparecer **em negrito**, a página obedeceu ao texto. Se aparecer com os sinais, foi tratada como dado. Isso já prova o defeito.

```py tres.py
recados = []

def busca(termo):                                   # refletido
    return f"<p>Você buscou: {termo}</p>"

def gravar(texto):                                  # armazenado, passo 1
    recados.append(texto)

def mural():                                        # armazenado, passo 2
    return "".join(f"<li>{r}</li>" for r in recados)

teste = "<b>oi</b>"
gravar(teste)
print("refletido :", busca(teste))
print("armazenado:", mural())
print("dias depois, para outra pessoa:", mural())
```

O resultado:

```text saída
refletido : <p>Você buscou: <b>oi</b></p>
armazenado: <li><b>oi</b></li>
dias depois, para outra pessoa: <li><b>oi</b></li>
```

Na última linha, ninguém enviou nada. O texto estava esperando.

O terceiro tipo acontece no navegador:

```js
// não faça isto
aviso.innerHTML = "Olá, " + new URLSearchParams(location.hash.slice(1)).get("nome");
```

O que vem depois do `#` **não é enviado ao servidor**. O WAF não vê, o registro não guarda, e a página muda mesmo assim. O conserto cabe em uma palavra: `textContent`.

## Procurar por pares

Todo XSS no DOM liga uma **fonte** a um **destino**:

| Fontes comuns | Destinos perigosos |
| --- | --- |
| `location`, `document.referrer` | `innerHTML`, `outerHTML`, `insertAdjacentHTML` |
| mensagens de `postMessage` | `document.write` |
| `localStorage` | `eval`, `setTimeout` com texto |
| resposta de uma API | atributo `href` ou `src` montado |

Um buscador simples já separa o que merece leitura:

```py procura.py
import re
from pathlib import Path

DESTINO = re.compile(r"\.(innerHTML|outerHTML)\s*\+?=|insertAdjacentHTML\(|document\.write|dangerouslySetInnerHTML|v-html|\beval\(")
FIXO = re.compile(r'(innerHTML|outerHTML)\s*=\s*(""|\'\')\s*;')
for arq in sorted(Path("telas").iterdir()):
    for n, linha in enumerate(arq.read_text().splitlines(), 1):
        if DESTINO.search(linha) and not FIXO.search(linha):
            print(f"{arq}:{n}: {linha.strip()}")
```

O resultado:

```text saída
telas/aviso.js:3: caixa.innerHTML = "<i>" + nome + "</i>";
telas/recado.jsx:2: export const Rico = ({ r }) => <li dangerouslySetInnerHTML={{ __html: r.texto }} />;
```

React, Vue e Angular tratam texto como texto **por padrão**. As falhas moram nas saídas de emergência deles, como `dangerouslySetInnerHTML` e `v-html`. São fáceis de contar. Conte.

## O que se perde

Um script na página age **como a pessoa**: lê o que ela lê, clica no que ela pode clicar. O cookie `HttpOnly` impede levar a sessão embora, o que ajuda. Só que não impede usar a sessão **ali mesmo**. Por isso “o cookie está protegido” não encerra o assunto.

## Perceber

- gravação com `<` em campo que nunca teria, como nome ou telefone;
- relatos de [CSP](/conceitos/content-security-policy) vindos de uma página que ninguém mexeu;
- a mesma conta administrativa mudando configurações logo depois de abrir a lista de recados;
- pedidos do navegador para um endereço que o site nunca usou.

Os dois últimos são de **comportamento**, e servem até para o tipo que não passa pelo servidor.

## O roteiro em casa

- [ ] Um campo por vez, com `<b>oi</b>` e um nome com `&`.
- [ ] Ver o resultado em **todas** as telas onde o dado aparece: lista, detalhe, impressão, e-mail, painel interno.
- [ ] Ler os destinos encontrados pelo buscador.
- [ ] Anotar qual dos três tipos é. O conserto muda de lugar.

Os [laboratórios de XSS](https://portswigger.net/web-security/cross-site-scripting) da Web Security Academy cobrem os três, em alvos próprios. Depois, vá para o [conserto](/conceitos/consertar-xss-escapar-sanear-e-csp).

> [!nao] Só negrito
>
> O exemplo usa uma marca de formatação sem efeito. Basta para provar a falha em um relatório.

> [!atencao] O painel interno
>
> Quase todo mundo testa a página pública e esquece a tela onde a equipe lê as mensagens. É lá que o recado gravado encontra quem manda.

## Fontes

- [OWASP: tipos de XSS](https://owasp.org/www-community/Types_of_Cross-Site_Scripting)
- [OWASP: XSS no DOM](https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet.html)
