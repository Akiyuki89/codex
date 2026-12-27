> [!definicao]
>
> O Google dá desconto a quem **promete usar** por um ou três anos, e a quem aceita máquinas que **podem ser tomadas de volta**. Os dois não se somam na mesma máquina.

> [!analogia] O plano da academia
>
> A **diária** é cara e livre. O **plano anual** sai pela metade, e você paga **mesmo sem ir**. Assinar no dia 2 de janeiro, empolgado, é o erro clássico. Vá três meses na diária, veja **quantas vezes vai de verdade**, e assine isso.

```animacao
plano-da-academia
```

## Os tipos

| Tipo | Promete | Desconto típico | Vale para |
| --- | --- | --- | --- |
| **De recurso** | Tantos processadores e tanta memória, de uma família, em uma região | Até 55%, e até 70% nas de muita memória | Aquela família, naquela região |
| **Flexível** | Tantos dólares por hora | **28%** em 1 ano, **46%** em 3 | Compute Engine, GKE e boa parte do Cloud Run |
| **De um serviço** | Tantos dólares por hora, naquele serviço | Varia | Cloud SQL, Spanner, BigQuery... |
| **Uso contínuo** | Nada: é automático | Até 20% ou 30% no mês inteiro | N1, N2, N2D, C2 e poucas outras |
| **Spot** | Nada: pode ser interrompida | De 60% a mais de 90% | [VMs que podem cair](/conceitos/spot-vms-no-gcp) |

No Cloud Run cobrado por pedido, o flexível dá **17%**.

> [!atencao] As novas não têm uso contínuo
>
> E2, N4, C3, C4 e as outras recentes não ganham o desconto automático. O preço de tabela já é outro. Compare o **preço final**, e não a porcentagem.

## Quanto prometer

O uso varia ao longo do dia. O compromisso cobre só o que está ligado **sempre**:

```text
Uso por hora em dólares
 10 │        ▄▄▄            ← pico: sob demanda ou Spot
  8 │      ▄█████▄
  6 │────▄█████████▄──────  ← tentador, e fica ocioso de madrugada
  4 │██████████████████████ ← a base: comprometa aqui
    └──────────────────────
      0h      12h      24h
```

| Prometeu | Usou | Paga |
| --- | --- | --- |
| US$ 4 por hora | US$ 10 | 4 com desconto, e 6 no preço cheio |
| US$ 4 por hora | US$ 1 | **O valor prometido inteiro** |

## A ordem certa

**Do seguro ao arriscado**

```fluxo
Desligar o que ninguém usa
Reduzir o que está grande demais
Observar três meses
Comprometer 60% a 70% da base, por um ano
Revisar a cada três meses e completar
```

> [!nao] Comprar antes de arrumar
>
> A empresa compromete três anos de máquinas grandes. Um mês depois, alguém descobre que metade do tamanho bastava. O desperdício agora tem **contrato**.

> [!sim] Escada de compromissos
>
> Em vez de um grande, compre **quatro menores**, um por trimestre. Sempre há um perto de vencer, e você ajusta o rumo sem esperar três anos.

## Os Flexible Savings Plans

São compromissos **mensais** em dólares, mais recentes, que cobrem um conjunto maior de produtos, conforme o plano. A lista do que entra e a porcentagem mudam: confira a página de cada plano antes de assinar.

> [!dominio]
>
> Acompanhe **dois** números, sempre juntos. **Cobertura**: do que gasto, quanto está com desconto? **Utilização**: do que prometi, quanto uso? Cobertura de 95% com utilização de 70% parece ótimo em um relatório, e é dinheiro jogado fora no outro. O bom é utilização perto de 100%, com a cobertura que couber.
