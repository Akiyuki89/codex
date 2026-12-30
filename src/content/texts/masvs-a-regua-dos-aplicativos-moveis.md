> [!definicao]
>
> O **MASVS** (*Mobile Application Security Verification Standard*) é o padrão da OWASP com os controles de segurança que um aplicativo deve atender. Ele não ensina a testar: isso fica com o **MASTG**. O **MASWE** lista as fraquezas que ligam um ao outro.

> [!analogia] A revisão de férias do ônibus escolar
>
> A oficina não pergunta *o ônibus é bom?* Ela tem uma ficha: freio, pneu, luz, cinto, porta. Para cada item, um teste e uma assinatura. A pintura nova está na ficha, no fim. Ninguém libera um ônibus lindo sem freio.

```animacao
revisao-do-onibus
```

## Os oito grupos

| Grupo | A pergunta | No app da escola |
| --- | --- | --- |
| STORAGE | o que fica no aparelho está protegido? | token no cofre |
| CRYPTO | a criptografia é a certa, com chave bem cuidada? | nada caseiro |
| AUTH | a entrada e a sessão são firmes? | servidor decide |
| NETWORK | a conversa é cifrada e conferida? | sem HTTP |
| PLATFORM | outros apps conseguem mexer no seu? | telas exportadas |
| CODE | bibliotecas em dia, entradas validadas? | versão mínima |
| RESILIENCE | dificulta alterar e copiar? | talvez |
| PRIVACY | coleta o mínimo e avisa? | crianças! |

O grupo de privacidade entrou na versão 2.1, a mais recente que encontrei em dezembro de 2026.

## A armadilha da resiliência

Detectar aparelho modificado, dificultar a leitura do código, impedir cópia. Vendem bem, e aparecem em muitos orçamentos **antes** do básico.

O próprio padrão avisa: esses controles são uma camada **a mais**, e a falta deles, sozinha, não é uma vulnerabilidade. Fazem sentido em jogos competitivos, bancos e conteúdo pago. No app da escola, um dia gasto ali é um dia que faltou na autorização da API.

Há ainda um custo social. Bloquear aparelho modificado deixa de fora quem usa um sistema alternativo por acessibilidade ou por não ter como trocar de celular.

## Usar a régua

Para cada controle, três respostas possíveis: **atende**, com prova; **não atende**, com plano; **não se aplica**, com motivo. Um conferente que não aceita conversa:

```py ficha.py
import csv
from collections import Counter

ORDEM = ["AUTH", "STORAGE", "NETWORK", "PRIVACY", "PLATFORM", "CODE", "CRYPTO", "RESILIENCE"]
FALTA = {"atende": "SEM PROVA, conta como não", "nao": "SEM PLANO", "na": "SEM MOTIVO"}
linhas = sorted(csv.DictReader(open("ficha.csv")), key=lambda l: ORDEM.index(l["grupo"]))
c = Counter()
for l in linhas:
    vale = l["resposta"] if l["prova"] else "aberto"
    c[vale] += 1
    print(f"{l['grupo']:<11}{l['controle']:<38}{l['resposta']:<8}{l['prova'] or FALTA[l['resposta']]}")
print("sem resposta nenhuma:", [g for g in ORDEM if g not in {l["grupo"] for l in linhas}])
print(dict(c))
```

O resultado:

```text saída
AUTH       servidor confere cada ação            atende  SEM PROVA, conta como não
STORAGE    dados sensíveis cifrados              atende  teste da pasta 28/12
STORAGE    nada sensível em registro e backup    nao     remover log até 15/01
NETWORK    toda conversa cifrada                 atende  fiscal na esteira
NETWORK    fixação de chave                      na      sem risco que justifique (ver decisão 14)
PRIVACY    terceiros listados e avisados         nao     SEM PLANO
PLATFORM   só telas pensadas exportadas          atende  exame do APK 4.2
CODE       bibliotecas sem falha grave           atende  relatório do trivy
RESILIENCE detecção de alteração                 na      SEM MOTIVO
sem resposta nenhuma: ['CRYPTO']
{'aberto': 3, 'atende': 4, 'nao': 1, 'na': 1}
```

Três itens parecem respondidos e não estão. O primeiro é o mais importante da lista, e alguém escreveu “atende” por educação. O grupo de criptografia foi esquecido por inteiro.

## Prova, e não opinião

| Prova fraca | Prova forte |
| --- | --- |
| “usamos HTTPS” | o fiscal da configuração, na esteira |
| “o token está seguro” | a [busca na pasta](/conceitos/guardar-dados-no-aparelho-com-seguranca) do app, com data |
| “não coletamos nada” | a [lista de domínios](/conceitos/interceptar-o-trafego-do-seu-proprio-aplicativo) da versão 4.2 |

A forte tem **versão** e **data**, porque o app muda toda semana. A melhor é a que roda sozinha.

## Um caminho para começar

**Quatro semanas**

```fluxo
AUTH: duas contas contra a API
STORAGE e NETWORK: pasta e tráfego
PRIVACY: domínios e permissões
PLATFORM e CODE: exame do pacote
Repetir a cada versão, com o que ficou automático
```

- [ ] Uma ficha por aplicativo, no repositório.
- [ ] Dono e data em cada “não”.
- [ ] Motivo escrito em cada “não se aplica”, revisto uma vez por ano.
- [ ] Metade dos itens com verificação automática até o fim do semestre.

O padrão também serve em **contratos**: em vez de “o aplicativo deverá ser seguro”, escreva quais controles precisam de prova na entrega.

> [!nao] Uma ficha inventada
>
> Os controles aparecem resumidos, com nomes meus. Os oficiais têm código próprio. Leia-os no site antes de citar em um documento.

> [!atencao] Preencha em dupla
>
> Quem fez o app responde, e outra pessoa pergunta “como você sabe?”. Uma hora com essa pergunta melhora mais o app que uma semana de ferramenta.

## Fontes

- [OWASP MASVS](https://mas.owasp.org/MASVS/)
- [OWASP MASWE](https://mas.owasp.org/MASWE/)
