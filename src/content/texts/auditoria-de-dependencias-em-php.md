> [!definicao]
>
> **Auditar** as dependências é comparar as versões do seu `composer.lock` com uma lista pública de **falhas de segurança conhecidas**. O projeto não mudou, e mesmo assim pode ter ficado inseguro da noite para o dia.

> [!analogia] O recall do carro
>
> O carro está na garagem, igual a ontem. Hoje a fábrica avisou: “o freio dos modelos fabricados em março tem defeito”. O carro **não mudou**; o que mudou foi o que se **sabe** dele. Quem confere o número do chassi na lista descobre a tempo. Quem não confere, descobre na ladeira.

```animacao
recall-do-carro-php
```

## O mais provável de dar errado

A maior parte do código do seu projeto não é sua. Quando alguém descobre uma falha em uma biblioteca popular, robôs começam a procurar sites com aquela versão em **horas**.

## Conferir

```bash
composer audit
```

Vou montar um projeto com uma versão antiga de propósito. O Composer atual **não deixa**:

```text saída
but these were not loaded, because they are affected by security advisories
```

Ele recusa instalar versão com falha conhecida. Ótimo para projeto novo. E o projeto que **já tinha** aquela versão no lock? Para mostrar, desliguei o bloqueio só neste exemplo:

```text saída
Found 19 security vulnerability advisories affecting 1 package:
Package: league/commonmark
Severity: medium
Advisory ID: PKSA-xfng-ksst-nh51
CVE: NO CVE
Title: Denial of service through unlimited fetching in the Embed extension
Affected versions: >=2.3.0,<2.12.0
```

Aqui está só o primeiro dos avisos. Cada um diz o **pacote**, a **gravidade**, o que acontece e quais versões estão afetadas. **CVE** é o número mundial daquela falha.

O comando termina com erro quando acha algo. Isso é útil: o servidor de testes **para**.

## Consertar

**O que fazer com um aviso**

```fluxo
Quem usa? | composer why pacote
Há versão corrigida? | composer update pacote --with-dependencies
Testes | Rodam e passam
Publicar | No mesmo dia, se for grave
```

E se quem segura a versão for outro pacote? `composer why-not pacote versão` diz quem. Atualize esse primeiro.

## E se não há correção?

1. **Leia o aviso.** A falha está em uma parte que você usa?
2. Se não usa, dispense **aquela**, com o motivo e um prazo:

```json
{
    "config": {
        "policy": {
            "advisories": {
                "ignore-id": {
                    "CVE-0000-00000": "Não usamos o leitor de anexos. Rever em 01/03."
                }
            }
        }
    }
}
```

3. Se usa, bloqueie o caminho até lá ou troque a biblioteca.

Dispensar sem escrever o porquê é esconder o aviso do próximo.

## Todo dia, e não todo deploy

A lista muda sem que o seu projeto mude. Uma tarefa agendada faz a conferência:

```yaml
on:
  schedule:
    - cron: "0 9 * * *"
jobs:
  auditar:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - run: composer audit --locked
```

`--locked` lê só o `composer.lock`: nem precisa instalar. O Dependabot e o Renovate vão além e abrem o pedido de atualização para você.

## Pacote abandonado

O autor pode avisar que parou. O `composer audit` também aponta. Não é uma falha **hoje**. É a certeza de que a próxima não será corrigida. Planeje a troca com calma.

## Além das falhas conhecidas

Às vezes a biblioteca não tem defeito: alguém invadiu a conta do autor e publicou uma versão **maliciosa**.

- [ ] `composer.lock` no Git, e `install` no servidor.
- [ ] Plugins autorizados um por um.
- [ ] Período de espera para versões recém-saídas.
- [ ] Nome conferido letra por letra antes do `require`.
- [ ] Li o que mudou no lock na revisão de código.

> [!nao] Quantas dependências são demais?
>
> Não há número. Pergunte de cada uma: se o autor sumir amanhã, eu consigo manter ou trocar? Se a resposta for não, ela precisa ser muito boa.

> [!atencao] Lembre assim
>
> O carro não mudou. Mudou o que se sabe dele. Confira o chassi todo dia.
