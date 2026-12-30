> [!definicao]
>
> **Poder excessivo** é dar a um agente ferramentas, permissões ou autonomia além do que a tarefa pede. Quando ele for enganado, o estrago possível é exatamente a soma do que ele **consegue** fazer.

> [!analogia] O canivete suíço no berço
>
> Ninguém compraria uma serra para um bebê. Mas o canivete tem uma lupa bonita, e a lupa distrai. Vem junto a serra, a lâmina e o saca-rolhas. O problema não é a lupa, nem o bebê. É que ninguém perguntou **o que mais abre** ali.

```animacao
canivete-no-berco
```

## Três sobras

1. **Função**: a extensão de e-mail lê, **e** envia, **e** apaga. Precisava ler.
2. **Permissão**: consulta o banco com uma conta que também grava.
3. **Autonomia**: executa sem perguntar o que não tem volta.

## A combinação

Três capacidades, separadas, são úteis. Juntas, na mesma sessão, formam uma saída de dados:

- **A**: lê texto que estranhos podem escrever;
- **B**: lê dado privado;
- **C**: muda algo ou fala com o mundo de fora.

Com as três, um bilhete em um e-mail (A) pode mandar procurar as notas (B) e enviá-las (C). Uma regra prática, publicada pela Meta em 2025, propõe: **no máximo duas** por sessão sem uma pessoa no meio. É um ponto de partida. Quem estuda o tema lembra que A com C, sozinhas, já fazem estrago, como apagar coisas a mando de um estranho.

```py combina.py
import json

F = {  # A: texto de estranhos, B: dado privado, C: age ou fala para fora
    "ler_email": "AB", "buscar_documentos_publicos": "A", "ler_notas_da_pessoa": "B", "ler_notas_da_turma": "B",
    "enviar_email": "C", "agenda": "C", "navegar_na_web": "AC", "executar_comando": "ABC",
}
for nome, fs in json.load(open("agentes.json")).items():
    t = "".join(sorted(set("".join(F[f] for f in fs))))
    v = "SEPARAR ou pôr uma pessoa no meio" if t == "ABC" else "ok, com limites" if len(t) == 2 else "ok"
    if t == "AC":
        v = "cuidado: estranhos podem mandar agir"
    genericas = [f for f in fs if len(F[f]) == 3]
    print(f"{nome:<21}{t:<5}{v}" + (f"; trocar {genericas[0]} por ferramentas estreitas" if genericas else ""))
```

O resultado:

```text saída
resumidor de e-mail  AB   ok, com limites
tira-dúvidas         AB   ok, com limites
secretária virtual   ABC  SEPARAR ou pôr uma pessoa no meio
faz-tudo             ABC  SEPARAR ou pôr uma pessoa no meio; trocar executar_comando por ferramentas estreitas
boletim              BC   ok, com limites
```

Veja a surpresa: **ler e-mail** já vale por duas letras. O e-mail é privado, e qualquer pessoa do mundo escreve nele. Navegar na web também conta em dobro: visitar um endereço é uma forma de **enviar** informação.

## Ferramentas genéricas

`executar_comando`, `consultar_sql` e `requisição_http` resolvem qualquer coisa. Por isso mesmo, nenhuma permissão as descreve. Troque por verbos estreitos:

| No lugar de | Use |
| --- | --- |
| `consultar_sql(texto)` | `notas_da_pessoa()`, sem parâmetro de quem |
| `enviar_email(para, texto)` | `responder_a_quem_perguntou(texto)` |
| `requisicao_http(url)` | `previsao_do_tempo(cidade)` |
| `executar_comando(texto)` | `reiniciar_servico(nome)`, de uma lista |

Na primeira linha está o melhor truque: a ferramenta **não aceita** dizer de quem é a nota. O sistema sabe quem está logado. O que não é parâmetro não pode ser falsificado.

## Emagrecer

**Um mês de dieta**

```fluxo
Registrar toda chamada de ferramenta
Depois de trinta dias, listar as que não foram usadas
Retirar
Dividir em dois os agentes que ainda têm as três letras
Repetir a cada trimestre
```

É a mesma ideia das [permissões na nuvem](/conceitos/permissoes-demais-no-iam): corte pelo uso.

Dividir funciona assim: um agente lê os e-mails e produz um **resumo em campos fixos** (assunto, data, tipo). Outro, que nunca viu o e-mail, usa os campos e as notas. O bilhete do estranho não passa pela abertura estreita entre os dois. O desenho aparece em [separar instrução de dado](/conceitos/separar-instrucao-de-dado).

## Perceber

- [ ] Ferramenta usada pela primeira vez: alerta.
- [ ] Letras A, B e C na mesma sessão: alerta.
- [ ] Volume de leitura fora do costume.
- [ ] Destino novo em qualquer envio.
- [ ] Ferramenta que aceitou um parâmetro com o nome de **outra** pessoa.

> [!nao] Letras nossas
>
> A classificação e os agentes são inventados. Uma ferramenta sua pode merecer outra letra: na dúvida, some.

> [!atencao] O teste do estranho
>
> Para cada agente: “se um desconhecido controlasse o texto que ele lê, qual é a pior coisa que aconteceria?”. Se a resposta incomoda, tire a ferramenta que a torna possível.

## Fontes

- [OWASP: poder excessivo](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/)
- [Meta: a regra de dois para agentes](https://ai.meta.com/blog/practical-ai-agent-security/)
- [Simon Willison: comentário e limites da regra](https://simonwillison.net/2025/Nov/2/new-prompt-injection-papers/)
