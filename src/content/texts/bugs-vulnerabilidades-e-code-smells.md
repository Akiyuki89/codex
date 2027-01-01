> [!definicao]
>
> O SonarQube separa cada problema pelo **estrago** que ele faz. **Bug** quebra o funcionamento. **Vulnerabilidade** abre uma porta para quem tem má intenção. **Code smell**, o "mau cheiro", não quebra nada hoje: deixa o código **difícil de entender e de mudar**.

> [!analogia] Freio, tranca e bagunça
>
> Freio que não freia é **bug**: o carro falha com você dentro. Porta que não tranca é **vulnerabilidade**: o carro anda bem, mas qualquer um leva. Fiação toda da mesma cor, sem etiqueta, é **code smell**: funciona, e a próxima pessoa a mexer leva o dia para achar um fio.

```animacao
freio-tranca-e-fiacao-sonar
```

## Veja os três no mesmo arquivo

```js src/ordem.js
import { createHash } from 'node:crypto'

// 1. compara com ele mesmo: a condição nunca muda
export function podeEntregar(ordem) {
  if (ordem.paga === ordem.paga) {
    return true
  }
  return false
}

// 2. md5 para guardar senha: dá para descobrir a senha a partir do resultado
export function guardarSenha(senha) {
  return createHash('md5').update(senha).digest('hex')
}

// 3. sobra uma variável, e o nome não diz nada
export function soma(itens) {
  const x = 10
  let total = 0
  for (const item of itens) total += item.preco
  return total
}
```

Analisado no SonarQube, com o [perfil completo de regras](/conceitos/quality-profiles), o resultado foi:

```text o que o servidor achou
src/ordem.js:5  javascript:S6679  RELIABILITY MEDIUM
    Use 'Number.isNaN()' to check for 'NaN' value
src/ordem.js:5  javascript:S1764  RELIABILITY MEDIUM
    Correct one of the identical sub-expressions on both sides of operator "==="
src/ordem.js:5  javascript:S1126  MAINTAINABILITY LOW
    Replace this if-then-else flow by a single return statement.
src/ordem.js:13  javascript:S4790  SECURITY HIGH
    Make sure this weak hash algorithm is not used in a sensitive context here.
src/ordem.js:18  javascript:S1854  MAINTAINABILITY MEDIUM
    The value assigned to "x" is never read. Use it or remove this assignment.
src/ordem.js:18  javascript:S1481  MAINTAINABILITY LOW
    Remove the declaration of the unused 'x' variable.
```

## Dois vocabulários

O SonarQube tem dois **modos**, e a pessoa que administra escolhe um para o servidor inteiro:

| Modo padrão (Standard Experience) | Modo MQR (Multi-Quality Rule) |
| --- | --- |
| Bug | Afeta a **confiabilidade** (Reliability) |
| Vulnerability | Afeta a **segurança** (Security) |
| Code smell | Afeta a **manutenibilidade** (Maintainability) |
| Cada problema tem **um** tipo | Um problema pode afetar **mais de uma** |
| Blocker, Critical, Major, Minor, Info | Blocker, High, Medium, Low, Info |

O MQR nasceu porque a vida não cabe em uma gaveta só: uma função impossível de entender também esconde bugs. Neste servidor novo, o modo é:

```text modo desta instalação
sonar.multi-quality-mode.enabled = true
```

`true` quer dizer MQR.

## Por onde começar a corrigir

```ramos
Uma lista enorme na tela
Vulnerabilidade em código novo -> Agora
Bug em código novo -> Antes do merge
Code smell em código novo -> Antes do merge, se for rápido
Qualquer coisa em código antigo que ninguém toca -> Deixe quieto por enquanto
Code smell em arquivo que muda toda semana -> Aproveite a próxima mudança
```

> [!nao] Não compare as quantidades
>
> Um projeto com 3 vulnerabilidades e 10 code smells está pior do que outro com 400 code smells. Some gravidade, não itens. É o que as [notas de A a E](/conceitos/notas-de-a-a-e) fazem.

> [!atencao] Freio, tranca, fiação
>
> Bug falha com você dentro, vulnerabilidade deixa a porta aberta, e code smell cobra de quem vier consertar.
