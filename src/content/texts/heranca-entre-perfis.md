> [!definicao]
>
> Na **herança**, um perfil aponta para um **pai** e recebe todas as regras dele. Ele só guarda as **diferenças**. Quando o pai muda, o filho muda junto.

> [!analogia] A receita da avó
>
> A avó tem a receita do bolo. Sua mãe faz **igual, com menos açúcar**. Você faz **o da sua mãe, com nozes**. Ninguém copiou a receita inteira: cada um anotou só a diferença. Quando a avó descobriu que o forno precisa estar mais quente, **todos** os bolos melhoraram. Quem tinha tirado uma cópia continuou queimando por fora.

```animacao
receita-da-avo-sonar
```

## Três gerações

```arvore
Sonar-way (de fábrica, mantido pela Sonar)
└── Empresa (o que vale para todos)
    ├── Site (regras de navegador)
    └── Serviços (regras de servidor)
```

Monte com a API:

```bash
novo() { curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/qualityprofiles/create" \
  -d language=js -d name="$1" -o /dev/null
  curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/qualityprofiles/change_parent" \
  -d language=js -d qualityProfile="$1" -d parentQualityProfile="$2"; }
novo "Empresa" "Sonar way comprehensive"
novo "Site" "Empresa"
```

Agora desligue uma regra no avô `Empresa` e ligue outra só no neto `Site`:

```text o que cada um tem
Empresa: 424 regras, pai: Sonar way comprehensive
Site: 425 regras, pai: Empresa
Sonar way comprehensive: 425 regras, pai: nenhum
Empresa  S1481  desligada
Empresa  S104   desligada
Site     S1481  desligada
Site     S104   ligada
```

O `Site` recebeu o desligamento feito no `Empresa`, sem que ninguém mexesse nele.

## As três relações

| Na tela | Significa |
| --- | --- |
| Inherited | Veio do pai, igual |
| Overridden | Veio do pai, e o filho mudou a gravidade ou o parâmetro |
| Só no filho | O filho ligou por conta própria |

## Quando o servidor é atualizado

O perfil de fábrica ganha regras novas quase todo mês. Quem é **filho** recebe. Quem é **cópia** fica parado no tempo, e isso só aparece quando alguém compara os dois.

```ramos
Quantos níveis?
Um time só -> O de fábrica e o do time
Vários times, regras comuns -> Mais um nível, o da empresa
Um perfil para cada projeto -> Pare: ninguém vai manter isso
```

> [!nao] Não mude o pai sem avisar
>
> Ligar uma regra no perfil da empresa muda a régua de todos os times na próxima análise. Combine uma data, e diga o que vai aparecer.

> [!atencao] Anote só a diferença
>
> Com menos açúcar, com nozes. Quando a receita da avó melhora, a sua melhora também.
