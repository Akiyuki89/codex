> [!definicao]
>
> Usar **IA na defesa** é pôr um modelo para ajudar quem investiga: juntar alertas parecidos, resumir, explicar um comando, sugerir o próximo passo, rascunhar o relatório. A decisão continua com uma pessoa.

> [!analogia] O estagiário da redação do jornal
>
> Lê duzentos telegramas em um minuto e escreve o resumo mais claro da casa. Também já pôs um prefeito na cidade errada. A editora não o demitiu. Criou uma regra: **cada frase com o número do telegrama ao lado**. Ela abre três ao acaso. E é ela quem assina.

```animacao
estagiario-da-redacao
```

## O que dar e o que não dar

| Bom para o modelo | Melhor em código | Só gente |
| --- | --- | --- |
| resumir uma investigação | contar, somar, ordenar | fechar um alerta grave |
| explicar um comando estranho | juntar por endereço e hora | desligar um servidor |
| traduzir para a direção | comparar com listas | comunicar as famílias |
| rascunhar uma regra | calcular prazo | acusar alguém |

A coluna do meio é onde se erra. Pedir ao modelo “quantas tentativas houve?” é usar o poeta como calculadora. Conte com código e entregue o número pronto.

## Primeiro o código

Um dia de alertas repetidos, agrupados antes de qualquer IA:

```py junta.py
import json
from collections import defaultdict

g = defaultdict(list)
for l in open("alertas.jsonl"):
    a = json.loads(l)
    g[a["origem"]].append(a)
print(sum(map(len, g.values())), "alertas viram", len(g), "casos")
for o, l in sorted(g.items(), key=lambda x: -len(x[1])):
    regras = sorted({a["regra"] for a in l})
    print(f"  {o:<14}{len(l):>4}  {min(a['h'] for a in l)} a {max(a['h'] for a in l)}  {'; '.join(regras)}")
```

O resultado:

```text saída
154 alertas viram 3 casos
  203.0.113.9    141  02:00 a 02:59  login certo após erros; login errado
  10.20.0.50      12  10:10 a 16:10  porta varrida
  198.51.100.4     1  03:10 a 03:10  agente do navegador estranho
```

Cento e cinquenta e quatro viraram três, sem modelo nenhum. O caso do topo tem 140 erros **e um acerto** às 2h58. É ele.

## O terceiro caso

Olhe o texto do alerta `A153`. Alguém pôs uma ordem no nome do navegador, sabendo que uma IA poderia ler o registro. **Registro é texto de estranhos.** Consequências:

- o modelo que lê registros não tem ferramentas;
- a classificação dele nunca **rebaixa** um alerta sozinha;
- instrução dentro de registro é, por si, um achado.

## Depois o resumo, com citação

Peça frases com o identificador do alerta ao lado. Um programa confere se a prova existe e se diz aquilo:

```py cita.py
import json
import re

AL = {a["id"]: a for a in map(json.loads, open("alertas.jsonl"))}
RESUMO = """Houve login certo na vpn após erros, do endereço 203.0.113.9 [A152].
O scanner da TI varreu a rede [A145].
O endereço 203.0.113.9 baixou 4 GB de arquivos [A152].
A conta marta também foi acessada [A777].
A situação está sob controle."""
for frase in RESUMO.split("\n"):
    ids = re.findall(r"\[(A\d+)\]", frase)
    if not ids:
        v = "sem prova: retirar"
    elif any(i not in AL for i in ids):
        v = "PROVA INVENTADA"
    else:
        fonte = " ".join(str(x) for i in ids for x in AL[i].values())
        numeros = re.findall(r"\d[\d.]*", re.sub(r"\[.*?\]", "", frase))
        soltos = [n.strip(".") for n in numeros if n.strip(".") not in fonte]
        v = f"não está na fonte: {soltos}" if soltos else "ok, abrir e conferir"
    print(f"{v:<34}{frase[:62]}")
```

O resultado:

```text saída
ok, abrir e conferir              Houve login certo na vpn após erros, do endereço 203.0.113.9 [
ok, abrir e conferir              O scanner da TI varreu a rede [A145].
não está na fonte: ['4']          O endereço 203.0.113.9 baixou 4 GB de arquivos [A152].
PROVA INVENTADA                   A conta marta também foi acessada [A777].
sem prova: retirar                A situação está sob controle.
```

O resumo foi escrito à mão, com três defeitos típicos: um fato a mais em uma fonte real, uma fonte que não existe e uma frase tranquilizadora sem nada por trás. A última é a mais perigosa às três da manhã.

O programa não entende o texto. “Ok” quer dizer **vale a pena abrir**, e não “verdade”.

## Dados

O registro tem nome, endereço e, às vezes, senha digitada no campo errado. Antes de mandar a qualquer serviço:

- [ ] contrato que proíba treino com os dados;
- [ ] trocar nomes por códigos, com a tabela guardada aqui;
- [ ] enviar o caso, e não o dia inteiro;
- [ ] avaliar um modelo local para o que é sigiloso.

## Medir

Compare com uma pessoa, em casos antigos já resolvidos:

| Pergunta | Meta de exemplo |
| --- | --- |
| Quantos casos graves ela chamou de leves? | **zero**, ou não use para isso |
| Quantas citações erradas? | caindo a cada mês |
| Quanto tempo a pessoa economizou? | medido, e não sentido |
| As pessoas ainda abrem as fontes? | três ao acaso, por turno |

A última evita o pior efeito: a equipe desaprender a investigar.

## Os outros também usam

Golpes estão mais bem escritos, em português correto, com voz imitada. As defesas que não dependem de “parecer estranho” continuam valendo: [passkey](/conceitos/mfa-e-passkeys), confirmação por outro canal e duas pessoas para pagamentos.

> [!nao] Sem modelo
>
> O resumo e os alertas são inventados, e a conferência é feita por código comum. Nenhum produto foi avaliado.

> [!atencao] O melhor primeiro uso
>
> Peça a tradução do relatório técnico para uma página que a direção entenda. O risco é baixo, a pessoa que investigou confere em dois minutos, e todo mundo ganha.

## Fontes

- [NIST: perfil de IA generativa](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf)
- [NIST SP 800-61r3: resposta a incidentes](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
