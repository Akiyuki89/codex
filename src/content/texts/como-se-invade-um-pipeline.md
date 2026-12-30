> [!definicao]
>
> Um **pipeline** executa sozinho o que está escrito em arquivos, com acesso a **código, segredos e publicação**. Quem consegue influenciar esses arquivos, ou uma peça que eles usam, passa a agir com a força da esteira. A OWASP mantém uma lista própria para isso, a **Top 10 CI/CD**.

> [!analogia] O robô da cozinha da escola
>
> Ele segue o livro de receitas ao pé da letra, tem a chave da despensa e serve quatrocentas crianças. É confiável. O perigo não é o robô se rebelar; é alguém **trocar uma página do livro**. Ele vai obedecer com o mesmo capricho.

```animacao
robo-da-cozinha
```

## As cinco portas

| Porta | Por que existe | Como se fecha |
| --- | --- | --- |
| **peça trocada** | a esteira usa ações de terceiros pela etiqueta, e a etiqueta pode mudar de lugar | número completo do commit |
| **pedido de estranho** | o projeto aceita mudanças de fora e as executa | sem segredos e com aprovação |
| **texto que vira comando** | título ou nome de ramo colado dentro de um `run:` | variável de ambiente; veja [injeção de script](/conceitos/injecao-de-script) |
| **máquina reaproveitada** | o executor próprio guarda sujeira da execução anterior | máquina nova a cada trabalho |
| **chave demais** | um token que pode tudo, em todos os trabalhos | [permissão mínima](/conceitos/permissoes-do-github-token) e [OIDC](/conceitos/trocar-chaves-fixas-por-oidc) |

No vocabulário do ATT&CK, a primeira é *Supply Chain Compromise* (T1195), e o que se busca depois são credenciais.

## Um caso real: março de 2026

A Trivy é uma ferramenta de **segurança** muito usada em esteiras. Em 19 de março de 2026, alguém com uma credencial roubada em um incidente anterior **moveu** as etiquetas de versão da ação oficial para um código alterado. Quase todas: 76 de 77, segundo a própria empresa.

Quem usava `trivy-action@0.33.0` achava que nada tinha mudado. A etiqueta era a mesma; o conteúdo, outro. O código roubava os segredos disponíveis e, em seguida, fazia a varredura normal. Tudo verde.

Três lições:

1. **Etiqueta não é endereço fixo.** Quem usava o número completo do commit não foi atingido por essa troca.
2. A troca de chaves do primeiro incidente ficou incompleta. Por isso houve o segundo.
3. A ferramenta de segurança também é uma peça de terceiros.

Um ano antes, em março de 2025, algo parecido aconteceu com a `tj-actions/changed-files`.

## Auditar os seus arquivos

Este programa lê os arquivos da esteira e aponta os cinco descuidos. Ele não executa nada:

```yaml
name: testes
on: pull_request_target
jobs:
  testar:
    runs-on: self-hosted
    steps:
      - uses: actions/checkout@v7
        with:
          ref: ${{ github.event.pull_request.head.sha }}
      - uses: fulano/enfeite@main
      - run: echo "Testando ${{ github.event.pull_request.title }}"
      - run: npm test
        env:
          CHAVE: ${{ secrets.PUBLICAR }}
```

```py audita.py
import re
import sys
from pathlib import Path

for arquivo in sorted(Path(sys.argv[1]).glob("*.yml")):
    texto = arquivo.read_text()
    achados = []
    if not re.search(r"^permissions:", texto, re.M):
        achados.append((0, "sem 'permissions' no topo: o token pode ter poder demais"))
    if "self-hosted" in texto:
        achados.append((0, "executor próprio: precisa ser descartado a cada trabalho"))
    if "pull_request_target" in texto and "pull_request.head" in texto:
        achados.append((0, "roda código de estranho com os segredos do projeto"))
    for n, linha in enumerate(texto.splitlines(), 1):
        if (m := re.search(r"uses:\s*([^\s#]+)@(\S+)", linha)) and not re.fullmatch(r"[0-9a-f]{40}", m[2]):
            achados.append((n, f"{m[1]} pela etiqueta '{m[2]}': fixe pelo commit"))
        if re.search(r"run:.*\$\{\{\s*github\.event\.", linha):
            achados.append((n, "texto de fora colado dentro de um comando"))
    print(f"{arquivo.name}: {len(achados)} achados")
    for n, texto_achado in achados:
        print(f"   {'linha ' + str(n) if n else 'arquivo':<9} {texto_achado}")
```

O resultado:

```text saída
antigo.yml: 6 achados
   arquivo   sem 'permissions' no topo: o token pode ter poder demais
   arquivo   executor próprio: precisa ser descartado a cada trabalho
   arquivo   roda código de estranho com os segredos do projeto
   linha 7   actions/checkout pela etiqueta 'v7': fixe pelo commit
   linha 10  fulano/enfeite pela etiqueta 'main': fixe pelo commit
   linha 11  texto de fora colado dentro de um comando
novo.yml: 0 achados
```

O mais grave é o terceiro: `pull_request_target` existe para tarefas como pôr uma etiqueta no pedido, e tem acesso aos **segredos**. Baixar e executar o código do estranho nesse contexto entrega a chave a quem abrir um pedido. Para testar pedidos, use `pull_request`.

Ferramentas prontas fazem isso melhor: **zizmor** e **actionlint** para o GitHub, **OpenSSF Scorecard** para o projeto todo.

## Perceber

A esteira quase nunca é vigiada. Quatro sinais que valem alerta:

| Sinal | Onde |
| --- | --- |
| mudança em `.github/workflows/` por quem nunca mexe ali | histórico do Git |
| segredo, executor ou chave de publicação criados | registro de auditoria da organização |
| execução em horário ou ramo estranhos | lista de execuções |
| conexão com endereço que não é o de sempre | rede do executor |

O último é o que teria denunciado março de 2026: o passo de varredura falando com um endereço novo. Há ferramentas que limitam a saída do executor a uma lista.

## Suspeita? A ordem

1. **Pare** a esteira e desligue os executores próprios.
2. Liste **todos** os segredos que os trabalhos do período podiam ler.
3. [Troque todos](/conceitos/trocar-segredos-sem-parar-nada), sem escolher “os importantes”. Foi a troca incompleta que abriu a segunda porta.
4. Confira o que foi publicado no período: assinaturas e origem.
5. Procure o uso das chaves antigas nos registros da nuvem.

O roteiro completo está em [fornecedor invadido](/conceitos/fornecedor-invadido).

## Fechar

- [ ] Ações pelo número completo, com robô atualizando
- [ ] `permissions: {}` no topo
- [ ] Segredos só no trabalho que precisa, com ambiente protegido
- [ ] Pedidos de fora sem segredos e com aprovação
- [ ] Mudança em arquivo da esteira exige revisão de dono
- [ ] Executor descartável
- [ ] Auditor acima rodando a cada mudança

Para praticar em laboratório autorizado, há trilhas de CI/CD no TryHackMe e no Hack The Box.

> [!nao] “É só um projeto interno”
>
> A esteira do projetinho pode ter a chave que publica no registro de todos. O que conta é o que ela **alcança**, e não o tamanho do projeto.

> [!atencao] Faça o exercício da lista
>
> Escreva em um papel os segredos que a sua esteira lê hoje. Se demorar mais de cinco minutos para descobrir, esse já é o primeiro problema a resolver.
