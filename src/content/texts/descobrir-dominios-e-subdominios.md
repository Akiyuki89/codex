> [!definicao]
>
> Um **subdomínio** é um nome abaixo do seu: `portal.escola.example`. **Descobri-los** é juntar a lista de todos os que existem, inclusive os que ninguém lembra, para saber o que está à vista em nome da escola.

> [!analogia] Os terrenos da família
>
> O avô comprou três lotes e contou só de dois. O terceiro está no nome da família, sem cerca. Alguém pode montar uma barraca ali e pôr a placa com o **sobrenome** de vocês. Quem compra na barraca acha que está comprando da família.

```animacao
terrenos-da-familia
```

## De fora e de dentro

Quem está de fora junta pedaços: [certificados públicos](/conceitos/certificados-publicos-contam-segredos), buscadores, páginas antigas, tentativas de nomes comuns. Você tem algo muito melhor, a **zona DNS** inteira. Exporte do painel do provedor.

| Fonte | Cobertura |
| --- | --- |
| zona DNS exportada | completa, do que é seu |
| painel do registrador | domínios que alguém comprou “para a campanha” |
| certificados públicos | nomes que já tiveram HTTPS |
| faturas de cartão | serviços que ninguém contou à TI |

A última linha não é brincadeira. É assim que aparecem os domínios comprados por uma área sem avisar.

## O nome que aponta para o vazio

A escola fez uma campanha em um serviço de páginas prontas. Acabou a campanha, cancelou-se o serviço, e o registro ficou:

```text zona.txt
portal      A      198.51.100.10
www         CNAME  portal.escola.example.
matriculas  CNAME  escola-2024.paginas.example.
biblioteca  CNAME  biblioteca.escola.example.nuvem.example.
teste       A      198.51.100.77
_dmarc      TXT    "v=DMARC1; p=reject"
```

`matriculas` ainda manda as pessoas para um endereço no serviço. Se outra pessoa **criar** a página `escola-2024` lá, o conteúdo dela aparece em `matriculas.escola.example`, com o nome de vocês e até com cadeado. Chama-se **tomada de subdomínio** (*subdomain takeover*).

Um programa compara a zona com o que ainda é da escola:

```text ativos.txt
198.51.100.10
biblioteca.escola.example.nuvem.example
```

```py zona.py
ativos = set(open("ativos.txt").read().split())
nossos = "escola.example"

for linha in open("zona.txt"):
    nome, tipo, valor = linha.split(maxsplit=2)
    if tipo not in ("A", "AAAA", "CNAME"):
        continue
    destino = valor.strip().rstrip(".")
    if destino in ativos or destino.endswith("." + nossos):
        situacao = "ok"
    elif tipo == "CNAME":
        situacao = "PERIGO: serviço de fora que não é mais nosso. Apague o registro"
    else:
        situacao = "endereço fora do inventário: de quem é hoje?"
    print(f"{nome:<11} {tipo:<6} {situacao}")
```

O resultado:

```text saída
portal      A      ok
www         CNAME  ok
matriculas  CNAME  PERIGO: serviço de fora que não é mais nosso. Apague o registro
biblioteca  CNAME  ok
teste       A      endereço fora do inventário: de quem é hoje?
```

O `teste` também merece atenção. Endereço de nuvem devolvido é **entregue a outro cliente**, e o seu nome passa a apontar para a máquina dele.

## A ordem que evita tudo

**Desligar um serviço**

```fluxo
Avisar e migrar o que for preciso
APAGAR o registro DNS
Esperar o tempo de cache passar
Só então cancelar o serviço
```

Quase todo mundo faz ao contrário, porque a fatura é o que lembra.

## Como perceber

- o conteúdo de um nome seu mudou sem ninguém publicar;
- saiu um **certificado** novo que vocês não pediram;
- alguém reclama de uma página estranha “no site da escola”.

Uma verificação semanal que abre cada nome e compara o título já pega o primeiro caso.

E lembre do efeito nos cookies: um cookie criado para `.escola.example` é enviado a **todos** os subdomínios, inclusive ao tomado. Prefira cookies presos ao nome exato, com o prefixo `__Host-`.

## Checklist

- [ ] Zona exportada e comparada todo mês.
- [ ] Cada nome com dono, motivo e data.
- [ ] Nada de `*.escola.example` sem necessidade clara.
- [ ] Domínios vizinhos e antigos renovados, ou encerrados com calma.
- [ ] Renovação automática e MFA na conta do registrador, que é a chave de todos.

> [!nao] Zona inventada
>
> Nomes e endereços usam faixas reservadas para documentação. O programa só lê arquivos, sem consultar nada na rede.

> [!atencao] Leia a zona em voz alta
>
> Quinze minutos, com alguém antigo na casa. Para cada nome: “o que é isto?”. Os silêncios são o seu trabalho da semana.

## Fontes

- [OWASP WSTG: tomada de subdomínio](https://owasp.org/www-project-web-security-testing-guide/)
- [MDN: tomada de subdomínio](https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/Subdomain_takeover)
