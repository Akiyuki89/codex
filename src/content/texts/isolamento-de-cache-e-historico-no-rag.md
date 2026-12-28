> [!definicao]
>
> **Isolar** é garantir que nada derivado de um cliente chegue a outro. O documento é só o começo: a **resposta pronta**, a **conversa** e o **log** são cópias dele.

> [!analogia] Duas Anas na cafeteria
>
> O rapaz do balcão grita: “café da **Ana**!”. Duas pessoas levantam. A primeira pega, e era o da outra, com leite, para quem tem alergia. O café estava certo, a máquina estava certa. O **nome no copo** é que era pequeno demais. “Ana, mesa 4, sem leite” resolvia.

```animacao
duas-anas-na-cafeteria-ml
```

## Cache por cliente, permissões e versão

Guardar respostas prontas economiza tempo e dinheiro. A **chave** é o nome no copo. Veja o estrago de uma chave curta:

```py cache.py
import hashlib, json
politicas = {"aurora": "30 dias", "boreal": "10 dias"}
def responder(tenant, pergunta): return f"Reembolso em até {politicas[tenant]}."

cache = {}
def com_chave(chave, tenant, pergunta):
    if chave not in cache: cache[chave] = responder(tenant, pergunta)
    return cache[chave]

p = "qual o prazo de reembolso?"
print("aurora:", com_chave(p, "aurora", p))
print("boreal:", com_chave(p, "boreal", p), "<- resposta da outra loja")
```

```text
aurora: Reembolso em até 30 dias.
boreal: Reembolso em até 30 dias. <- resposta da outra loja
```

A busca estava filtrada, o banco tinha política, e o vazamento veio pelo **atalho**. A chave precisa conter **tudo o que muda a resposta**:

```py cache.py
def chave(sessao, pergunta, versao_corpus, modelo="gerador-1"):
    partes = {
        "tenant": sessao["tenant"],
        "grupos": sorted(sessao["grupos"]),
        "corpus": versao_corpus,
        "modelo": modelo,
        "pergunta": " ".join(pergunta.lower().split()),
    }
    return hashlib.sha256(json.dumps(partes, sort_keys=True).encode()).hexdigest()[:16]

base = {"tenant": "aurora", "grupos": ["loja"]}
casos = {
    "a mesma": (base, p, 41),
    "espaço e maiúscula": (base, "Qual o  prazo de reembolso?", 41),
    "outro cliente": ({**base, "tenant": "boreal"}, p, 41),
    "outro grupo": ({**base, "grupos": ["loja", "gerencia"]}, p, 41),
    "acervo mudou": (base, p, 42),
}
primeira = chave(base, p, 41)
for nome, args in casos.items():
    print(
        f"{nome:<20} {chave(*args)} {'reaproveita' if chave(*args) == primeira else 'calcula de novo'}"
    )
```

```text
a mesma              83f031474b49fb6b reaproveita
espaço e maiúscula   83f031474b49fb6b reaproveita
outro cliente        1dc1c783a8acbc86 calcula de novo
outro grupo          0d53955aa6f368a8 calcula de novo
acervo mudou         381a2207e0850cac calcula de novo
```

- **Grupos**: a resposta da gerência pode citar a comissão. O balconista não pode recebê-la pronta.
- **Versão do corpus**: subiu a versão, todas as respostas antigas ficam sem dono. É a forma mais barata de [invalidar](/conceitos/sincronizar-o-indice-do-rag).

O **cache semântico**, que reaproveita respostas de perguntas *parecidas*, exige cuidado dobrado. “Prazo de troca” e “prazo de reembolso” ficam perto no espaço dos vetores. A busca por semelhança tem de rodar **só dentro** do mesmo cliente e grupo, e ainda assim erra. Meça antes.

## Histórico por usuário e sessão

A conversa contém o que a pessoa perguntou e o que o sistema mostrou. O número da sessão vem do navegador, e **número não é permissão**:

