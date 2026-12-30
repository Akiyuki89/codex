> [!definicao]
>
> O navegador impede uma página de **ler** respostas de outra origem. O **CORS** é a autorização para abrir uma exceção. Mal configurado, ele deixa **qualquer** site ler os dados de quem está logado no seu.

> [!analogia] A lista de convidados do porteiro
>
> A regra é: só entra quem está na lista. Cansado de reclamação, o porteiro criou um método. Pergunta o nome, escreve na lista e confere: *está na lista, pode entrar*. Nunca mais houve reclamação.

```animacao
lista-do-porteiro-de-festa
```

## O conserto que virou falha

Quase sempre começa com um erro no console e uma busca na internet. A resposta mais copiada devolve **a origem que chegou**:

```py
resposta["Access-Control-Allow-Origin"] = pedido["Origin"]      # não faça isto
resposta["Access-Control-Allow-Credentials"] = "true"
```

O navegador proíbe combinar `*` com credenciais. Refletir a origem contorna essa proteção, e fica **pior** que o asterisco: vale para todos e **com** o cookie.

## Auditar a sua API

Seis perguntas, com o cabeçalho `Origin` trocado. Não há ataque: é o servidor dizendo em quem confia. Aqui, quatro políticas comuns em um servidor local:

```py audita.py
import http.client

ORIGENS = {"a sua": ("https://portal.escola.example", True),
           "outro site": ("https://outro.example", False),
           "nome colado": ("https://minhaescola.example", False),
           "continua depois": ("https://portal.escola.example.outro.example", False),
           "sem cadeado": ("http://portal.escola.example", False),
           "null": ("null", False)}

politicas = ("reflete", "termina", "expressao", "lista")
print(f"{'':<17}" + "".join(f"{p:<11}" for p in politicas))
for nome, (origem, deve) in ORIGENS.items():
    linha = f"{nome:<17}"
    for p in politicas:
        c = http.client.HTTPConnection("127.0.0.1", 8942, timeout=3)
        c.request("GET", "/" + p, headers={"Origin": origem})
        abriu = c.getresponse().getheader("Access-Control-Allow-Origin") == origem
        linha += f"{'abre' if abriu else 'fecha'}{'' if abriu == deve else ' (!)':<7}"[:11].ljust(11)
    print(linha)
```

O resultado:

```text saída
                 reflete    termina    expressao  lista      
a sua            abre       abre       abre       abre       
outro site       abre (!)   fecha      fecha      fecha      
nome colado      abre (!)   abre (!)   fecha      fecha      
continua depois  abre (!)   fecha      abre (!)   fecha      
sem cadeado      abre (!)   abre (!)   fecha      fecha      
null             abre (!)   fecha      fecha      fecha      
```

Só a coluna `lista` acertou tudo.

- **termina** aceita `minhaescola.example`, que qualquer um registra, porque faltou o ponto antes.
- **expressao** não tem fim (`$`), e aceita um nome que **continua**.
- `http://`, sem cadeado, deixa alguém na mesma rede se passar pela origem.
- `null` parece “nenhuma”. É a origem de páginas em quadro isolado e de arquivos locais, e qualquer site consegue produzi-la.

## A configuração certa

```py
PERMITIDAS = {"https://portal.escola.example", "https://app.escola.example"}

origem = pedido.get("Origin")
if origem in PERMITIDAS:                       # igualdade, inteira
    resposta["Access-Control-Allow-Origin"] = origem
    resposta["Access-Control-Allow-Credentials"] = "true"
resposta["Vary"] = "Origin"                    # sempre, até quando recusa
```

O `Vary` avisa o [cache](/conceitos/cache-e-cabecalhos-envenenar-e-proteger) que a resposta muda conforme a origem. Sem ele, a autorização de um pode ser entregue a outro.

API **pública** e sem login? `*`, sem credenciais, é honesto e seguro.

## O que o CORS não faz

- Não impede o pedido de **chegar**. Um formulário simples de outro site é enviado e processado. Quem cuida disso é a defesa de [CSRF](/conceitos/csrf-no-laboratorio-e-samesite).
- Não vale para programas. O `curl` ignora tudo isso.
- Não substitui autorização. A API pergunta quem é, sempre.

“Fechamos o CORS, então está seguro” é uma frase para corrigir com carinho.

## Confiar é herdar

Cada origem da lista pode ler os dados de quem está logado. Se o `app` tiver um [XSS](/conceitos/consertar-xss-escapar-sanear-e-csp), a falha dele passa a alcançar a API. Lista curta, revisada a cada semestre. Endereço de teste (`localhost`) **nunca** na configuração de produção.

## Perceber

Grave a origem recusada. Compare com a lista de sistemas conhecidos:

- origem desconhecida com muitos usuários diferentes: há uma página usando a sua API;
- `null` com cookie de sessão: raro, e merece olhar.

- [ ] A tabela de seis linhas roda no teste automático, com as **suas** origens.
- [ ] Nenhum `endsWith`, `includes` ou expressão sem começo e fim.
- [ ] `Vary: Origin` presente.
- [ ] Só os métodos e cabeçalhos necessários.

Há [laboratórios de CORS](https://portswigger.net/web-security/cors) prontos para o lado ofensivo.

> [!nao] Servidor local
>
> As quatro políticas foram escritas para este artigo e rodaram em `127.0.0.1`. O teste mostra o que o **servidor** autoriza. Quem aplica a regra é o navegador.

> [!atencao] Uma linha no terminal
>
> `curl -sI -H 'Origin: https://outro.example' https://SEU-ENDERECO/api` na sua homologação. Se aparecer `outro.example` na resposta, o porteiro está escrevendo a lista na hora.

## Fontes

- [MDN: CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS)
- [OWASP WSTG: teste de CORS](https://owasp.org/www-project-web-security-testing-guide/)
