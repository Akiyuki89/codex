> [!definicao]
>
> Procurar em logs é **filtrar**: jogar fora o que é normal até sobrar o que merece uma pergunta. O `grep` escolhe **linhas**, o `awk` trabalha com **colunas**, e o `jq` lê **JSON**.

> [!analogia] Catar o feijão
>
> Antes de cozinhar, alguém espalha o **feijão** na mesa e cata as pedrinhas. Primeiro a **peneira** tira a poeira. Depois a mão separa por tamanho e cor. A pedra que preocupa é a que **parece feijão**. E quem cata com pressa joga fora feijão bom, ou quebra o dente no almoço.

```animacao
catar-feijao-cy
```

## O caso de hoje

Criamos dois arquivos para o portal de uma escola fictícia. O `portal.log` é do Nginx e tem 1.732 linhas. O `app.jsonl` é da aplicação, com um JSON por linha:

```text
192.0.2.10 - - [17/Nov/2026:08:00:13 +0000] "POST /login HTTP/1.1" 401 64 "-" "Mozilla/5.0"
{"hora": "2026-11-17T08:00:13Z", "evento": "login", "conta": "ana.reis", "ip": "192.0.2.10", "resultado": "falha"}
```

A pergunta: **alguém tentou adivinhar senhas?** No portal, senha errada responde `401`.

## grep: rápido e literal demais

```bash
grep -c 401 portal.log
awk '$9 == 401' portal.log | wc -l
```

```text
796
182
```

São **614 linhas de diferença**. O `grep` contou qualquer `401`: a turma 401 no endereço, respostas de 401 bytes. O `awk` olhou só a **nona coluna**, a do status. Se o relatório saísse com 796, a equipe correria atrás de gente inocente.

Use o `grep` para o que é texto único, e o `awk` para o que tem lugar certo.

## awk: contar por coluna

```bash
awk '$9 == 401 {print $1}' portal.log | sort | uniq -c | sort -rn
```

```text
    180 203.0.113.77
      2 192.0.2.10
```

Guarde esta receita: **escolha a coluna, ordene, conte, ordene pelo total**. Duas falhas são alguém com sono. Cento e oitenta são outra coisa. Em quanto tempo?

```bash
awk '$1 == "203.0.113.77" {print substr($4, 14, 5)}' portal.log | sort | uniq -c
```

```text
     47 10:14
     46 10:15
     46 10:16
     42 10:17
```

Quase uma por segundo, por quatro minutos. Não é uma pessoa digitando.

## jq: quando o log é JSON

No JSON, cada valor tem nome, e a coluna não muda de lugar:

```bash
jq -r 'select(.resultado == "falha") | .conta' app.jsonl | sort | uniq -c
```

```text
jq: parse error: Invalid string: control characters from U+0000 through U+001F must be escaped at line 7, column 2
      2 ana.reis
```

Só duas falhas? A linha 6 do arquivo foi **cortada no meio**, como acontece quando o disco enche ou o programa cai. O `jq` parou ali e não leu o resto. Quem olha só o último número conclui que está tudo bem.

Leia cada linha como texto e tente converter. A que não der, pule:

```bash
jq -rR 'fromjson? | select(.resultado == "falha") | [.conta, .ip] | @tsv' app.jsonl |
  sort | uniq -c | sort -rn
```

```text
    180 lia.souza	203.0.113.77
      2 ana.reis	192.0.2.10
```

Agora os dois arquivos concordam: 180 e 2. E sabemos **qual conta** era o alvo.

## A pergunta que decide a urgência

Alguma tentativa **deu certo**?

```bash
jq -cR 'fromjson? | select(.ip == "203.0.113.77" and .resultado == "ok")' app.jsonl
```

```text
{"hora":"2026-11-17T10:17:54Z","evento":"login","conta":"lia.souza","ip":"203.0.113.77","resultado":"ok"}
```

Deu. Isto deixou de ser curiosidade: encerre as sessões da conta, troque a senha, avise a Lia e veja o que foi acessado depois das 10:17:54.

## Cola de bolso

| Quero | Comando |
| --- | --- |
| Procurar texto exato, sem regex | `grep -F 'texto'` |
| Ver as linhas em volta | `grep -B3 -A3` |
| Procurar em log compactado | `zgrep` |
| Acompanhar ao vivo | `tail -F portal.log` com `grep --line-buffered` |
| Contar linhas quebradas do JSON | `jq -R 'select((fromjson? // null) == null)'` |

- [ ] Trabalhei em uma **cópia** do log
- [ ] A contagem bate por dois caminhos
- [ ] Sei quantas linhas foram ignoradas
- [ ] Conferi o fuso horário

> [!nao] Confiar no que o visitante escreveu
>
> O endereço da página e o navegador (`User-Agent`) são texto enviado por quem acessa. Servem de pista, e não de prova. Quem quer se esconder escreve o que quiser ali.

> [!atencao] Endereço IP não é pessoa
>
> Uma escola inteira pode sair por um só endereço, por causa do [NAT](/conceitos/nat). Antes de bloquear, veja se há tráfego normal vindo do mesmo lugar.
