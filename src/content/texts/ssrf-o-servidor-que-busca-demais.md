> [!definicao]
>
> Há **SSRF** quando uma pessoa consegue fazer o **servidor** buscar um endereço escolhido por ela. O perigo está na posição: o servidor alcança a rede interna, e quem pediu, não. É o **CWE-918**. No Top 10 de 2025, faz parte do A01.

> [!analogia] O ajudante que vai buscar sem perguntar
>
> Ele tem a chave de todas as salas e é muito prestativo. “Pega para mim o que estiver na sala 3?” Ele pega. “E no cofre da direção?” Também. Quem pediu está do lado de fora do balcão e nunca precisou de chave.

```animacao
ajudante-prestativo
```

## Onde mora

Em toda função que recebe um endereço e vai lá:

- “coloque o link da sua foto”;
- prévia de link em mensagens;
- gerar PDF a partir de uma página;
- *webhook* configurado pelo cliente;
- importar planilha por endereço.

## O que o servidor enxerga

| Destino | Por que preocupa |
| --- | --- |
| `127.0.0.1` | painéis que só atendem a própria máquina |
| `10.x`, `172.16.x`, `192.168.x` | banco, impressora, câmera |
| `169.254.169.254` | serviço de **metadados** da nuvem, que pode entregar credenciais |

O último transformou muita SSRF simples em vazamento grande. Nuvens criaram proteções. Na AWS, o **IMDSv2** exige um passo que a SSRF comum não consegue dar. Exija essa versão.

## Conferir o destino

Olhar o texto do endereço não basta, porque um nome inocente pode apontar para dentro. É preciso **resolver o nome** e olhar o número:

```py destino.py
import ipaddress
import socket
from urllib.parse import urlsplit

NOMES = {   # no lugar do DNS, para o exemplo não depender da internet
    "fotos.exemplo.example": ["93.184.215.14"],
    "inocente.example": ["10.66.0.5"],
    "metade.example": ["93.184.215.14", "127.0.0.1"],
}

def resolver(nome):
    return NOMES.get(nome) or sorted({i[4][0] for i in socket.getaddrinfo(nome, 443, type=socket.SOCK_STREAM)})

def confere(url):
    p = urlsplit(url)
    if p.scheme != "https":
        return "recusado: só https"
    if p.username or p.port not in (None, 443):
        return "recusado: usuário ou porta no endereço"
    try:
        ips = resolver(p.hostname)
    except (OSError, UnicodeError):
        return "recusado: nome não resolve"
    ruins = [i for i in ips if not ipaddress.ip_address(i).is_global]
    if ruins:
        return f"recusado: aponta para {ruins[0]}"
    return f"aceito, conectar em {ips[0]}"

for u in ["https://fotos.exemplo.example/a.png", "http://fotos.exemplo.example/a.png",
          "https://inocente.example/", "https://metade.example/", "https://localhost/",
          "https://169.254.169.254/", "https://[::1]/"]:
    print(f"{u:<40} {confere(u)}")
```

O resultado:

```text saída
https://fotos.exemplo.example/a.png      aceito, conectar em 93.184.215.14
http://fotos.exemplo.example/a.png       recusado: só https
https://inocente.example/                recusado: aponta para 10.66.0.5
https://metade.example/                  recusado: aponta para 127.0.0.1
https://localhost/                       recusado: aponta para 127.0.0.1
https://169.254.169.254/                 recusado: aponta para 169.254.169.254
https://[::1]/                           recusado: aponta para ::1
```

Repare em “conectar em”. O programa deve usar **aquele** número. Se ele conferir o nome e depois resolver de novo na hora de conectar, a resposta do DNS pode ter mudado no meio. O nome disso é *DNS rebinding*.

E cada **redirecionamento** começa a conferência do zero. O mais simples é não seguir nenhum.

## A lista curta ganha

Se o portal só busca fotos de dois serviços, escreva os dois. Lista do que **pode** é curta e estável. Lista do que não pode nunca termina, e há muitas formas de escrever o mesmo número.

| Situação | Caminho |
| --- | --- |
| destinos conhecidos | lista fixa de nomes |
| destino livre, por necessidade | conferência acima **e** saída isolada |
| dá para evitar | a pessoa envia o arquivo, e o servidor não busca nada |

## A rede como segunda barreira

O código vai falhar um dia. Se o servidor que busca links **não alcança** o banco nem os metadados, a falha rende pouco:

- [ ] o serviço que busca links roda isolado, em rede própria;
- [ ] a saída passa por um proxy com regras;
- [ ] metadados bloqueados, ou IMDSv2 exigido com salto 1;
- [ ] serviços internos pedem autenticação, mesmo “de dentro”.

## O que devolver

Devolva o mínimo. Mostrar à pessoa a resposta crua, ou a mensagem de erro com o endereço interno, ajuda a desenhar o mapa da sua rede. Tempo limite curto e tamanho máximo também entram aqui.

## Reconhecer

- o servidor web falando com endereços internos que nunca procurou;
- acesso aos metadados fora da partida da máquina;
- campos de link com números no lugar de nomes;
- uma credencial da nuvem usada **de fora** da nuvem, que é o alarme mais grave.

> [!nao] Teste local
>
> Os nomes e os números do exemplo ficam em uma tabela dentro do programa. Nenhum endereço de fora foi visitado. A PortSwigger tem laboratórios de SSRF com alvos próprios.

> [!atencao] Procure quem busca
>
> Pesquise no código por `requests.get`, `fetch(`, `curl` e `file_get_contents`. Para cada um: o endereço pode vir de uma pessoa? A lista costuma ter menos de dez linhas.

## Fontes

- [OWASP: prevenir SSRF](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html)
- [AWS: usar o IMDSv2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html)
