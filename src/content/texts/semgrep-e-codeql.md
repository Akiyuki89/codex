> [!definicao]
>
> **Semgrep** e **CodeQL** leem o código **sem executá-lo** e apontam trechos perigosos. O Semgrep compara com padrões escritos na própria linguagem. O CodeQL, do GitHub, transforma o programa em um banco de dados e responde a consultas sobre ele.

> [!analogia] O revisor de texto e o detetive
>
> O revisor passa os olhos e marca toda vez que alguém escreveu “fazem dois anos”. É rápido e não precisa conhecer a história. O detetive lê o livro inteiro para saber como a carta da página 12 chegou à gaveta da página 200.

```animacao
revisor-e-detetive
```

## Uma regra em seis linhas

Alguém da escola, para “resolver” um erro de certificado, desligou a conferência. Foi corrigido. Para que não volte:

```yaml regras.yaml
rules:
  - id: escola-certificado-ignorado
    languages: [python]
    severity: ERROR
    message: A conferência do certificado foi desligada. Corrija o certificado, não a conferência.
    pattern: requests.$METODO(..., verify=False, ...)
```

`$METODO` aceita qualquer nome, e `...` aceita quaisquer argumentos. O código a examinar:

```py boletos.py
import requests

BANCO = "https://banco.example"

def saldo(conta):
    return requests.get(f"{BANCO}/saldo/{conta}", timeout=5)

def emitir(dados):
    # verify=False  <- isto é só um comentário
    return requests.post(
        f"{BANCO}/boletos",
        json=dados,
        verify=False,
        timeout=5,
    )
```

```bash
semgrep scan --config regras.yaml boletos.py --json | jq -r '.results[] | "linha \(.start.line) a \(.end.line): \(.extra.message)"'
```

```text saída
linha 12 a 17: A conferência do certificado foi desligada. Corrija o certificado, não a conferência.
```

Um achado, em uma chamada espalhada por seis linhas. O comentário foi ignorado. O `grep` faria o contrário:

```bash
grep -n 'requests.*verify=False' boletos.py || echo "nada na mesma linha"
grep -c 'verify=False' boletos.py
```

```text saída
nada na mesma linha
2
```

Na primeira busca, nada. Na segunda, dois, e um deles é o comentário. O Semgrep entende a **estrutura**, não o texto.

## Onde o detetive ganha

```text
rota.py      nome = request.args["nome"]
servico.py   buscar(nome.strip())
banco.py     executar("... WHERE nome = '" + texto + "'")
```

Cada linha, sozinha, parece normal. O problema é o **caminho**: algo vindo de fora chega ao banco sem tratamento, passando por três arquivos. O CodeQL segue isso de ponta a ponta e mostra cada passo.

O preço: precisa montar o banco de dados do projeto, leva minutos, e a linguagem de consulta pede estudo. O Semgrep também segue caminhos, na edição livre dentro de uma mesma função, e entre arquivos na edição paga.

| | Semgrep | CodeQL |
| --- | --- | --- |
| Tempo | segundos | minutos |
| Escrever regra | uma tarde | semanas |
| Segue o dado entre arquivos | edição paga | sim |
| Licença | edição comunitária livre | grátis em código **aberto**; pago em fechado |

A última linha surpreende muita gente. Leia a licença antes de pôr na esteira da empresa.

## Regra que ensina

- [ ] Nasce de um erro **real** da casa.
- [ ] A mensagem diz **o que fazer**, e não só o que está errado.
- [ ] Vem com um exemplo que deve acusar e um que não deve.
- [ ] Começa como aviso. Vira bloqueio depois de um mês sem engano.
- [ ] Olha só o que **mudou** no pedido.

O último item evita o desastre comum: ligar tudo no projeto antigo, receber quatro mil achados e desligar na sexta. Detalhes em [sem afogar o time](/conceitos/sast-sem-afogar-o-time).

## O que nenhum dos dois vê

“Rosa pode ver o boletim de Caio?” O código está correto, a consulta é segura, e falta uma pergunta que ninguém escreveu. Regra de negócio pede [teste de permissão](/conceitos/quebra-de-controle-de-acesso-e-idor) e olho humano.

> [!nao] Um rodou
>
> O Semgrep examinou o arquivo em um contêiner sem rede. O CodeQL não foi executado, e a comparação vem da documentação.

> [!atencao] Uma regra por incidente
>
> Terminou um conserto? Pergunte: “dá para reconhecer isto olhando o código?”. Se der, escreva a regra na mesma semana.

## Fontes

- [Semgrep: escrever regras](https://semgrep.dev/docs/writing-rules/overview)
- [CodeQL: documentação](https://codeql.github.com/docs/)
