> [!definicao]
>
> Uma **regra** descreve um padrão que costuma dar problema. O scanner aplica cada regra **ligada** a cada arquivo. Quando o padrão aparece, nasce uma **issue**: a regra, o arquivo, a linha e uma mensagem.

> [!analogia] A lista de verificação do piloto
>
> Antes de decolar, o piloto lê uma **lista**: portas travadas? Combustível acima do mínimo? Cada linha é uma pergunta curta, com um jeito certo de conferir, e foi escrita **depois de um acidente**. Ninguém decora. A lista lembra. E um item riscado não é conferido, mesmo que a porta esteja aberta.

```animacao
lista-do-piloto-sonar
```

## O nome da regra

```text
javascript : S1764
    |          |
    |          número da regra
    o conjunto: a linguagem e quem a fornece
```

O mesmo número costuma ter o mesmo assunto em outras linguagens: `java:S1764` e `python:S1764` também tratam de "os dois lados são iguais".

## Veja uma por dentro

```bash
curl -s -u "$SONAR_TOKEN:" "$SONAR/api/rules/show?key=javascript:S1764" |
  jq '.rule | {key, name, lang, status, remFnBaseEffort, impacts}'
```

```json o que o servidor sabe sobre ela
{
  "key": "javascript:S1764",
  "name": "Identical expressions should not be used on both sides of a binary operator",
  "lang": "js",
  "status": "READY",
  "remFnBaseEffort": "2min",
  "impacts": [
    {
      "softwareQuality": "RELIABILITY",
      "severity": "MEDIUM"
    }
  ]
}
```

| Campo | Para que serve |
| --- | --- |
| `name` | A frase da regra |
| `remFnBaseEffort` | O tempo de conserto, somado na [dívida técnica](/conceitos/divida-tecnica-no-sonarqube) |
| `impacts` | O que ela afeta, e com que força |
| `status` | `READY` está valendo; `DEPRECATED` vai sair |

## Quantas existem

```text regras por linguagem neste servidor
js          534
ts          553
java        780
py          461
cs          459
php         245
go          37
kotlin      145
docker      28
kubernetes  26
terraform   54
```

Nem todas vêm ligadas. Quem decide é o [quality profile](/conceitos/quality-profiles).

## De onde vem a certeza

```ramos
Três jeitos de procurar
Olhar o texto -> Rápido e ingênuo: confunde comentário com código
Olhar a árvore do código -> O mais comum: entende o que é função, if, chamada
Seguir o valor pelo caminho -> Sabe que a variável pode estar vazia naquela linha
```

Seguir um dado por **vários arquivos**, do formulário até o banco, é a análise mais cara. Ela fica nas edições pagas.

> [!nao] Leia a aba antes de discutir
>
> Toda issue tem uma aba "Why is this an issue?". Boa parte das discussões sobre uma regra termina quando alguém a lê até o fim.

> [!atencao] Uma pergunta com motivo
>
> Cada item da lista do piloto existe porque um dia fez falta. Antes de riscar um, descubra qual foi o acidente.
