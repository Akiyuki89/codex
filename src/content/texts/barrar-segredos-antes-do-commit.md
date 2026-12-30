> [!definicao]
>
> ***Secret scanning*** é procurar senhas, chaves e tokens no meio do código, pelo **formato** (toda chave daquela empresa começa igual) ou pela **aparência** (texto comprido e aleatório). Aqui, a procura roda **antes** de o Git gravar.

> [!analogia] Tirar tudo dos bolsos antes da máquina de lavar
>
> Achar o papel **antes** é um segundo. Depois da lavagem, ele está em mil pedacinhos, em todas as roupas, e nem lavando de novo sai tudo. O histórico do Git é essa máquina: o que entrou fica espalhado em cada cópia.

```animacao
bolsos-antes-de-lavar
```

## Um segredo inventado

Para o exemplo, a escola usa chaves no formato `escola_live_` seguido de 32 letras e números. Esta foi sorteada agora e não abre nada:

```text saída
import os

URL = "https://pagamentos.example/v1"
CHAVE = "escola_live_3537…da"
```

(Aqui no texto, escondemos o meio. No arquivo, ela está inteira.)

## A ferramenta conhece as famosas

O **Gitleaks** traz mais de cem formatos conhecidos. O da escola, ninguém ensinou. Então, ensine:

```toml .gitleaks.toml
title = "Escola"

[extend]
useDefault = true                 # mantém as regras que já vêm

[[rules]]
id = "chave-da-escola"
description = "Chave de produção da escola"
regex = '''escola_live_[0-9a-z]{32}'''
keywords = ["escola_live_"]

  [[rules.allowlists]]
  description = "Exemplo da documentação, só zeros"
  regexes = ['''escola_live_0{32}''']
```

A última parte é tão importante quanto a regra. Sem ela, o guia acusaria para sempre, e as pessoas aprenderiam a ignorar.

## O gancho

O Git roda sozinho um arquivo chamado `pre-commit` antes de gravar. Se ele falhar, nada é gravado:

```bash
#!/usr/bin/env bash
set -euo pipefail
gitleaks git --pre-commit --staged --redact --no-banner --verbose .
```

```bash
chmod +x ganchos/pre-commit
git config core.hooksPath ganchos
git add .
git commit -m "Integra pagamentos"
```

```text saída
Finding:     CHAVE = "REDACTED
RuleID:      chave-da-escola
File:        portal/pagamentos.py
Line:        4
leaks found: 1
commit terminou com 1
commits gravados: 0
```

**Zero** commits gravados. A senha nunca entrou. O guia, com zeros, passou. E `--redact` esconde o valor no aviso: a própria ferramenta não deve espalhar o que achou.

A pasta `ganchos/` vai para o repositório, e `core.hooksPath` aponta para ela. Cada pessoa roda aquela linha uma vez. Projetos maiores usam o programa **pre-commit**, que organiza vários ganchos.

## Consertar

Trocamos a linha por uma leitura do ambiente. A pessoa tenta de novo:

```text saída
no leaks found
commit terminou com 0
(commit) Integra pagamentos
```

## O gancho pode ser pulado

`git commit --no-verify` ignora tudo. E há quem esqueça de instalar. Por isso, **três** barreiras, com a mesma regra:

| Onde | Pega | Pode ser pulada? |
| --- | --- | --- |
| gancho local | quase tudo, antes de gravar | sim |
| **bloqueio no envio** (*push protection*) do GitHub | formatos conhecidos, no `git push` | só com justificativa registrada |
| esteira | o histórico inteiro do pedido | não |

Na esteira, a conferência olha todos os commits do pedido, e não só o resultado final. Uma senha adicionada no primeiro e apagada no segundo **continua** no histórico:

```bash
gitleaks git --log-opts="origin/main..HEAD" --redact .
```

## Repositório antigo

A primeira varredura encontra coisas de anos. Grave a lista atual e, dali em diante, só o novo reprova:

```bash
gitleaks git --report-path antigos.json .
gitleaks git --baseline-path antigos.json .
```

A lista antiga é uma **dívida**, com dono e prazo. Cada item é uma chave a [trocar](/conceitos/trocar-segredos-sem-parar-nada).

## Escapou

1. **Troque a chave.** Agora. Robôs procuram segredos em repositórios públicos sem parar.
2. Olhe o registro de uso dela, desde o envio.
3. Só depois pense em [limpar o histórico](/conceitos/segredos-no-repositorio).
4. Acrescente a regra que faltou.

- [ ] Gancho no repositório e no passo a passo de quem chega
- [ ] Regra para o formato da casa
- [ ] Conferência na esteira, nos commits do pedido
- [ ] Bloqueio no envio ligado

> [!nao] Apagar e fazer outro commit
>
> “Já tirei!” O valor continua no commit anterior, a um clique. Trate como vazado.

> [!atencao] Escolha um formato fácil de achar
>
> Se a sua empresa cria chaves, dê a elas um começo fixo e único, como `escola_live_`. Qualquer ferramenta passa a reconhecê-las, sem alarme falso.
