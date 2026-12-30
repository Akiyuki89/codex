> [!definicao]
>
> No [SSRF](/conceitos/ssrf-o-servidor-que-busca-demais), alguém faz o **seu servidor** buscar um endereço que só ele alcança. Este laboratório olha o ponto em que quase todos os consertos falham: o caminho **entre** conferir e buscar.

> [!analogia] O táxi com parada no meio
>
> A mãe confere o endereço: *casa da avó*. Aprovado. O táxi sai, para na esquina, e um moço com uma placa diz *a avó mudou, siga por aqui*. O motorista segue. A conferência foi feita, e com cuidado. Só que foi feita na calçada, e a viagem continuou.

```animacao
taxi-com-parada
```

## O laboratório

Dois servidores em `127.0.0.1`. O **público** responde na porta 8951 e tem uma página que redireciona. O **interno**, na 8952, faz o papel de um painel que ninguém de fora deveria ver.

```py busca.py
import urllib.request
from urllib.error import HTTPError
from urllib.parse import urljoin, urlsplit

PERMITIDOS = {("http", "127.0.0.1", 8951)}               # no laboratório; no portal: https e nomes públicos

def confere(url):
    p = urlsplit(url)
    if (p.scheme, p.hostname, p.port) not in PERMITIDOS:
        raise PermissionError(f"destino fora da lista: {p.netloc}")

def descuidada(url):
    confere(url)                                         # confere o primeiro e segue os outros
    return urllib.request.urlopen(url, timeout=3).read().decode()

class SemDesvio(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a):
        return None

def cuidadosa(url, saltos=3):
    abre = urllib.request.build_opener(SemDesvio)
    for _ in range(saltos):
        confere(url)                                     # confere cada endereço
        try:
            return abre.open(url, timeout=3).read(100_000).decode()
        except HTTPError as e:
            if e.code not in (301, 302, 303, 307, 308):
                raise
            url = urljoin(url, e.headers["Location"])
    raise PermissionError("desvios demais")

for f in (descuidada, cuidadosa):
    for caminho in ("/cardapio", "/mudou"):
        try:
            r = f("http://127.0.0.1:8951" + caminho)
        except PermissionError as e:
            r = f"RECUSADO, {e}"
        print(f"{f.__name__:<11}{caminho:<11}{r}")
```

O resultado:

```text saída
descuidada /cardapio  cardápio da semana
descuidada /mudou     PAINEL INTERNO
cuidadosa  /cardapio  cardápio da semana
cuidadosa  /mudou     RECUSADO, destino fora da lista: 127.0.0.1:8952
```

O endereço pedido estava na lista nas duas vezes. A função descuidada entregou o painel interno mesmo assim, porque a biblioteca seguiu o desvio **sozinha**.

Se o recurso não precisa de desvios, recuse todos. É mais simples.

## O segundo intervalo: o nome

Conferir se o nome aponta para um número público e **depois** buscar pelo nome abre outra fresta. A consulta ao DNS acontece duas vezes, e a resposta pode mudar entre elas. O conserto:

1. resolva o nome **uma** vez;
2. confira **todos** os números recebidos, IPv4 e IPv6;
3. conecte **naquele número**, mantendo o nome no cabeçalho e no certificado.

Fazer isso à mão é delicado. Prefira uma biblioteca feita para isso, ou o próximo item, que resolve de outro jeito.

## A saída única

Dê ao servidor **um** caminho para fora: um *proxy* de saída, com a lista de destinos. O programa não alcança mais nada, com ou sem falha.

**O caminho do pedido**

```fluxo
A aplicação pede ao proxy de saída
O proxy resolve o nome e confere a lista
Destino público e permitido: busca e devolve
Qualquer outro: recusa e registra
```

Na rede, a regra complementar: o servidor da aplicação **não inicia** conexão com o banco dos outros, com painéis, nem com o endereço de metadados da nuvem.

- [ ] Serviço que busca endereços em contêiner próprio, em rede própria.
- [ ] Saída só pelo proxy.
- [ ] Metadados da nuvem na versão que exige sessão (na AWS, IMDSv2).
- [ ] Painel interno **com senha**. “Só dá para chegar por dentro” deixou de ser defesa no primeiro SSRF.

## Onde isso aparece

Webhook configurável, prévia de link, importar foto por endereço, gerar PDF de uma página, leitor de feed. O gerador de PDF merece cuidado especial: é um **navegador** inteiro rodando no servidor, e segue tudo o que a página mandar.

## Perceber

- o serviço de prévia pedindo endereço `10.`, `192.168.`, `169.254.` ou `127.`;
- tempos muito diferentes entre pedidos de prévia: alguém está descobrindo portas pelo relógio;
- recusas do proxy de saída, que devem ser quase zero em um dia comum.

A resposta ao usuário é uma só: “não foi possível abrir este endereço”. Dizer “conexão recusada” ou “tempo esgotado” ajuda a desenhar a rede.

Pratique o lado ofensivo nos [laboratórios de SSRF](https://portswigger.net/web-security/ssrf), em alvos deles.

> [!nao] Dois servidores de papel
>
> Tudo rodou em `127.0.0.1`, e o “painel” é uma frase. A lista do exemplo tem um endereço local de propósito; em produção, recuse faixas internas.

> [!atencao] Pergunte à biblioteca
>
> Descubra se a sua segue desvios por padrão. Muitas seguem. É uma linha de configuração, e muda o final da história.

## Fontes

- [OWASP: prevenir SSRF](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html)
- [AWS: IMDSv2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html)
