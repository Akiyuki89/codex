> [!definicao]
>
> Um cluster **multirregião** espalha as cópias por **cidades** diferentes, da mesma nuvem ou de nuvens diferentes.

> [!analogia] Chave reserva
>
> Uma cópia na gaveta e outra com o vizinho resolvem quase tudo. Se a **rua inteira** ficar sem acesso, só ajuda a que está na casa da sua mãe, em **outra cidade**. Mas buscá-la leva duas horas.

```animacao
chave-na-outra-cidade-mongodb
```

## Você precisa?

```ramos
O que quero evitar?
Uma máquina quebrar -> Já resolvido: são três
Um prédio da nuvem cair -> Já resolvido: três zonas da mesma região
A região inteira cair -> Várias regiões
Pessoas longe lendo devagar -> Cópias de leitura perto delas
A lei exige dados no país -> Escolha a região. Ou zonas, com fragmentação
```

Queda de região inteira é rara, e acontece. Multirregião custa mais: mais máquinas e transferência **entre** cidades.

## Quantas em cada lugar

A [eleição](/conceitos/eleicao-do-primario) pede a **maioria** dos votos.

| Divisão | Se a maior região cair |
| --- | --- |
| 3 em São Paulo | Para |
| 2 + 1, em duas regiões | Sobra 1 de 3: **para** |
| 2 + 2 + 1, em três regiões | Sobram 3 de 5: continua |

Duas regiões não bastam para continuar **sozinho**. São necessárias três.

## O preço da distância

Com `w: "majority"`, a gravação espera a confirmação de outra cópia. No `2 + 2 + 1`, a maioria são três: pelo menos uma está **em outra cidade**.

| Entre | Ida e volta, mais ou menos |
| --- | --- |
| Zonas da mesma região | 1 ms |
| São Paulo e Virgínia | 120 ms |
| Virgínia e Irlanda | 80 ms |

Cada gravação paga isso. Escolha regiões **próximas** entre si para as cópias que votam.

## Três tipos de nó

- **Electable**: vota e pode virar primário.
- **Read-only**: só leitura, perto de quem lê. Não vota e não atrasa a gravação.
- **Analytics**: para relatórios, longe do movimento.

## Cada um grava perto de si

Um cluster comum tem **um** primário. Para o brasileiro gravar no Brasil e o europeu na Europa, é preciso fragmentar por região: são as [zonas](/conceitos/hash-intervalo-e-zonas), que no Atlas aparecem como *Global Clusters*.

> [!nao] A aplicação ficou para trás
>
> O banco sobrevive em outra região, e a API só existe na que caiu. Resiliência é do **sistema inteiro**. Comece pela parte mais frágil.

> [!atencao] Teste a queda
>
> O Atlas tem um botão para simular a perda do primário (*Test Failover*) e, em clusters multirregião, a de uma região. Aperte em horário combinado, antes que aconteça sem combinar.
