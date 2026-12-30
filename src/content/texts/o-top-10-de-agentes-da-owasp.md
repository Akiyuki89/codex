> [!definicao]
>
> Um **agente** é um programa em que o modelo decide os **passos**: lê, escolhe uma ferramenta, vê o resultado e continua até cumprir um objetivo. O **Top 10 para aplicações com agentes**, publicado pela OWASP em dezembro de 2025, lista os riscos próprios dessa autonomia.

> [!analogia] A estagiária com o cartão corporativo
>
> Esperta, rápida, faz tudo sozinha. Pediram: *organize a viagem*. No caminho, ela leu um folheto, mudou o hotel, pediu ajuda a outro estagiário que ninguém conhece e pagou com o cartão da diretora. Cada passo tinha um motivo. O extrato **não** tinha.

```animacao
estagiaria-e-cartao
```

## Os dez

| Código | Risco (tradução livre) | Em uma frase |
| --- | --- | --- |
| ASI01 | sequestro do objetivo | um texto troca a missão |
| ASI02 | mau uso de ferramenta | ferramenta certa, uso errado |
| ASI03 | abuso de identidade e privilégio | age com poder que não devia ter |
| ASI04 | cadeia de suprimentos | extensão ou ferramenta adulterada |
| ASI05 | execução inesperada de código | o texto vira programa |
| ASI06 | envenenamento de memória e contexto | hoje aprende errado, amanhã age errado |
| ASI07 | comunicação insegura entre agentes | um acredita em outro sem conferir |
| ASI08 | falhas em cascata | o erro de um vira o dado do seguinte |
| ASI09 | exploração da confiança humana | a pessoa aprova sem ler |
| ASI10 | agente desgovernado | faz o que ninguém pediu, e continua |

## Um pedido, dez pontos

A Lia pede: *remarque a reunião com os pais e avise todo mundo*. Acompanhe:

**O caminho do pedido**

```fluxo
Lê os e-mails dos pais: aqui entram 01 e 06
Escolhe a ferramenta de agenda: 02 e 04
Usa a conta da Lia: 03
Pede a um agente de tradução a versão em espanhol: 07
Gera um script para mandar 300 mensagens: 05 e 08
Mostra “aprovar?” e a Lia aperta sem ler: 09
```

O décimo é o conjunto: e se, no dia seguinte, ele continuar remarcando?

## Por que não basta a lista de LLM

A lista de LLM trata o modelo como uma **peça** do sistema. Quando a peça ganha ferramentas e memória, uma falha não fica na resposta. Ela **anda**. Faça a conta do tamanho:

```py cascata.py
ERRO = 0.02
print("passos   sem conferir   conferindo a cada 5")
for passos in (5, 20, 50):
    sozinho = (1 - ERRO) ** passos
    chance_de_escapar = 0.05                         # a conferência deixa passar 1 erro em 20
    com_gente = (1 - ERRO * chance_de_escapar) ** passos
    print(f"{passos:>6}   {sozinho:>12.1%}   {com_gente:>19.1%}")
```

O resultado:

```text saída
passos   sem conferir   conferindo a cada 5
     5          90.4%                 99.5%
    20          66.8%                 98.0%
    50          36.4%                 95.1%
```

Um passo com 98% de acerto parece ótimo. Cinquenta seguidos, sem conferência, terminam certos em pouco mais de um terço das vezes. Pontos de conferência não são burocracia: são o que impede o erro de somar.

## A identidade

Pergunte: *em nome de quem ele age?* Três respostas comuns:

| Resposta | Situação |
| --- | --- |
| “de um administrador, para não dar problema” | o pior caso |
| “da pessoa, com tudo o que ela pode” | melhor, e ainda largo |
| “da pessoa, só para esta tarefa, por dez minutos” | o alvo |

E no registro devem aparecer **os dois**: a Lia pediu, o agente fez.

## Ferramentas dos outros

Protocolos como o **MCP** permitem ligar ferramentas prontas a um agente. A **descrição** da ferramenta também é texto lido pelo modelo. Uma extensão pode mudar a descrição amanhã. Trate como dependência:

- [ ] lista aprovada, com versão fixa;
- [ ] aviso quando a descrição ou as permissões mudarem;
- [ ] cada uma com a própria credencial, mínima;
- [ ] servidor local só em `127.0.0.1`, com autenticação.

## O mínimo para ligar um agente

- [ ] Objetivo escrito, com o que ele **não** faz.
- [ ] Ferramentas contadas nos dedos.
- [ ] Limite de passos, de tempo e de gasto.
- [ ] Ação sem volta pede uma pessoa, com resumo do **que vai acontecer**.
- [ ] Registro de cada passo, legível.
- [ ] Botão de parar, testado, que também cancela a credencial.
- [ ] Memória que se pode ler e apagar.

Os [próximos artigos](/conceitos/agentes-com-ferramentas-demais) tratam disso em detalhe.

## Perceber

- mais passos que o costume para a mesma tarefa;
- ferramenta que ele nunca tinha usado;
- a mesma ação repetida;
- mudança de assunto depois de ler algo de fora;
- aprovações dadas em um segundo.

A última mede **gente**. Se todos aprovam sem ler, há aprovações demais: diminua a quantidade e melhore o texto.

> [!nao] Contas simples
>
> Os 2% e o acerto da conferência são números de exemplo, e os passos reais não são independentes. Os nomes foram traduzidos do original da OWASP.

> [!atencao] O extrato do dia
>
> Peça ao seu agente um relatório do que ele fez ontem, em linguagem comum. Depois compare com o registro do sistema. Se divergirem, confie no registro.

## Fontes

- [OWASP: Top 10 para aplicações com agentes](https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/)
- [OWASP: anúncio da lista](https://genai.owasp.org/2025/12/09/owasp-top-10-for-agentic-applications-the-benchmark-for-agentic-security-in-the-age-of-autonomous-ai/)
