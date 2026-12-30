> [!definicao]
>
> No **IDOR**, o sistema aceita o número que veio no pedido sem perguntar **de quem é**. O teste usa duas contas suas: a primeira pede o que é da segunda. Deve ouvir não.

> [!analogia] O cabide da lavanderia
>
> O tíquete diz 41. Por curiosidade, alguém pede o 42, e o moço entrega o terno do vizinho. A loja tem tíquete, balcão, câmera e um letreiro *atendimento seguro*. Faltou uma pergunta de três palavras: *é o seu?*

```animacao
cabide-da-lavanderia
```

## O laboratório

Um servidor de verdade, em `127.0.0.1`, com quatro rotas e um defeito plantado em duas delas:

```py servidor.py
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

BOLETINS = {41: {"dono": "duda", "nota": 8}, 42: {"dono": "caio", "nota": 6}}
SESSOES = {"s-duda": "duda", "s-caio": "caio"}

class R(BaseHTTPRequestHandler):
    def responde(self, codigo, corpo):
        d = json.dumps(corpo, ensure_ascii=False).encode()
        self.send_response(codigo)
        self.send_header("Content-Length", str(len(d)))
        self.end_headers()
        self.wfile.write(d)

    def trata(self):
        quem = SESSOES.get(self.headers.get("X-Sessao", ""))
        if not quem:
            return self.responde(401, {})
        _, rota, numero, *resto = self.path.split("/")
        b = BOLETINS.get(int(numero))
        dono = b and b["dono"] == quem
        if self.command == "GET" and not resto:
            return self.responde(200, b) if dono else self.responde(404, {})
        if self.command == "GET" and resto == ["pdf"]:
            return self.responde(200, {"pdf": f"boletim de {b['dono']}"})      # esqueceu de conferir
        if self.command == "PUT":
            return self.responde(200, {"ok": True})                            # esqueceu também
        if self.command == "DELETE":
            return self.responde(204, {}) if dono else self.responde(404, {})

    do_GET = do_PUT = do_DELETE = trata

    def log_message(self, *a):
        pass

if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 8941), R).serve_forever()
```

A rota principal está correta. Quem a escreveu conhecia o assunto. As vizinhas, feitas depois, não herdaram o cuidado.

## O teste

O programa conhece o **dono** de cada objeto e faz os pedidos com a conta errada:

```py testa.py
import http.client

ROTAS = [("GET", "/boletins/{}"), ("GET", "/boletins/{}/pdf"), ("PUT", "/boletins/{}"), ("DELETE", "/boletins/{}")]

def pede(metodo, rota, sessao):
    c = http.client.HTTPConnection("127.0.0.1", 8941, timeout=3)
    c.request(metodo, rota, headers={"X-Sessao": sessao})
    return c.getresponse().status

falhas = 0
for metodo, molde in ROTAS:
    do_dono, do_outro = (pede(metodo, molde.format(42), s) for s in ("s-caio", "s-duda"))
    ruim = do_outro < 400
    falhas += ruim
    print(f"{metodo:<7}{molde:<20} dono {do_dono}   outra conta {do_outro}   {'FALHA' if ruim else 'ok'}")
print("falhas:", falhas)
```

O resultado:

```text saída
GET    /boletins/{}         dono 200   outra conta 404   ok
GET    /boletins/{}/pdf     dono 200   outra conta 200   FALHA
PUT    /boletins/{}         dono 200   outra conta 200   FALHA
DELETE /boletins/{}         dono 204   outra conta 404   ok
falhas: 2
```

Quatro detalhes desse teste:

1. a linha do **dono** precisa dar certo. Um 404 para todos também “passaria” no teste;
2. são duas contas de **mesmo papel**. Aluno contra aluno, e não só aluno contra direção;
3. **escrita** entra. Um IDOR em `PUT` muda nota alheia;
4. rodar em cada mudança custa segundos.

## Onde mais trocar

| Lugar | Exemplo |
| --- | --- |
| no corpo | `{"aluno_id": 42}` em um formulário |
| em cabeçalho ou cookie | `escola=3` |
| no meio do caminho | `/turmas/7A/alunos/42`: a turma é minha, o aluno não |
| em lista | `ids=41,42` |
| em tarefa demorada | `/exportacoes/9001`, com o arquivo pronto |
| em endereço de arquivo | `/enviados/recibo-42.pdf`, servido direto do disco |

O terceiro engana bons programadores. Confere-se a turma, e ninguém confere se o aluno **é daquela turma**.

## Provar sem invadir

Em um teste autorizado, use **duas contas criadas para isso** e pare no primeiro caso. Não percorra a sequência para “ver quantos são”. O número se descobre no código e no banco, por quem é dono deles. Um programa que baixa quinhentos boletins alheios para provar que dava é, na prática, o vazamento. O artigo sobre [exploração autorizada](/conceitos/exploracao-em-ambiente-autorizado) trata desse limite.

## Fechar

- a consulta leva o dono: `WHERE id = ? AND dono = ?`;
- a mesma função serve às quatro rotas, em vez de quatro lembranças;
- responda **404** para “não existe” e para “não é seu”. O 403 confirma que o número existe;
- número sorteado (UUID) atrapalha a adivinhação, e **não** substitui a conferência.

Depois, vá para o desenho em que [esquecer dá erro](/conceitos/autorizacao-que-nao-se-esquece), que é o conserto de verdade.

## Perceber

Uma conta que recebe muitos 404 em números **seguidos** está contando. Com o conserto feito, esse sinal aparece sozinho. Sem ele, eram 200, e o registro parecia normal. Mais um motivo para gravar **dono do objeto** e **quem pediu** na mesma linha.

- [ ] Tabela de rotas com dono e outra conta, no teste automático.
- [ ] Anexos, exportações e impressão na mesma tabela.
- [ ] Rota nova sem linha na tabela reprova a mudança.

Os laboratórios de [controle de acesso](https://portswigger.net/web-security/access-control) trazem casos prontos para praticar.

> [!nao] Laboratório local
>
> O servidor existe só para este artigo, com nomes inventados. A sessão em cabeçalho simplifica; no portal é cookie.

> [!atencao] Comece pelo PDF
>
> Se for testar uma rota só, escolha a de baixar ou imprimir. É quase sempre a mais nova, a mais distante e a menos conferida.

## Fontes

- [OWASP: prevenir IDOR](https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html)