```py historico.py
conversas = {"s-100": {"tenant": "aurora", "usuario": "ana", "mensagens": ["prazo de reembolso?"]},
             "s-200": {"tenant": "boreal", "usuario": "rui", "mensagens": ["fornecedor novo?"]}}

def abrir(sessao, id_conversa):
    c = conversas.get(id_conversa)
    if c is None or (c["tenant"], c["usuario"]) != (sessao["tenant"], sessao["usuario"]):
        return "não encontrada"                 # a mesma resposta para "não existe" e "não é sua"
    return c["mensagens"]

ana = {"tenant": "aurora", "usuario": "ana"}
for id_ in ("s-100", "s-200", "s-999"): print(id_, abrir(ana, id_))
```

```text
s-100 ['prazo de reembolso?']
s-200 não encontrada
s-999 não encontrada
```

O histórico também **entra no contexto** da próxima pergunta. Se a pessoa perdeu acesso a um documento na terça, a conversa de segunda ainda tem o texto dele. Guarde os **identificadores** dos trechos citados e confira o acesso antes de reaproveitar a conversa.

## Logs minimizados

Log costuma ter muitos leitores e pouca tranca. Registre o que ajuda a **investigar**, e não o conteúdo:

```py log.py
import hashlib, hmac, json
CHAVE_DO_LOG = b"outra-chave-so-do-log"
def apelido(x): return hmac.new(CHAVE_DO_LOG, x.encode(), hashlib.sha256).hexdigest()[:10]

def registrar(sessao, pergunta, ids, versao, ms):
    return {"tenant": sessao["tenant"], "usuario": apelido(sessao["usuario"]),
            "pergunta": apelido(pergunta), "tamanho": len(pergunta),
            "trechos": ids, "corpus": versao, "ms": ms}

linha = registrar({"tenant": "aurora", "usuario": "ana"}, "meu CPF é 000, e o reembolso?",
                  ["aurora/reembolso#2"], 41, 380)
print(json.dumps(linha, ensure_ascii=False, indent=1))
```

```text
{
 "tenant": "aurora",
 "usuario": "6b4fca77db",
 "pergunta": "f8b0bd36b9",
 "tamanho": 29,
 "trechos": [
  "aurora/reembolso#2"
 ],
 "corpus": 41,
 "ms": 380
}
```

Com os `ids` e a versão do acervo, dá para **reproduzir** a busca sem guardar o que a pessoa escreveu. O apelido com chave junta perguntas iguais e não deixa adivinhar o texto por tentativa. Quando precisar do texto para melhorar o sistema, peça consentimento, anonimize e defina quando apagar.

## Citação com acesso verificado

O link é uma porta. Quem confere é a página que **abre**, no momento do clique:

```py link.py
acesso = {"aurora/reembolso": {"tenant": "aurora", "grupos": {"loja"}}}
def abrir_fonte(sessao, id_):
    d = acesso.get(id_)
    ok = d and d["tenant"] == sessao["tenant"] and d["grupos"] & set(sessao["grupos"])
    return "200 mostra o trecho" if ok else "404"

ana, rui = {"tenant": "aurora", "grupos": ["loja"]}, {"tenant": "boreal", "grupos": ["loja"]}
print("ana:", abrir_fonte(ana, "aurora/reembolso"), "| rui:", abrir_fonte(rui, "aurora/reembolso"))
acesso["aurora/reembolso"]["grupos"] = {"gerencia"}               # o acesso foi revogado
print("ana, depois da revogação:", abrir_fonte(ana, "aurora/reembolso"))
```

```text
ana: 200 mostra o trecho | rui: 404
ana, depois da revogação: 404
```

Um link **pré-assinado** de armazenamento foge dessa regra: quem tem o endereço abre até ele vencer. Se precisar usar, dê minutos de validade, e não dias.

> [!sim] Liste todas as cópias
>
> Índice, cache, histórico, log, fila, cópia de segurança, painel de análise. Para cada uma: tem o cliente na chave? Quando é apagada?

> [!nao] Confiar no identificador difícil de adivinhar
>
> Um id longo e aleatório ajuda e não substitui a conferência. Links são encaminhados, e telas são fotografadas.

> [!atencao] O teste das duas Anas
>
> Faça **a mesma pergunta**, letra por letra, com dois clientes, um logo depois do outro. É o teste mais curto que existe para cache, e o que mais encontra problema.
