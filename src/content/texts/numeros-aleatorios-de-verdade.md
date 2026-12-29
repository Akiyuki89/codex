> [!definicao]
>
> Um **gerador seguro** produz números que ninguém consegue **prever**, nem conhecendo os anteriores. A medida dessa surpresa é a **entropia**, em **bits**: cada bit dobra o número de possibilidades.

> [!analogia] O baralho que sai sempre igual
>
> Um mágico embaralha as cartas com muito capricho. Só que ele **treinou**: começando na mesma ordem e fazendo os mesmos gestos, o baralho sai **sempre igual**. Quem olha de fora jura que foi sorte. Quem conhece o treino adivinha a **próxima carta**. Para um truque, é ótimo. Para um sorteio de prêmio, é fraude.

```animacao
baralho-sempre-igual-cy
```

## A mesma semente, os mesmos códigos

```py
import random

r = random.Random(1767000000)
[r.randint(100000, 999999) for _ in range(3)]
```

Rodamos duas vezes:

```text
random, mesma semente: [684889, 565760, 362422]
random, mesma semente: [684889, 565760, 362422]
```

A semente usada parece a **hora** em segundos. Muita gente faz exatamente isso, “para variar”. Quem sabe mais ou menos a hora em que o código foi criado testa poucas sementes.

**Impacto.** Códigos de recuperação de senha, convites e sessões passam a ser previsíveis.

**Como corrigir.** Trocar o gerador:

```py
import secrets

secrets.token_urlsafe(32)
secrets.randbelow(900000) + 100000
```

O `secrets` pede os números ao **sistema operacional**, que junta ruído do hardware e não aceita semente sua.

## Em cada linguagem

| Linguagem | Evite para segredos | Use |
| --- | --- | --- |
| Python | `random` | `secrets` |
| JavaScript | `Math.random()` | `crypto.getRandomValues`, `crypto.randomUUID` |
| Java | `Random` | `SecureRandom` |
| Go | `math/rand` | `crypto/rand` |
| PHP | `rand`, `mt_rand` | `random_int`, `random_bytes` |
| Shell | `$RANDOM` | `openssl rand -hex 32` |

Para achar no projeto:

```bash
grep -rnE "Math\.random|random\.(randint|choice|random)|mt_rand|math/rand" src/
```

Nem todo resultado é defeito. Sortear a cor de um avatar pode usar o comum. Pergunte: “se alguém adivinhar, o que acontece?”

## Quantas possibilidades

| O quê | Bits | Sozinho, basta? |
| --- | --- | --- |
| Código de 6 números | 20 | **Não.** Precisa de prazo e limite de tentativas |
| 8 letras minúsculas sorteadas | 38 | Não |
| UUID v4 | 122 | Sim, se feito com gerador seguro |
| Token de 32 bytes | 256 | Sim |

Para um segredo que fica exposto a tentativas sem limite, mire em **128 bits** ou mais.

O código de 6 números funciona no segundo fator porque vale por segundos e trava depois de poucos erros. A força está **na regra em volta**.

## UUID é token?

Depende da versão. O **v4** é sorteado. O **v7** começa com a **hora**, para o banco gostar da ordem. Criamos dois seguidos, e o começo saiu igual:

```text
01a2bfc5-061c
01a2bfc5-061c
```

Ele ainda tem uma parte sorteada, mas entrega quando foi criado. Use UUID como **identificador**. Para segredo, use um token feito para isso.

- [ ] Todo token vem do gerador do sistema
- [ ] Links de recuperação têm 128 bits ou mais, prazo e uso único
- [ ] O banco guarda o **hash** do token, e não o token
- [ ] Testes não fixam a semente em código que vai para produção

> [!nao] Misturar fontes fracas
>
> Hora, número do processo e nome do usuário, passados por um SHA-256, têm cara de sorteio. A surpresa continua pequena: quem conhece as peças refaz a conta. O hash não **cria** entropia.

> [!atencao] Máquinas gêmeas
>
> Uma imagem de máquina virtual ou contêiner copiada **com** chaves dentro faz todas as cópias terem as mesmas. Chaves de SSH, sementes e identificadores devem nascer no **primeiro início** de cada máquina, e não na imagem.
