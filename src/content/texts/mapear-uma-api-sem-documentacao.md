> [!definicao]
>
> **Mapear uma API** é descobrir quais **rotas** existem, com quais métodos, campos e versões, e quem as usa. A rota que funciona sem constar em lugar nenhum é chamada de **API sombra** (*shadow API*).

> [!analogia] Os caminhos na grama do campus
>
> O arquiteto desenhou calçadas lindas, em ângulo reto. Um ano depois, há três trilhas de terra cortando o gramado, exatamente por onde as pessoas passam. A planta do campus não mostra nenhuma. Quem quer pôr luz no lugar certo olha para o chão.

```animacao
caminhos-na-grama
```

## Quatro fontes

| Fonte | Mostra | Não mostra |
| --- | --- | --- |
| código | todas as rotas registradas | se alguém usa |
| registro do proxy | o que é usado de verdade | rota nunca chamada |
| aplicativo e site | o que as telas chamam | rota interna |
| contrato (OpenAPI) | o que deveria existir | o resto |

Cada uma mente de um jeito. A graça está em **comparar**.

## Do registro ao mapa

Um dia de registro, inventado. O endereço de cada linha traz números que mudam. Troque-os por `{id}`:

```py mapa.py
import re
from collections import Counter, defaultdict

import yaml

usos, sem_conta, agentes = Counter(), Counter(), defaultdict(set)
for linha in open("dia.log"):
    metodo, url, codigo, agente, conta = linha.split()
    if codigo == "404":
        continue
    rota = re.sub(r"/\d+", "/{id}", url.split("?")[0])
    chave = f"{metodo} {rota}"
    usos[chave] += 1
    sem_conta[chave] += conta == "-"
    agentes[chave].add(agente.split("/")[0])

contrato = {f"{m.upper()} {c}" for c, ms in yaml.safe_load(open("contrato.yaml"))["paths"].items() for m in ms}
print("em uso:")
for k, n in usos.most_common():
    print(f"  {n:>4} {k:<28}{'sem login ' if sem_conta[k] == n else '':<11}{'' if k in contrato else 'FORA DO CONTRATO'}")
print("no contrato e sem uso:", sorted(contrato - set(usos)))
```

O resultado:

```text saída
em uso:
   420 GET /v2/alunos/{id}                    
   300 GET /v2/alunos/{id}/notas              
    90 POST /v2/pedidos                       
    60 GET /v2/avisos              sem login  
    35 GET /v1/alunos/{id}         sem login  FORA DO CONTRATO
    12 GET /interno/saude          sem login  FORA DO CONTRATO
     6 GET /v2/exportar                       FORA DO CONTRATO
no contrato e sem uso: ['PUT /v2/alunos/{id}']
```

Três achados em quinze linhas:

- `/v1/alunos/{id}`, a versão antiga, ainda responde. E responde **sem login**;
- `/v2/exportar` não consta em lugar nenhum. Foi chamada seis vezes por um `curl`;
- `PUT /v2/alunos/{id}` existe no contrato e ninguém usa. Ou é entulho, ou falta uma tela.

O primeiro é urgente. Os outros dois são uma conversa.

## Se nem o registro existir

Na **sua** aplicação, navegue com o proxy ligado e use cada tela, como no [mapa de aplicação web](/conceitos/mapear-uma-aplicacao-web). O tráfego vira o rascunho do contrato. O aplicativo de celular costuma chamar rotas que o site não chama.

O código fecha a conta: quase todo framework lista as rotas com um comando. Adivinhar nomes de rota em sistema alheio é outra história: é varredura, e exige [autorização](/conceitos/autorizacao-escopo-e-contrato).

## O contrato que fica

Escreva em **OpenAPI**. Mesmo curto, já rende:

- a entrada pode ser conferida automaticamente;
- a permissão vira uma coluna a preencher;
- a documentação deixa de depender de memória.

```yaml
/v2/exportar:
  get:
    summary: Planilha da turma
    security: [{ sessao: [] }]
    x-dono: secretaria
    x-permissao: exportar:turma
```

Os campos `x-` são seus. Dono e permissão no mesmo lugar evitam uma reunião por semana.

## Aposentar uma versão

**O fim da v1**

```fluxo
Descobrir quem ainda chama, pelo registro
Avisar com data
Responder com os cabeçalhos Deprecation e Sunset
Um dia de desligamento de ensaio
Desligar e deixar 410
```

O ensaio revela o sistema esquecido que ninguém listou. Melhor descobrir em uma terça às dez do que no dia final.

## Manter

- [ ] O programa roda toda noite e avisa sobre rota **nova** fora do contrato.
- [ ] Rota sem dono não vai para o ar.
- [ ] Versões antigas recebem correção **ou** são desligadas. Não há terceira opção.
- [ ] Rota interna só na rede interna, e com login assim mesmo.

> [!nao] Registro fabricado
>
> As linhas, os aplicativos e o contrato foram criados para o exemplo. O `404` ficou de fora do mapa, e merece um olhar próprio: ele mostra quem está procurando.

> [!atencao] A pergunta de segunda-feira
>
> “Quantas rotas temos sem login?” Peça o número, e não a opinião. O programa acima responde em um segundo.

## Fontes

- [OWASP: inventário impróprio](https://owasp.org/API-Security/editions/2023/en/0xa9-improper-inventory-management/)
- [Especificação OpenAPI](https://spec.openapis.org/oas/latest.html)
- [RFC 8594: cabeçalho `Sunset`](https://www.rfc-editor.org/rfc/rfc8594)
- [RFC 9745: cabeçalho `Deprecation`](https://www.rfc-editor.org/rfc/rfc9745)
