> [!definicao]
>
> **Argon2id**, **scrypt**, **bcrypt** e **PBKDF2** transformam uma senha em um resumo de propósito **devagar**. O motivo está em [Hash, sal e senhas](/conceitos/hash-sal-e-senhas). Aqui, cuidamos de **qual** usar e com **quais números**.

> [!analogia] A montanha-russa com fila
>
> Na **montanha-russa**, cada volta leva dois minutos e só há **um carrinho**. Para você, que quer ir uma vez, tudo bem. Para alguém que precisa dar **um milhão de voltas**, é uma vida inteira. E comprar mais carrinhos não adianta muito, porque cada um precisa do **próprio trilho**, e trilho ocupa terreno. O tempo é a volta. O terreno é a **memória**.

```animacao
montanha-russa-com-fila-cy
```

## Lado a lado

| Função | O que encarece | Quando escolher |
| --- | --- | --- |
| **Argon2id** | Tempo **e** memória | Sistema novo |
| **scrypt** | Tempo e memória | Quando não há Argon2id |
| **bcrypt** | Tempo, com pouca memória | Sistema antigo que já usa |
| **PBKDF2** | Só tempo | Quando uma norma exige, como FIPS |

As sugestões seguem a [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html). O Argon2 está na [RFC 9106](https://www.rfc-editor.org/rfc/rfc9106).

## Quanto tempo leva

Medimos uma senha de cada vez, no nosso computador:

| Configuração | Tempo |
| --- | --- |
| Argon2id, 19 MiB, 2 voltas | 17 ms |
| Argon2id, 64 MiB, 3 voltas | 112 ms |
| scrypt, N = 2¹⁷, 128 MiB | 257 ms |
| bcrypt, custo 10 | 44 ms |
| bcrypt, custo 12 | 179 ms |
| PBKDF2-SHA256, 600.000 voltas | 63 ms |

No bcrypt, cada número a mais no custo **dobra** o tempo. De 10 para 12, foram quatro vezes.

Não compare as linhas só pelo relógio. O PBKDF2 gastou 63 ms aqui, mas quase não usa memória. Uma placa de vídeo faz muitos ao mesmo tempo. Com 64 MiB por tentativa, ela esbarra no terreno.

## Achar o seu número

**Regular sem derrubar o portal**

```fluxo
Comece no mínimo recomendado
Meça no servidor real, e não no notebook
Suba a memória até onde couber
Multiplique pelo pico de logins ao mesmo tempo
Sobrou folga? Suba as voltas
Anote e reveja uma vez por ano
```

A quarta linha evita um susto. Com 64 MiB por login e 100 pessoas entrando juntas, são **6,4 GB**. Sem limite, o próprio login derruba o servidor. Ponha uma fila e um limite de tentativas **antes** do hash.

## O limite de 72 bytes

O bcrypt só olha para os primeiros **72 bytes**. Versões antigas de muitas bibliotecas cortavam o resto em silêncio. Duas frases longas com o mesmo começo viravam a mesma senha. A biblioteca de Python que testamos, a 5.1, agora avisa:

```text
bcrypt com 73 bytes: password cannot be longer than 72 bytes, truncate manually if necessary (e.g. my_password[:72])
```

Letras com acento ocupam 2 bytes. Uma frase em português chega lá mais cedo do que parece.

## Trocar sem incomodar ninguém

Você não tem as senhas, então não consegue recalcular. Espere cada pessoa **entrar**:

```py senhas_lentas.py (trecho)
atual = PasswordHasher(time_cost=3, memory_cost=65536, parallelism=1)
if atual.verify(antigo, senha) and atual.check_needs_rehash(antigo):
```

Se a senha está certa e o resumo é antigo, grave um novo na hora. Quando sobrar pouca gente com o antigo, defina um prazo e peça que redefinam a senha.

- [ ] Os parâmetros ficam gravados junto do resumo
- [ ] Há limite de tentativas antes do cálculo
- [ ] O tamanho máximo da senha é claro, e a tela avisa
- [ ] Medi no servidor, com vários logins ao mesmo tempo

> [!nao] Usar para tokens
>
> Um token de 32 bytes sorteados já é impossível de adivinhar. Passá-lo por Argon2 em **cada pedido** da API só gasta memória. Para tokens, um SHA-256 basta. A lentidão existe para compensar senhas **humanas**.

> [!atencao] Conta que não existe responde mais rápido
>
> Se o sistema só calcula o hash quando o usuário existe, a resposta de 5 ms conta que aquele e-mail não tem cadastro. Calcule sobre um resumo de mentira nesse caso, e use a mesma mensagem.
