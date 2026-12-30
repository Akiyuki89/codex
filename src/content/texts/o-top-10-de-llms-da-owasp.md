> [!definicao]
>
> O **Top 10 para aplicações com LLM** é uma lista da OWASP com os dez riscos mais importantes de sistemas que usam **modelos de linguagem** (LLM, os que escrevem texto). A edição de 2026 saiu em agosto.

> [!analogia] O papagaio falante na recepção
>
> Ele repete tudo com charme, e os clientes adoram. Repete também o que o último cliente ensinou, e a senha que ouviu do gerente. Dar aula de sigilo ao papagaio não resolve. Resolve não falar a senha perto dele, e **não deixar a chave do caixa** na gaiola.

```animacao
papagaio-na-recepcao
```

## A frase que abre a lista

A própria edição de 2026 resume, em tradução livre: pare de tentar construir um modelo que não possa ser enganado. Construa o sistema em volta, para que, **quando** ele for enganado, nada importante quebre.

Guarde essa ideia. Ela reaparece em todos os artigos deste módulo.

## Os dez, em uma escola

A escola pôs um assistente no portal. Ele responde sobre calendário, notas e boletos.

| # | Risco | Na escola |
| --- | --- | --- |
| 1 | [Prompt injection](/conceitos/prompt-injection-direta-e-indireta) | um texto dá ordens ao assistente |
| 2 | Vazamento de informação sensível | ele conta a nota de **outra** aluna |
| 3 | Poder excessivo | ele consegue cancelar matrícula |
| 4 | Cadeia de suprimentos | modelo, extensão ou biblioteca adulterados |
| 5 | Envenenamento de dados e modelo | alguém altera o que ele aprende |
| 6 | Consumo sem limite | a conta do mês chega em uma noite |
| 7 | Informação falsa | inventa uma data de prova, com confiança |
| 8 | Exposição do contexto oculto | mostra as instruções e o que havia nelas |
| 9 | Fraquezas em vetores e buscas | acha o documento da turma errada |
| 10 | Saída tratada sem cuidado | a resposta vira HTML ou comando |

Em relação a 2025, as dez famílias continuam, com outra ordem. **Poder excessivo** subiu do sexto para o terceiro lugar, porque os assistentes ganharam ferramentas. O oitavo se chamava “vazamento do prompt de sistema” e cresceu: agora vale para tudo o que está escondido no contexto.

## Cair na lista não quer dizer importar menos

O décimo, a saída sem cuidado, vinha em quinto. Caiu na ordem, e continua sendo o que vira [XSS](/conceitos/cross-site-scripting-xss) se você colar a resposta na página. A lista ordena o mundo. A **sua** ordem depende do que o seu sistema faz.

Uma pergunta por risco ajuda a montar a sua:

```py perguntas.py
SISTEMA = {"le_texto_de_fora": True, "le_dado_pessoal": True, "age": False, "mostra_html": True, "busca_documentos": True, "aberto_sem_login": True, "decide_sozinho": False}
RISCOS = [
    (1, "prompt injection", ["le_texto_de_fora"], "separar instrução de dado; limitar o estrago"),
    (2, "vazamento", ["le_dado_pessoal"], "buscar com a permissão da PESSOA"),
    (3, "poder excessivo", ["age"], "tirar ferramentas; confirmar"),
    (6, "consumo sem limite", ["aberto_sem_login"], "cota por pessoa e teto diário"),
    (7, "informação falsa", ["decide_sozinho"], "citar a fonte; gente decide"),
    (9, "busca no documento errado", ["busca_documentos", "le_dado_pessoal"], "filtrar por dono ANTES da busca"),
    (10, "saída sem cuidado", ["mostra_html"], "tratar como texto de estranho"),
]
for n, nome, exige, faz in RISCOS:
    if all(SISTEMA[x] for x in exige):
        print(f"{n:>2}  {nome:<27}{faz}")
```

O resultado:

```text saída
 1  prompt injection           separar instrução de dado; limitar o estrago
 2  vazamento                  buscar com a permissão da PESSOA
 6  consumo sem limite         cota por pessoa e teto diário
 9  busca no documento errado  filtrar por dono ANTES da busca
10  saída sem cuidado          tratar como texto de estranho
```

Este assistente só lê e responde. No dia em que alguém mudar `age` para verdadeiro, o risco 3 entra, e todos os outros **pioram**: uma ordem escondida deixa de gerar um texto errado e passa a gerar uma ação errada.

Os riscos 4, 5 e 8 valem para qualquer um, e por isso ficaram fora da conta.

## Quem cuida

| Quem | Riscos |
| --- | --- |
| quem escreve o sistema | 1, 3, 8, 9, 10 |
| quem cuida dos dados | 2, 5, 9 |
| quem compra e atualiza | 4 |
| quem paga a conta | 6 |
| quem usa | 7: conferir antes de confiar |

## Usar na prática

**Uma tarde com a lista**

```fluxo
Desenhar o caminho do texto: de onde vem, para onde vai
Marcar onde entra texto de estranhos
Marcar onde a resposta vira ação, página ou decisão
Passar os dez riscos, um a um
Sair com três tarefas, com dono
```

Se o assistente tem ferramentas, memória e age por conta própria, use também o [Top 10 de agentes](/conceitos/o-top-10-de-agentes-da-owasp).

- [ ] Um desenho do caminho do texto, atualizado.
- [ ] Limite de gasto **diário**, com corte.
- [ ] Registro de perguntas e respostas, com cuidado com dados pessoais.
- [ ] Um botão para desligar o assistente sem derrubar o portal.

> [!nao] Sem modelo ligado
>
> O programa é uma lista de perguntas, e não consulta nenhum modelo. Os nomes dos riscos foram traduzidos: use os originais ao citar.

> [!atencao] Comece pelo que age
>
> Antes de discutir prompt, responda: “o que este sistema consegue **fazer**?”. Quem não faz nada perigoso pode ser enganado à vontade.

## Fontes

- [OWASP: Top 10 para LLM](https://genai.owasp.org/llm-top-10/)
- [Invicti: o que mudou em 2026](https://www.invicti.com/blog/web-security/owasp-llm-top-10-2026-whats-new)
- [Help Net Security: a edição de 2026](https://www.helpnetsecurity.com/2026/08/06/owasp-2026-llm-top-10-released/)
