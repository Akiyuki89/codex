> [!definicao]
>
> O **Amazon Inspector** compara o que está instalado nas suas máquinas, imagens e funções com a lista pública de **falhas conhecidas**, os CVEs. Ele diz qual pacote, qual falha, qual versão resolve e **o que consertar primeiro**. Não procura invasor: procura a janela sem tranca.

> [!analogia] A vistoria dos extintores
>
> O bombeiro não espera o incêndio. Anda pelo prédio com a **lista de recolhimento** do fabricante: "este lote falha". E não trata tudo igual. Extintor vencido na **cozinha** se troca hoje. O da sala vazia do fundo entra na lista da semana.

```animacao
vistoria-dos-extintores-aws
```

## O que ele examina

| Alvo | Como | Quando refaz |
| --- | --- | --- |
| **EC2** | Agente do SSM, ou cópia do disco, sem agente | Ao mudar algo e a cada falha nova |
| **ECR** | A imagem guardada | Ao enviar, e enquanto estiver em uso |
| **Lambda** | Pacotes e, se ligado, o seu código | Ao publicar e a cada falha nova |
| **Pipeline** | A imagem antes de subir | A cada construção |
| **Repositório** | Código, dependências, infraestrutura | A cada mudança |

"A cada falha nova" é o valor do serviço. Uma imagem que ninguém tocou desde março pode ficar perigosa em uma terça de novembro, quando alguém publica a descoberta.

## A nota não é o que parece

O CVSS, a nota pública de 0 a 10, mede o pior caso **no laboratório**. Para decidir, faltam duas perguntas: alguém consegue **chegar** até ali? Há ataque **acontecendo**? O Inspector ajusta a nota pela primeira e mostra a segunda.

Um exemplo de ordenação com essa ideia, com quatro achados:

```json achados.json
[
  {"falha": "A", "pacote": "openssl",  "cvss": 9.8, "exposta": false, "em_ataque": false, "correcao": "3.0.15", "onde": ["relatorio-interno"]},
  {"falha": "B", "pacote": "log4j",    "cvss": 8.1, "exposta": true,  "em_ataque": true,  "correcao": "2.17.1", "onde": ["api", "busca"]},
  {"falha": "C", "pacote": "zlib",     "cvss": 7.5, "exposta": true,  "em_ataque": false, "correcao": null,     "onde": ["api"]},
  {"falha": "D", "pacote": "log4j",    "cvss": 9.0, "exposta": true,  "em_ataque": false, "correcao": "2.17.1", "onde": ["api", "busca"]}
]
```

```py fila.py
import json
from collections import defaultdict

def peso(a):
    return a["cvss"] * (1 if a["exposta"] else 0.5) + (5 if a["em_ataque"] else 0)

consertos = defaultdict(lambda: {"peso": 0, "falhas": [], "onde": set()})
for a in json.load(open("achados.json")):
    acao = f"{a['pacote']} -> {a['correcao']}" if a["correcao"] else f"{a['pacote']}: sem correção, reduzir exposição"
    c = consertos[acao]
    c["peso"] = max(c["peso"], peso(a)); c["falhas"].append(a["falha"]); c["onde"] |= set(a["onde"])

for acao, c in sorted(consertos.items(), key=lambda x: -x[1]["peso"]):
    print(f"{c['peso']:>5.1f}  {acao:<42} falhas {'+'.join(c['falhas']):<4} em {', '.join(sorted(c['onde']))}")
```

```bash
python3 fila.py
```

```text saída
 13.1  log4j -> 2.17.1                            falhas B+D  em api, busca
  7.5  zlib: sem correção, reduzir exposição      falhas C    em api
  4.9  openssl -> 3.0.15                          falhas A    em relatorio-interno
```

A falha de nota **mais alta** ficou por último: ninguém de fora alcança aquela máquina. E uma atualização resolve duas falhas em dois lugares. Agrupar por **conserto**, e não por falha, transforma uma lista de mil linhas em uma semana de trabalho.

## Onde consertar

```ramos
A falha está em quê?
Imagem de contêiner -> Mude a base no Dockerfile e publique. Não conserte o contêiner ligado
Dependência do programa -> Atualize o arquivo de dependências e rode os testes
Sistema da EC2 -> Patch Manager, ou troque a máquina por uma imagem nova
Lambda, no runtime -> A AWS atualiza. Confira se a versão ainda é mantida
Nada do que foi acusado é usado -> Tire o pacote. Imagem menor, lista menor
```

O último caso é o mais rentável. Trocar uma imagem completa por uma **mínima** costuma apagar a maior parte dos achados de uma vez.

## No pipeline

A imagem é examinada **antes** de ir para o ECR, e a construção para se houver algo crítico **com correção disponível**. Sem essa segunda condição, um dia o pipeline inteiro trava por uma falha que ninguém no mundo sabe consertar ainda.

## Quanto custa

São Paulo, janeiro de 2027, com 15 dias de teste:

| Alvo | Preço |
| --- | --- |
| EC2, com agente | US$ 0,0021 por hora, perto de US$ 1,50 por mês |
| Imagem no ECR, primeira vez | US$ 0,11 |
| Imagem, cada nova varredura | US$ 0,01 |
| Função Lambda | US$ 0,0005 por hora |

Um repositório com 3.000 imagens antigas custa por cada uma examinada. Configure o ECR para **apagar** as velhas e o Inspector para vigiar só as usadas há pouco.

## O que ele não faz

- **Não atualiza** nada. Ele mostra; o [Patch Manager](/conceitos/patch-manager-no-systems-manager) aplica.
- **Não conhece** falhas da sua regra de negócio.
- **Não vê** a EC2 sem agente e com disco que a varredura sem agente não aceita. Confira a cobertura, e não só os achados: zero achados pode ser zero máquinas examinadas.

## Um prazo por gravidade

| Situação | Prazo de partida |
| --- | --- |
| Crítica, alcançável, em ataque | 48 horas |
| Crítica ou alta, alcançável | 15 dias |
| Alta, não alcançável | 30 a 60 dias |
| O resto | Junto com a atualização normal |

Escreva o seu e acompanhe **quantas passaram do prazo**. É um número melhor do que o total de falhas, que nunca chega a zero.

> [!nao] Lista de materiais
>
> O Inspector exporta o SBOM: a lista de tudo que há dentro de cada imagem. No dia em que uma biblioteca virar notícia, a pergunta "nós usamos?" se responde em um minuto.

> [!atencao] Suprimir tem data
>
> Para aceitar um risco, crie a supressão com motivo e **revisão marcada**. Sem data, a falha ignorada em 2027 continua ignorada em 2030, quando já há ataque pronto para ela.
