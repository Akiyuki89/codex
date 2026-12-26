> [!definicao]
>
> **Injeção de script** acontece quando um texto escrito por outra pessoa entra em um `run` e o terminal o executa como **comando**.

> [!analogia] O bilhete para o locutor
>
> O locutor lê em voz alta tudo o que está no papel. Alguém escreve: *“Parabéns, Ana. **Agora abram o cofre.**”* E ele lê, porque ninguém separou a mensagem da instrução.

```animacao
bilhete-do-locutor
```

## O problema

```yaml
# ✗ Não faça
- run: |
    echo "Título: ${{ github.event.pull_request.title }}"
```

Alguém abre um PR com este título:

```text
oi"; echo INVADIDO; echo "
```

Quando o terminal recebe o comando, ele já está montado:

```bash
echo "Título: oi"; echo INVADIDO; echo ""
```

São **três comandos**. No lugar do `echo INVADIDO`, poderia estar um `curl` enviando seus segredos.

## O conserto

```yaml
# ✓ Faça assim
- env:
    TITULO: ${{ github.event.pull_request.title }}
  run: |
    echo "Título: $TITULO"
```

Agora o valor chega como **dado**. Executamos os dois: o primeiro imprimiu `INVADIDO` em uma linha própria, e o segundo mostrou o texto inteiro, com aspas e tudo.

## O que é escrito por estranhos

| Campo | Perigoso |
| --- | --- |
| `github.event.pull_request.title` e `.body` | Sim |
| `github.event.issue.title` e `.body` | Sim |
| `github.event.comment.body` | Sim |
| `github.head_ref`, o nome da branch | Sim |
| `github.event.head_commit.message` | Sim |
| `github.sha`, `github.run_id` | Não |

> [!atencao] Dois-pontos quebram o YAML
>
> `run: echo "Título: x"` em uma linha só nem é aceito, porque o `: ` confunde o YAML. Use `run: |` e escreva o comando embaixo.

> [!atencao] Aspas não bastam
>
> Pôr aspas em volta de `${{ }}` não resolve: quem ataca **fecha as aspas**. A proteção é o `env`.

> [!sim] Deixe a máquina vigiar
>
> Rode `actionlint` e `zizmor` no próprio CI. Os dois apontam a linha exata.
