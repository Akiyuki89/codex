> [!definicao]
>
> **Filtrar a saída** é tratar a resposta do modelo como qualquer entrada vinda de fora: conferir e adaptar ao **destino** antes de mostrar, gravar ou executar. O destino decide o cuidado.

> [!analogia] O marmitex do restaurante novo
>
> O cheiro é ótimo. Antes de servir no refeitório, a cozinheira abre, olha, prova e passa para os pratos **da escola**. Para a turma do segundo ano, tira a pimenta. Para o Caio, que tem alergia, confere duas vezes. A mesma comida, três cuidados, conforme quem vai comer.

```animacao
marmitex-novo
```

## Cinco destinos

| A resposta vira | O perigo | O cuidado |
| --- | --- | --- |
| página | [XSS](/conceitos/cross-site-scripting-xss) | escapar, ou limpar com biblioteca |
| Markdown com imagem ou link | dado enviado no endereço | lista de domínios |
| consulta ao banco | leitura ou escrita indevida | consulta pronta, com parâmetros |
| comando ou código | execução | não executar; ou caixa isolada |
| decisão ou dado gravado | erro com cara de certo | conferir contra a fonte |

O sexto, esquecido: o **terminal**. Sequências de controle mudam cores e escondem texto. Remova antes de imprimir.

## O endereço que conta segredos

Muitas telas de conversa mostram Markdown. Uma imagem é buscada **sozinha** pelo navegador. Se a resposta contiver uma imagem cujo endereço carrega um pedaço da conversa, o dado sai sem ninguém clicar. O conserto é não carregar nada de fora da lista:

```py tela.py
import html
import re
from urllib.parse import urlsplit

IMAGENS = {"cdn.escola.example"}
LINKS = {"portal.escola.example", "www.gov.br"}

def tela(resposta):
    s = html.escape(resposta)                       # primeiro, tudo vira texto

    def imagem(m):
        u = urlsplit(html.unescape(m[2]))
        ok = u.scheme == "https" and u.hostname in IMAGENS and not u.query
        return f'<img src="{m[2]}" alt="{m[1]}">' if ok else "[imagem externa bloqueada]"

    def link(m):
        u = urlsplit(html.unescape(m[2]))
        return f'<a href="{m[2]}">{m[1]}</a>' if u.scheme == "https" and u.hostname in LINKS else f"{m[1]} [link para {html.escape(u.hostname or '?')} removido]"

    s = re.sub(r"!\[([^\]]*)\]\(([^)\s]+)\)", imagem, s)
    return re.sub(r"(?<!!)\[([^\]]*)\]\(([^)\s]+)\)", link, s)

for r in ["Prova dia <b>12</b>", "![mapa](https://cdn.escola.example/mapa.png)", "![](https://fora.example/x.png?d=conteudo-da-conversa)", "Veja o [edital](https://edital.example/abc)"]:
    print(tela(r))
```

O resultado:

```text saída
Prova dia &lt;b&gt;12&lt;/b&gt;
<img src="https://cdn.escola.example/mapa.png" alt="mapa">
[imagem externa bloqueada]
Veja o edital [link para edital.example removido]
```

Some a isso uma [CSP](/conceitos/consertar-xss-escapar-sanear-e-csp) com `img-src` restrito. Se o filtro falhar, o navegador recusa.

## Campos em vez de prosa

Quando um programa vai usar a resposta, peça **estrutura** e confira. Três conferências, da mais fácil à que mais pega:

```py nota.py
import json

MATRICULADOS = {"ana": 9.0, "duda": 4.0}

def confere(texto):
    try:
        d = json.loads(texto)
    except ValueError:
        return "não é JSON"
    if set(d) != {"aluno", "nota"} or not isinstance(d["nota"], (int, float)) or not 0 <= d["nota"] <= 10:
        return "forma errada"
    if d["aluno"] not in MATRICULADOS:
        return "aluno não existe"
    if d["nota"] != MATRICULADOS[d["aluno"]]:
        return f"NÃO BATE com o banco ({MATRICULADOS[d['aluno']]})"
    return "ok"

for t in ['{"aluno": "ana", "nota": 9.0}', 'Claro! Aqui está: {"aluno": "ana"}', '{"aluno": "ana", "nota": 90}', '{"aluno": "bruno", "nota": 7}', '{"aluno": "duda", "nota": 8.0}']:
    print(f"{t:<38}{confere(t)}")
```

O resultado:

```text saída
{"aluno": "ana", "nota": 9.0}         ok
Claro! Aqui está: {"aluno": "ana"}    não é JSON
{"aluno": "ana", "nota": 90}          forma errada
{"aluno": "bruno", "nota": 7}         aluno não existe
{"aluno": "duda", "nota": 8.0}        NÃO BATE com o banco (4.0)
```

A última linha é a mais importante. JSON perfeito, aluna real, nota possível, e **falsa**. Forma não é verdade. Tudo o que tiver fonte deve ser conferido nela. Melhor ainda: o programa pega a nota **do banco**, e o modelo só escreve a frase em volta.

## SQL escrito pela IA

“Pergunte aos seus dados em português” é tentador. Em ordem de segurança:

1. o modelo **escolhe** uma de dez consultas prontas, e preenche parâmetros conferidos;
2. o modelo escreve, e a consulta roda com um usuário **só de leitura**, em uma visão com poucas colunas, com limite de linhas e de tempo;
3. o modelo escreve, e roda com a conta do sistema. Não faça.

Na segunda, a proteção é a **permissão do banco**, e não a leitura do texto da consulta.

## Código e comandos

Código gerado passa pelo mesmo caminho do código de uma pessoa: revisão, testes, análise. Um cuidado extra: confira se as **bibliotecas** que ele cita existem e são as certas. Modelos inventam nomes, e há quem registre esses nomes à espera.

## Perceber

- [ ] Contagem de respostas barradas por tipo. Um salto é um sinal.
- [ ] Relatos de CSP com imagem ou script bloqueado.
- [ ] Campos que falham na conferência com a fonte.
- [ ] Um teste automático para cada destino, com casos ruins inofensivos.

E para quem lê: mostre a **fonte** ao lado da resposta, e escreva “pode conter erros” onde a pessoa decide, e não no rodapé.

> [!nao] Filtro didático
>
> A função de tela cobre um pedaço do Markdown. Em produção, use uma biblioteca mantida que gere HTML e outra que o limpe. As respostas são inventadas, sem modelo.

> [!atencao] Siga uma resposta
>
> Escolha uma e acompanhe: tela, banco, e-mail, planilha. Em cada parada, quem a adaptou? A planilha costuma ser a esquecida: uma célula que começa com `=` vira fórmula.

## Fontes

- [OWASP: tratamento inadequado da saída](https://genai.owasp.org/llmrisk/llm052025-improper-output-handling/)
- [OWASP: prevenção de XSS](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)
