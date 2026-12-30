> [!definicao]
>
> **DAST** é a conferência da aplicação **ligada**, pelo lado de fora: ela faz pedidos e lê as respostas. Não vê o código. Em troca, vê o resultado de **tudo junto**: programa, servidor, configuração e o que ficou esquecido.

> [!analogia] Dar a volta na casa antes de viajar
>
> A planta está ótima, e as fechaduras são boas. Você dá uma volta por fora: a janela do banheiro ficou aberta, a luz da garagem está acesa, há uma escada encostada no muro. Nada disso aparece na planta.

```animacao
volta-na-casa
```

:::perigo
Aponte só para o **seu** ambiente de teste. O modo ativo envia pedidos estranhos, preenche formulários e pode apagar dados. Contra o sistema de outra pessoa, sem autorização, é crime.
:::

## O portal, de pé

Um portal de mentira, em `127.0.0.1`, com três descuidos comuns:

```py portal.py
from http.server import BaseHTTPRequestHandler, HTTPServer

PAGINAS = {
    "/": (200, "<h1>Portal</h1>"),
    "/entrar": (200, "<form method=post>...</form>"),
    "/debug": (200, "DB_HOST=db-interno VERSAO=2.4.1"),
}

class Portal(BaseHTTPRequestHandler):
    server_version, sys_version = "ServidorEscola/2.4.1", ""

    def do_GET(self):
        codigo, corpo = PAGINAS.get(self.path, (404, "nada aqui"))
        self.send_response(codigo)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        if self.path == "/entrar":
            self.send_header("Set-Cookie", "sessao=abc; Path=/")
        if codigo == 200:
            self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(corpo.encode())

    def log_message(self, *a):
        pass

HTTPServer(("127.0.0.1", 8080), Portal).serve_forever()
```

## Um conferidor pequeno

Ele só faz `GET` em uma lista de rotas e lê as respostas. É o modo **passivo**:

```py confere.py
import sys
import urllib.error
import urllib.request

ALVO = "http://127.0.0.1:8080"
if not ALVO.startswith(("http://127.0.0.1", "http://localhost")):
    sys.exit("só o ambiente de teste")

ROTAS = {"/": 200, "/entrar": 200, "/debug": 404, "/nao-existe": 404}
achados = []

def anota(nivel, rota, texto):
    achados.append(nivel)
    print(f"{nivel:<6} {rota:<12} {texto}")

for rota, esperado in ROTAS.items():
    try:
        r = urllib.request.urlopen(ALVO + rota, timeout=5)
    except urllib.error.HTTPError as erro:
        r = erro
    c = r.headers
    if r.status != esperado:
        anota("FALHA", rota, f"respondeu {r.status}, esperado {esperado}")
    if "Content-Security-Policy" not in c:
        anota("AVISO", rota, "sem Content-Security-Policy")
    if c.get("X-Content-Type-Options") != "nosniff":
        anota("AVISO", rota, "sem nosniff")
    if any(ch.isdigit() for ch in c.get("Server", "")):
        anota("AVISO", rota, f"conta a versão: {c['Server'].strip()}")
    for biscoito in c.get_all("Set-Cookie", []):
        falta = [x for x in ("HttpOnly", "Secure", "SameSite") if x.lower() not in biscoito.lower()]
        if falta:
            anota("FALHA", rota, f"cookie sem {', '.join(falta)}")

print(f"{achados.count('FALHA')} falhas, {achados.count('AVISO')} avisos")
sys.exit(1 if "FALHA" in achados else 0)
```

O resultado:

```text saída
AVISO  /            sem Content-Security-Policy
AVISO  /            conta a versão: ServidorEscola/2.4.1
AVISO  /entrar      sem Content-Security-Policy
AVISO  /entrar      conta a versão: ServidorEscola/2.4.1
FALHA  /entrar      cookie sem HttpOnly, Secure, SameSite
FALHA  /debug       respondeu 200, esperado 404
AVISO  /debug       sem Content-Security-Policy
AVISO  /debug       conta a versão: ServidorEscola/2.4.1
AVISO  /nao-existe  sem Content-Security-Policy
AVISO  /nao-existe  sem nosniff
AVISO  /nao-existe  conta a versão: ServidorEscola/2.4.1
2 falhas, 9 avisos
```

Duas coisas que o código sozinho não mostrava:

- `/debug` está no ar. Alguém criou para testar e esqueceu.
- O `nosniff` some na página de **erro**. Configuração posta em um lugar só.

E o truque da tabela `ROTAS`: ela lista também o que **não** deveria existir.

## A ferramenta pronta

O **ZAP** é livre e o mais usado. Ele tem três modos, prontos para a esteira:

| Modo | Faz | Quando |
| --- | --- | --- |
| *baseline* | navega e só **observa** | a cada publicação no teste, poucos minutos |
| *full* | também **ataca** | à noite, em ambiente descartável |
| *API* | lê a descrição da API (OpenAPI) | quando não há páginas para navegar |

```bash
docker run --rm --network teste -v "$PWD":/zap/wrk:rw ghcr.io/zaproxy/zaproxy:stable \
  zap-baseline.py -t http://portal:8080 -c regras.tsv -J relatorio.json
```

O arquivo `regras.tsv` diz, por regra, se ela reprova (`FAIL`), avisa (`WARN`) ou é ignorada (`IGNORE`). Sem ele, a primeira execução deixa tudo amarelo, para sempre. (Este comando vem da documentação; não o rodamos aqui.)

## O ambiente

- Igual à produção na **configuração**: mesmo servidor na frente, mesmos cabeçalhos.
- Dados **inventados**. Nunca uma cópia dos alunos de verdade.
- Descartável: sobe, é testado e some.
- Sem saída para e-mail, pagamento ou mensagem. O modo ativo vai preencher o formulário de contato **quinhentas** vezes.

## Entrar no sistema

Sem usuário, ele só vê a tela de entrada. Crie contas de teste, uma de cada papel, e entregue a sessão. Confira no relatório quantas páginas ele visitou: se foram três, ele ficou na porta.

## O que ele não acha

Que a Rosa vê o boletim do filho do Jorge. Para ele, a resposta 200 é um sucesso. Isso é trabalho dos [testes de permissão](/conceitos/testes-de-seguranca-automatizados).

- [ ] Só o ambiente de teste, com trava no script
- [ ] Baseline a cada publicação no teste
- [ ] Ativo só em ambiente descartável
- [ ] Lista de rotas que **não** devem existir
- [ ] Páginas de erro também conferidas

> [!nao] Rodar em produção “só para ver”
>
> O modo ativo cria pedidos, dispara e-mails e derruba serviços frágeis. Em produção, no máximo o passivo, combinado com quem opera.

> [!atencao] Comece pelo que já tem
>
> Se há testes de navegador, faça-os passar **através** do ZAP. Ele observa todo o caminho que os seus testes já conhecem, inclusive depois da entrada.
