> [!definicao]
>
> No **GraphQL**, o cliente escreve em uma consulta exatamente os dados que quer, e tudo passa por **um** endereço. As defesas baseadas em rota, como limite por caminho e regra de proxy, enxergam pouco.

> [!analogia] O bufê por escrito
>
> No restaurante comum, há doze pratos no cardápio. Aqui, a pessoa escreve em um papel o que quiser: *arroz, e o arroz de quem está ao lado, e o do vizinho do vizinho*. A cozinha adora a flexibilidade, até ler um papel de quatro metros. Quem precisa de tesoura é o garçom.

```animacao
bufe-por-escrito
```

## O que muda para quem testa

| No REST | No GraphQL |
| --- | --- |
| uma rota por assunto | um endereço, `/graphql` |
| 403 na rota | 200, com `errors` dentro |
| campos fixos | o cliente escolhe |
| um pedido, uma operação | várias, com apelidos (*alias*) |
| lista de rotas | esquema (*schema*) |

A segunda linha quebra muito alarme. Se o monitor só olha o código, um dia inteiro de recusas aparece como sucesso. Conte os `errors`.

## Permissão em cada caminho

O mesmo dado tem **vários** caminhos até ele:

```text
aluno(id: 42) { laudo }
turma(id: "7A") { alunos { laudo } }
eu { turma { alunos { laudo } } }
```

Se a conferência está na primeira entrada, as outras duas passam. Ela precisa morar no **campo** `laudo`, ou na camada que busca o dado. Teste um campo sensível por **todos** os caminhos que levam a ele. O esquema mostra quais são.

Esse é o achado mais comum, e nenhum limite resolve.

## Medir antes de responder

Uma consulta pequena no tamanho pode ser enorme no trabalho. Um medidor simples olha profundidade, apelidos e uma estimativa de itens:

```py mede.py
import re

LIMITES = {"profundidade": 6, "campos": 50, "itens": 1000}

def mede(q):
    fundo = nivel = campos = 0
    itens, pilha, mult = 1, [], 1
    for t in re.findall(r"\(.*?\)|[{}]|\w+(?=\s*(?:[({\s}]|$))", q):
        if t == "{":
            nivel += 1
            fundo = max(fundo, nivel)
            pilha.append(mult)
        elif t == "}":
            nivel -= 1
            mult = pilha.pop()
        elif t.startswith("("):
            m = re.search(r"primeiros:\s*(\d+)", t)
            mult *= int(m[1]) if m else 1
            itens = max(itens, mult)
        else:
            campos += 1
    return {"profundidade": fundo, "campos": campos, "itens": itens}

for nome, q in {
    "tela de notas": "{ eu { nome turma { nome } } }",
    "lista da turma": "{ turma(id: 7) { alunos(primeiros: 40) { nome } } }",
    "turmas de turmas": "{ turmas(primeiros: 50) { alunos(primeiros: 50) { amigos(primeiros: 50) { nome } } } }",
    "repetida": "{ " + " ".join(f"a{i}: eu {{ nome }}" for i in range(60)) + " }",
}.items():
    m = mede(q)
    passou = [k for k in LIMITES if m[k] > LIMITES[k]]
    print(f"{nome:<18}{len(q):>5} letras  {str(m):<56}{'RECUSA: ' + ', '.join(passou) if passou else 'ok'}")
```

O resultado:

```text saída
tela de notas        30 letras  {'profundidade': 3, 'campos': 4, 'itens': 1}            ok
lista da turma       51 letras  {'profundidade': 3, 'campos': 3, 'itens': 40}           ok
turmas de turmas     86 letras  {'profundidade': 4, 'campos': 4, 'itens': 125000}       RECUSA: itens
repetida           1013 letras  {'profundidade': 2, 'campos': 120, 'itens': 1}          RECUSA: campos
```

A terceira tem menos de cem letras e pede até **125 mil** itens. A quarta é rasa e repete a mesma pergunta sessenta vezes, com apelidos. Se a pergunta fosse “confira este código de acesso”, o limite por pedido contaria **um**.

Não use este medidor: ele erra em casos reais. O artigo de [limites](/conceitos/limites-no-graphql) mostra as bibliotecas.

## A defesa mais forte: perguntas conhecidas

Se o GraphQL serve **ao seu** site e ao **seu** aplicativo, você sabe todas as consultas que eles fazem. Registre-as na hora de publicar e aceite só essas. Chamam-se **documentos confiáveis** (*trusted documents*):

```py lista.py
import hashlib

resumo = lambda q: hashlib.sha256(q.encode()).hexdigest()[:12]
CONHECIDAS = {resumo(q): q for q in ("{ eu { nome turma { nome } } }", "{ avisos { texto } }")}

def atende(pedido):
    q = CONHECIDAS.get(pedido.get("documento", ""))
    return f"executa {q}" if q else "400: consulta desconhecida"

print(atende({"documento": resumo("{ avisos { texto } }")}))
print(atende({"query": "{ turmas { alunos { laudo } } }"}))
```

O resultado:

```text saída
executa { avisos { texto } }
400: consulta desconhecida
```

O cliente nem manda a consulta. Manda o código dela. Não confunda com *automatic persisted queries*, que guardam **qualquer** consulta para economizar rede. Aquilo é desempenho, e não defesa.

Se a API é **pública**, para terceiros, isso não serve. Ficam os limites, o custo por conta e a permissão nos campos.

## Esconder o esquema?

Desligar a **introspecção** em produção atrapalha quem olha. Um esquema escondido com permissão furada continua furado. Trate como arrumação, desligue também as sugestões do tipo “você quis dizer…”, e gaste a energia nos campos.

## Conferência

- [ ] Campo sensível testado por todos os caminhos.
- [ ] Profundidade, custo e itens por página com máximo.
- [ ] Apelidos e lotes limitados, em especial em entrada e código.
- [ ] Alterações só por POST, com defesa de [CSRF](/conceitos/csrf-no-laboratorio-e-samesite).
- [ ] Documentos confiáveis, se só os seus programas usam.
- [ ] Alarme que conta `errors`, por nome de operação e conta.

Há [laboratórios de GraphQL](https://portswigger.net/web-security/graphql) na Web Security Academy.

> [!nao] Medidor de papel
>
> Os dois programas mostram a ideia, sem um servidor GraphQL. A trilha de GraphQL do CODEX tem o servidor completo.

> [!atencao] Nome em toda operação
>
> Peça que toda consulta tenha nome: `query TelaDeNotas`. Sem nome, o registro diz “alguém perguntou algo”. Com nome, diz qual tela.

## Fontes

- [GraphQL: segurança](https://graphql.org/learn/security/)
- [OWASP: GraphQL](https://cheatsheetseries.owasp.org/cheatsheets/GraphQL_Cheat_Sheet.html)
