> [!definicao]
>
> **Testar uma API** é verificar se cada função responde **só** a quem deve, **só** com o que deve e em quantidade limitada, sem contar com nenhuma tela para esconder botões.

> [!analogia] O guichê das senhas de papel
>
> Você pega a senha 84. Por curiosidade, chega ao balcão e diz “sou o 83”. Se a atendente só olha o número, entrega o exame do 83. Ela nem é desatenta. Ninguém disse a ela que era preciso pedir um documento.

```animacao
guiche-das-senhas
```

## O que muda sem a tela

No site, o aluno não vê o botão “editar nota”. Na API, a função existe e tem endereço. Esconder o botão nunca protegeu nada. Por isso as três primeiras falhas da lista da OWASP para APIs são todas de **permissão**: por objeto, por identidade e por campo.

## A tabela antes do teste

Quem pode o quê? Escreva com quem conhece a regra:

| Função | aluno, o seu | aluno, de outro | professor da turma | sem entrar |
| --- | --- | --- | --- | --- |
| ler boletim | sim | **não** | sim | não |
| mudar nota | não | não | sim | não |

Montar a tabela já revela dúvidas. “Professor de **outra** turma pode ler?” Silêncio na sala. Ótimo, acharam uma.

## O programa que tenta tudo

Uma API pequena da escola, em `127.0.0.1`, com um erro plantado, e o teste que percorre a tabela:

```py api.py
import http.server
import json

DONO = {"501": "aluno1", "502": "aluno2"}
PAPEL = {"aluno1": "aluno", "aluno2": "aluno", "prof": "professor"}

class API(http.server.BaseHTTPRequestHandler):
    def responde(self, codigo):
        self.send_response(codigo)
        self.send_header("Content-Length", "0")
        self.end_headers()

    def trata(self):
        quem = self.headers.get("X-Conta-De-Teste")        # só para o exemplo; use sessão ou token de verdade
        boletim = self.path.rsplit("/", 1)[-1]
        if quem not in PAPEL:
            return self.responde(401)
        if self.command == "GET":
            return self.responde(200)                       # esqueceram de conferir o dono
        return self.responde(200 if PAPEL[quem] == "professor" else 403)

    do_GET = do_PUT = trata

    def log_message(self, *a):
        pass
```

```py matriz.py
import http.server
import importlib
import sys
import threading
import urllib.error
import urllib.request

modulo = importlib.import_module(sys.argv[1])
s = http.server.HTTPServer(("127.0.0.1", 0), modulo.API)
threading.Thread(target=s.serve_forever, daemon=True).start()

ESPERADO = [
    ("aluno1", "GET", "501", 200), ("aluno1", "GET", "502", 404), ("prof", "GET", "501", 200), (None, "GET", "501", 401),
    ("aluno1", "PUT", "501", 403), ("aluno1", "PUT", "502", 403), ("prof", "PUT", "501", 200), (None, "PUT", "501", 401),
]
erros = 0
for quem, metodo, boletim, quer in ESPERADO:
    p = urllib.request.Request(f"http://127.0.0.1:{s.server_port}/boletins/{boletim}", method=metodo,
                               headers={"X-Conta-De-Teste": quem} if quem else {})
    try:
        veio = urllib.request.urlopen(p).status
    except urllib.error.HTTPError as e:
        veio = e.code
    if veio != quer:
        erros += 1
        print(f"FALHOU  {quem or 'ninguém'} {metodo} boletim {boletim}: esperado {quer}, veio {veio}")
print(f"{sys.argv[1]}: {len(ESPERADO) - erros} de {len(ESPERADO)} combinações corretas")
```

O resultado:

```text saída
FALHOU  aluno1 GET boletim 502: esperado 404, veio 200
api: 7 de 8 combinações corretas

api_ok: 8 de 8 combinações corretas
```

A primeira versão tem um buraco, e o teste o achou pelo nome. A segunda confere o dono:

```py
if self.command == "GET":
    pode = PAPEL[quem] == "professor" or DONO[boletim] == quem
    return self.responde(200 if pode else 404)
```

O **404** no lugar de 403 evita confirmar que o boletim 502 existe.

Coloque esse programa na esteira. A próxima função nova que alguém esquecer de proteger aparece antes de ir ao ar.

## Além da permissão

- [ ] **Campo a mais na resposta.** A tela mostra o nome, e a API devolve também o CPF.
- [ ] **Campo a mais na entrada.** Mandar `"papel": "coordenador"` no cadastro muda algo?
- [ ] **Quantidade.** `?limite=1000000` responde?
- [ ] **Limite por conta**, e não só por origem.
- [ ] **Versão antiga.** A `/v1` ainda atende, sem as correções?
- [ ] **Documentação** aberta a quem não entrou.
- [ ] **Erro** sem pilha de chamadas.

O quinto item é o que mais surpreende em sistemas com anos de vida. Compare o que a documentação lista com o que o servidor de entrada **recebe** de verdade.

## O que vigiar

Uma conta pedindo identificadores em sequência, quase todos com 404 ou 403, está medindo a cerca. Um acerto no meio merece atenção na hora. Registre **conta, função, objeto e resultado**. Sem o objeto, não há como dizer o que foi lido.

> [!nao] API de brinquedo
>
> A identificação por um cabeçalho simples serve só para o exemplo caber na página. Nunca faça isso em um sistema de verdade.

> [!atencao] Uma função por dia
>
> Escreva a tabela e o teste para uma função de cada vez, começando pela que devolve dado pessoal. Em um mês, as vinte mais importantes estão vigiadas.

## Fontes

- [OWASP: API Security Top 10](https://owasp.org/API-Security/)
- [PortSwigger: testes de API](https://portswigger.net/web-security/api-testing)
