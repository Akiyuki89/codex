> [!definicao]
>
> **SAST** é a análise do código **parado**, sem executar, procurando padrões perigosos. O que ele é e como se compara aos outros está em [SAST, DAST e SCA](/conceitos/sast-dast-e-sca). Aqui, o que decide se ele ajuda ou é desligado em um mês: a **quantidade de ruído**.

> [!analogia] O corretor ortográfico novo
>
> No primeiro dia, ele sublinha de vermelho o livro **inteiro**: nomes, gírias, a receita da avó. Você desliga. Outro corretor sublinha só o que você **acabou** de digitar, e só quando tem certeza. Esse, você nem percebe que usa.

```animacao
corretor-ortografico
```

## O projeto antigo

O portal tem anos. Rodamos o **Semgrep** com uma regra nossa, que proíbe montar SQL com texto:

```yaml regras/sql.yml
rules:
  - id: sql-montado-com-texto
    languages: [python]
    severity: ERROR
    message: >-
      Valor dentro do SQL. Use consulta("... WHERE id = :id", id=valor).
      Dúvidas: canal #seguranca.
    patterns:
      - pattern-either:
          - pattern: $B.execute(f"...{$X}...", ...)
          - pattern: $B.execute("..." + $X, ...)
          - pattern: $B.execute("..." % $X, ...)
      - pattern-not: $B.execute(f"...{consts.$C}...", ...)
```

Leia a regra em voz alta: “qualquer coisa que chame `execute` com um texto que tenha um valor dentro, menos quando o valor é uma constante nossa”. Ela entende a **estrutura** do código. Uma busca por palavras não saberia.

```bash
semgrep scan --config regras portal
```

```text saída
portal/antigo.py
   ❯❯❱ regras.sql-montado-com-texto
      ❰❰ Blocking ❱❱
      Valor dentro do SQL. Use consulta("... WHERE id = :id", id=valor). Dúvidas: canal #seguranca.
        2┆ return banco.execute(f"SELECT * FROM alunos WHERE n = {n}")
        ⋮┆----------------------------------------
        6┆ return banco.execute("SELECT * FROM turmas WHERE t = '%s'" % t)
        ⋮┆----------------------------------------
       10┆ return banco.execute("SELECT * FROM notas WHERE n = " + n)
```

Três achados no código antigo. A função `lista` ficou de fora, por causa da exceção. Em um sistema de verdade, seriam trezentos.

## Só o que é novo

Reprovar por causa de código escrito há cinco anos, por outra pessoa, é injusto e inútil. Compare com o ponto de partida:

```bash
semgrep scan --config regras --baseline-commit main --error portal
```

```text saída
portal/novo.py
   ❯❯❱ regras.sql-montado-com-texto
      ❰❰ Blocking ❱❱
      Valor dentro do SQL. Use consulta("... WHERE id = :id", id=valor). Dúvidas: canal #seguranca.
        2┆ return banco.execute(f"SELECT * FROM boletins WHERE aluno = {aluno}")
código de saída: 1
```

**Um** achado, no arquivo que a pessoa acabou de escrever, com o conserto na mensagem. `--error` faz o programa terminar com 1, e a esteira para.

Os três antigos vão para uma lista, com dono e prazo. O portal melhora um pouco por mês, sem parar ninguém.

## Que regras ligar

| Fase | Ligue | Se acusar |
| --- | --- | --- |
| mês 1 | 5 a 10 regras de altíssima certeza | **reprova** o código novo |
| mês 2–3 | conjunto recomendado para a sua linguagem | só **comenta** no pedido |
| depois | promova as que quase nunca erram | reprova |

Conte, por regra, quantos avisos foram **aceitos** e quantos foram **ignorados**. Mais de um em cada cinco ignorados? Conserte a regra ou desligue-a. Ferramenta que mente perde o direito de ser ouvida.

## A mensagem é metade do trabalho

| Ruim | Boa |
| --- | --- |
| “CWE-89 detected” | “Valor dentro do SQL. Use `consulta(... :id, id=valor)`.” |
| link para um manual de 40 páginas | o trecho certo, para copiar |

## Exceções

Às vezes a pessoa tem razão. O Semgrep aceita um comentário na linha:

```py
banco.execute(f"SELECT {coluna} FROM t")  # nosemgrep: sql-montado-com-texto  -- coluna vem de lista fixa, linha 12
```

Combine: **sempre** com o nome da regra e o motivo. A revisão de código olha as exceções novas. Uma vez por trimestre, releia todas.

## A regra também precisa de teste

O Semgrep testa regras com um arquivo de exemplos. `ruleid` marca o que **deve** acusar, e `ok`, o que não deve:

```py exemplo.py
# ruleid: sql-montado-com-texto
banco.execute(f"SELECT * FROM a WHERE n = {n}")

# ok: sql-montado-com-texto
banco.execute("SELECT * FROM a WHERE n = ?", (n,))

# ruleid: sql-montado-com-texto
sql = f"SELECT * FROM a WHERE n = {n}"
banco.execute(sql)
```

O resultado:

```text saída
0/1: 1 unit tests did not pass:
✖ sql-montado-com-texto
missed lines: [8], incorrect lines: []
```

O teste **reprovou a nossa regra**: ela deixou passar a linha 8, em que o texto é montado antes e usado depois. Descobrir isso aqui é muito melhor que descobrir em um incidente. Acrescentamos o caso:

```yaml
          - pattern: |
              $S = f"...{$X}..."
              ...
              $B.execute($S, ...)
```

```text saída
1/1: ✓ All tests passed
```

## O que ele não vê

Falta de permissão, regra de negócio errada, dois pedidos ao mesmo tempo. Para isso há [testes](/conceitos/testes-de-seguranca-automatizados) e [gente](/conceitos/revisao-de-codigo-com-olhos-de-seguranca).

- [ ] Só o código novo reprova
- [ ] Mensagem com o conserto
- [ ] Exceção com motivo
- [ ] Conta de avisos ignorados, por regra

> [!nao] Ligar tudo no máximo
>
> “Quanto mais regras, mais seguro.” O contrário: o aviso certo some no meio de duzentos. Cinco regras lidas valem mais.

> [!atencao] Transforme incidente em regra
>
> Achou uma falha de verdade? Escreva a regra que a pegaria e rode no código inteiro. É comum aparecerem duas irmãs.
