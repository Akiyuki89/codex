> [!definicao]
>
> Um **hash** transforma qualquer texto em um resumo de tamanho fixo, **sem caminho de volta**. O **sal** é um valor sorteado, diferente para cada pessoa, misturado antes. Para guardar senhas, usa-se um hash **lento**, feito para isso, como o **Argon2id**.

> [!analogia] A vitamina no liquidificador
>
> Banana, leite e aveia no **liquidificador**. Dá para tirar a banana de volta? Não. Mas, com a mesma receita, sai a mesma vitamina, e assim você **confere**. Se a Ana e a Bia usam a mesma receita, os copos ficam iguais, e quem descobre um descobre os dois. Por isso cada uma põe uma **pitada secreta** de um tempero sorteado.

```animacao
vitamina-no-liquidificador-cy
```

## Três coisas que se confundem

| | Tem volta? | Serve para |
| --- | --- | --- |
| [Codificação](/conceitos/codificacoes-url-base64-e-html), como Base64 | Sim, qualquer um desfaz | Transportar |
| [Criptografia](/conceitos/criptografia-simetrica-e-assimetrica) | Sim, com a chave | Guardar segredo que você vai **ler de novo** |
| Hash | Não | **Conferir** sem guardar |

O portal não precisa ler a sua senha. Precisa saber se a que você digitou é a mesma. Por isso, hash.

## Por que o sal

Duas pessoas escolheram a mesma senha. Sem sal, os resumos são **iguais**, e quem vê a tabela percebe:

```text
sem sal:       a1cc8a6d4b6ab054273506f8   (Ana e Bia)
com sal (ana): d3543b2ff18297a5a91eb9d2
com sal (bia): d20fe22e219af1b4cf09c313
```

O sal **não é segredo**. Fica ao lado do resumo. O papel dele é impedir que um único trabalho sirva para todas as contas.

## Por que lento

**Modelo mental.** Quem rouba a tabela pode testar palpites no próprio computador, sem limite e sem ninguém ver. A velocidade do hash decide quantos palpites cabem em um segundo.

No nosso computador, com um processador:

| Função | Por segundo |
| --- | --- |
| SHA-256 | cerca de **2.900.000** |
| Argon2id, com 19 MiB de memória | **67** |

Para quem entra no portal, 15 milésimos de segundo não se notam. Para quem testa milhões, muda tudo. E o Argon2id gasta também **memória**, o que encarece usar placas de vídeo.

O SHA-256 continua ótimo para [conferir arquivos](/conceitos/integridade-de-arquivos-com-python), em que a rapidez ajuda.

## No código

```py
from argon2 import PasswordHasher

ph = PasswordHasher(memory_cost=19456, time_cost=2, parallelism=1)
guardado = ph.hash(senha)
ph.verify(guardado, senha)
```

O que vai para o banco é uma linha só:

```text
$argon2id$v=19$m=19456,t=2,p=1$zodfnQLFMXxd/uEHBD1Q0w$TqWkvOAc4THDGMwK3AEaCo26kpYMxGXmWqlOWakTcZE
```

Leia as partes: o algoritmo, a versão, os **parâmetros** (memória, voltas, paralelismo), o **sal** e o resumo. Com os parâmetros ali, você pode aumentar a dificuldade no futuro: no próximo login de cada pessoa, confira com o antigo e grave com o novo.

Esses valores são o mínimo recomendado hoje pela [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html). Meça no seu servidor e suba, se puder.

## A regra de senha que ajuda

O [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html) mudou o que muita gente aprendeu:

| Regra antiga | O que se pede hoje |
| --- | --- |
| 8 letras, com símbolo e maiúscula | **15** no mínimo, se a senha for o único fator; 8, se houver MFA |
| Trocar a cada 90 dias | Trocar **quando houver sinal** de que vazou |
| Proibir colar | Permitir, porque ajuda o gerenciador de senhas |
| — | Recusar senhas conhecidas de vazamentos |

Uma frase como “girafa azul no telhado” é longa e fácil de lembrar. Não use esta: agora ela está publicada.

- [ ] Argon2id, por meio de uma biblioteca conhecida
- [ ] Limite de tentativas no login
- [ ] Senha nunca aparece em log, nem por engano
- [ ] “Esqueci a senha” manda um link que expira, e nunca a senha

> [!nao] Criar a sua própria mistura
>
> SHA-256 dez vezes, com o nome do usuário no meio, parece esperto. É rápido, previsível e ninguém revisou. As funções prontas existem porque muita gente boa errou antes.

> [!atencao] A pimenta fica em outro lugar
>
> Alguns sistemas somam uma **pimenta**: um segredo único, guardado **fora** do banco. Se só o banco vazar, falta uma peça. Ajuda como camada extra, e cria o trabalho de proteger e trocar esse segredo. Comece pelo básico bem feito.
