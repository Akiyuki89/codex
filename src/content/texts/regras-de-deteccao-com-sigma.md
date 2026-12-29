> [!definicao]
>
> **Sigma** é um formato aberto, em YAML, para **descrever detecções**. Um conversor transforma a mesma regra na linguagem de busca do seu [SIEM](/conceitos/siem).

> [!analogia] A partitura
>
> A compositora escreve a música em uma **partitura**. O pianista toca. O violinista toca. A banda da escola toca. É a **mesma música**, em instrumentos diferentes. Ela não precisa escrever uma versão para cada um. Mas nem todo instrumento alcança **todas as notas**: às vezes é preciso ajustar um trecho. E, antes do show, alguém **ensaia** para ouvir se saiu certo.

```animacao
partitura-cy
```

## Uma regra inteira

Queremos saber quando uma conta nasce no servidor **sem** passar pela automação:

```yaml conta_nova.yml
title: Conta criada fora da automação
id: 7a0f7f5e-3c55-4a0b-9d7e-1f6a2c9b4e10
status: experimental
description: Conta nova no Linux que não veio da automação da equipe.
author: Equipe do portal
date: 2026-12-29
tags:
  - attack.persistence
  - attack.t1136.001
logsource:
  product: linux
  service: auth
detection:
  criacao:
    programa: useradd
    mensagem|contains: 'new user'
  automacao:
    autor: ansible
  condition: criacao and not automacao
falsepositives:
  - Instalação de pacote que cria a própria conta
level: medium
```

| Parte | Responde |
| --- | --- |
| `logsource` | Em que registro procurar? |
| `criacao` | O que é suspeito? |
| `automacao` | O que é normal? |
| `condition` | Como juntar os dois? |
| `falsepositives` | O que avisar a quem vai triar? |
| `level` | Com que pressa? |

`programa`, `mensagem` e `autor` são campos do **nosso** laboratório. Nas regras públicas, os nomes seguem um padrão, e um *pipeline* os traduz para os do seu ambiente.

## Converter e rodar

Primeiro, a conferência da escrita. Depois, a tradução, aqui para SQLite:

```text saída
$ sigma check conta_nova.yml
Found 0 errors, 0 condition errors and 0 issues.

$ sigma convert -t sqlite --without-pipeline conta_nova.yml
SELECT * FROM logs WHERE (programa='useradd' AND mensagem LIKE '%new user%' ESCAPE '\')
  AND (NOT COALESCE((autor='ansible'), 0))
```

A tabela tinha quatro eventos: duas contas criadas, uma mudança de grupo e um login. Voltou **um**:

```text saída
hora                       maquina  programa  autor   mensagem
2026-12-28T23:20:41-03:00  portal   useradd   deploy  new user: name=suporte2, UID=1004
```

A conta criada pela automação, às 14h, ficou de fora, como devia.

## Da ideia à regra

**O caminho de uma detecção**

```fluxo
O que o atacante precisa fazer?
Que registro isso deixa? Nós coletamos?
Escreva a seleção
Rode em 30 dias de histórico
Muito barulho? Entenda antes de excluir
Teste os dois lados
Ligue, com um dono
```

O quarto passo salva a sua semana. Uma regra que dispararia 400 vezes por dia deve ser descoberta **antes** de entrar no ar.

## Os dois testes

Toda regra merece um par de exemplos guardado ao lado dela:

- **Deve disparar:** `useradd` feito pela conta `deploy`
- **Não deve:** `useradd` feito pela conta `ansible`

Se alguém mexer na regra em seis meses, os dois dizem na hora se ela quebrou.

- [ ] O `id` é único e não muda
- [ ] A descrição explica por que importa
- [ ] A exceção é a mais estreita possível
- [ ] Os dois testes rodam sozinhos no Git
- [ ] Existe um [playbook](/conceitos/runbooks-e-playbooks-de-seguranca) para quando ela tocar

O projeto [SigmaHQ](https://github.com/SigmaHQ/sigma) mantém milhares de regras públicas. Leia algumas para aprender o estilo.

> [!nao] Importar as três mil regras de uma vez
>
> Metade procura registros que você não coleta. A outra metade não conhece o seu normal. Escolha dez que combinem com as suas dez técnicas do [ATT&CK](/conceitos/mitre-attack).

> [!atencao] A exceção é um esconderijo
>
> Esta regra ignora tudo que vem de `ansible`. Se **essa** conta for tomada, a regra fica cega. Cada exceção pede uma segunda regra que vigie **a exceção**: login da conta `ansible` fora do servidor dela.
