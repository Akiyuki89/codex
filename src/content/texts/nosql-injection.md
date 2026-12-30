> [!definicao]
>
> **NoSQL injection** acontece quando um valor vindo de fora, em vez de um dado simples, chega como **parte da consulta** de um banco não relacional. No MongoDB, isso costuma ser um **objeto com operador**.

> [!analogia] O bilhete no lugar do nome
>
> A ficha pede: *nome*. Quase todos escrevem “Ana”. Alguém prende ali um bilhete: *qualquer nome que comece com A*. Se a secretária lê a ficha ao pé da letra, sai procurando por todas as Anas, Alices e Alines. O campo aceitava um nome. Ninguém disse que não aceitava uma ordem.

```animacao
bilhete-no-lugar-do-nome
```

## Por que o banco obedece

No MongoDB, a consulta **é** um objeto. Comparar com um texto é uma coisa. Comparar com um objeto cujo nome de campo começa com `$` é outra: vira uma condição, como “maior que” ou “diferente de”.

Formulários e JSON permitem mandar objetos. Se o programa repassa o que chegou, sem olhar o tipo, quem envia escreve um pedaço da consulta.

Um banco de mentira, de poucas linhas, mostra o mecanismo:

```py mini.py
PEDIDOS = [{"id": 1, "aluno": "ana", "valor": 8}, {"id": 2, "aluno": "caio", "valor": 40}]
OPERADORES = {"$gt": lambda a, b: a > b, "$ne": lambda a, b: a != b}

def confere(valor, condicao):
    if isinstance(condicao, dict):                       # um objeto vira pergunta
        return all(OPERADORES[o](valor, v) for o, v in condicao.items())
    return valor == condicao

def buscar(filtro):
    return [d["id"] for d in PEDIDOS if all(confere(d[c], v) for c, v in filtro.items())]

def rota_ingenua(corpo):
    return buscar({"aluno": corpo["aluno"]})

def rota_com_tipo(corpo):
    aluno = corpo.get("aluno")
    if not isinstance(aluno, str) or not aluno.isalnum() or len(aluno) > 40:
        return "400: aluno precisa ser um texto simples"
    return buscar({"aluno": aluno})

for corpo in ({"aluno": "ana"}, {"aluno": {"$gt": ""}}):
    print(f"{str(corpo):<26} ingênua: {str(rota_ingenua(corpo)):<8} com tipo: {rota_com_tipo(corpo)}")
```

O resultado:

```text saída
{'aluno': 'ana'}           ingênua: [1]      com tipo: [1]
{'aluno': {'$gt': ''}}     ingênua: [1, 2]   com tipo: 400: aluno precisa ser um texto simples
```

“Maior que vazio” é verdade para qualquer texto, e a rota ingênua devolveu os pedidos de todos. Uma única linha, conferindo que é **texto**, fecha o caso.

## Onde aparece

- tela de entrada que recebe JSON;
- filtros de busca repassados inteiros: `find(req.query)`;
- endereço no formato `?aluno[campo]=...`, que alguns frameworks transformam em objeto sozinhos;
- o operador `$where` e funções parecidas, que executam **código** no banco. Não use com nada de fora. Melhor: desligue.

A terceira linha surpreende. O Express 4 fazia isso por padrão com o endereço. Na versão 5, o leitor padrão é mais simples. Confira o seu.

## O conserto, em camadas

**1. Esquema na entrada.** A biblioteca de validação da sua linguagem descreve o que se espera e recusa o resto:

```js
const Entrada = z.object({
  aluno: z.string().regex(/^[a-z0-9]{1,40}$/),
  limite: z.number().int().min(1).max(50).default(20),
}).strict();
```

O `.strict()` recusa **campos a mais**, o que também evita a atribuição em massa, em que alguém muda um campo que a tela nem mostra.

**2. Monte a consulta campo a campo.** Nunca passe o corpo inteiro.

**3. Trava na biblioteca.** O Mongoose tem `sanitizeFilter`, que trata operadores vindos de fora como valor. É rede de segurança, e não o conserto.

**4. Conta com pouco poder** no banco, como em qualquer [outro](/conceitos/sql-injection-do-erro-ao-banco-no-laboratorio).

## E os outros bancos?

A ideia se repete com outra roupa:

| Banco | O que vigiar |
| --- | --- |
| Redis | comando montado com texto; scripts Lua com valor concatenado |
| Elasticsearch | corpo da busca repassado do navegador |
| Neo4j | Cypher montado com texto; use parâmetros |
| LDAP | filtro montado com texto; use a função de escape da biblioteca |

A pergunta que serve para todos: **algo de fora consegue mudar a forma da pergunta, ou só o valor?**

## Reconhecer

No registro, procure `$` onde deveria haver um nome, ou um campo de texto que chegou como objeto. Quando a validação existe, a própria **recusa** é o alarme: uma tela normal nunca manda objeto no campo “aluno”.

- [ ] Todo corpo e todo parâmetro passam por esquema.
- [ ] `$where` desligado (`javascriptEnabled: false`).
- [ ] Busca no código por `find(req.` e parecidos.
- [ ] Teste automático: campo de texto recebendo objeto espera 400.

> [!nao] Banco de brinquedo
>
> O `mini.py` imita dois operadores para mostrar a ideia. O MongoDB não foi usado aqui.

> [!atencao] Um teste por formulário
>
> Para cada campo de texto da API, mande um número, uma lista e um objeto vazio. Os três devem dar 400. Se algum der 500, há uma conferência faltando.

## Fontes

- [OWASP WSTG: injeção NoSQL](https://owasp.org/www-project-web-security-testing-guide/)
- [MongoDB: lista de segurança](https://www.mongodb.com/docs/manual/administration/security-checklist/)
- [Mongoose: `sanitizeFilter`](https://mongoosejs.com/docs/6.x/docs/api/mongoose.html)
