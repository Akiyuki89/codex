> [!definicao]
>
> **Transparência de certificados** (*Certificate Transparency*, CT) é um sistema de **registros públicos** em que as autoridades certificadoras anotam cada certificado que emitem. Os navegadores exigem essa anotação.

> [!analogia] Os proclamas na porta da igreja
>
> Antes do casamento, os nomes ficavam em um papel na porta, para quem quisesse ler. Se alguém já fosse casado, um vizinho avisava. Era para proteger. E, de quebra, a rua inteira sabia quem ia casar, com quem e quando.

```animacao
proclamas-na-porta
```

## O lado bom

Em 2011, uma autoridade invadida emitiu certificados falsos em nome do Google, e levou tempo até alguém notar. Com o livro público, um certificado falso para `escola.example` **aparece**, e você pode descobrir em minutos.

## O lado indiscreto

O certificado carrega os nomes para os quais vale. Este foi feito aqui, para um servidor de teste, com nomes que alguém achou que ninguém veria:

```bash
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -days 30 \
  -keyout k.pem -out c.pem -subj "/CN=portal.escola.example" \
  -addext "subjectAltName=DNS:portal.escola.example,DNS:homolog-novo-boletim.escola.example,DNS:vpn-antiga.escola.example"
openssl x509 -in c.pem -noout -ext subjectAltName
```

```text saída
X509v3 Subject Alternative Name: 
    DNS:portal.escola.example,
    DNS:homolog-novo-boletim.escola.example,
    DNS:vpn-antiga.escola.example
```

Se fosse um certificado público, qualquer pessoa saberia que existe um boletim novo em teste e uma VPN **antiga**. A palavra “antiga” é o tipo de detalhe que chama visita.

## Ler o livro do seu domínio

Serviços como o [crt.sh](https://crt.sh/) permitem buscar por domínio. O resultado, resumido, é uma lista de nomes com datas:

```text livro.csv
nome,emissor,emitido
portal.escola.example,Let's Encrypt,2026-12-02
biblioteca.escola.example,Let's Encrypt,2026-11-20
homolog-novo-boletim.escola.example,Let's Encrypt,2026-12-10
vpn-antiga.escola.example,Let's Encrypt,2023-02-01
portal.escola.example,Outra Autoridade,2026-12-28
```

```py livro.py
import csv

INVENTARIO = {"portal.escola.example", "biblioteca.escola.example"}
EMISSORES = {"Let's Encrypt"}
for l in csv.DictReader(open("livro.csv")):
    m = []
    if l["emissor"] not in EMISSORES:
        m.append("EMISSOR INESPERADO: investigar agora")
    if l["nome"] not in INVENTARIO:
        m.append("fora do inventário")
    if any(p in l["nome"] for p in ("homolog", "teste", "antig", "dev")):
        m.append("o nome conta demais")
    if m:
        print(f"{l['emitido']} {l['nome']:<36} {'; '.join(m)}")
```

O resultado:

```text saída
2026-12-10 homolog-novo-boletim.escola.example  fora do inventário; o nome conta demais
2023-02-01 vpn-antiga.escola.example            fora do inventário; o nome conta demais
2026-12-28 portal.escola.example                EMISSOR INESPERADO: investigar agora
```

A última linha é a mais séria. Alguém conseguiu um certificado para o **portal** em uma autoridade que a escola não usa. Pode ser um serviço novo que a área de comunicação contratou. Pode ser outra coisa. Descubra no mesmo dia.

## Três providências

**Diga quem pode emitir.** Um registro DNS chamado **CAA** lista as autoridades permitidas:

```text
escola.example.  CAA  0 issue "letsencrypt.org"
escola.example.  CAA  0 iodef "mailto:seguranca@escola.example"
```

**Monitore.** Há serviços que avisam por e-mail quando sai certificado para o seu domínio, como o Cert Spotter. O formato dos livros mudou entre 2025 e 2026, então ferramentas antigas podem ter parado sem avisar. Teste a sua: emita um certificado e veja se ela percebe.

**Escolha nomes sem graça.** Para o que é interno:

| Em vez de | Use |
| --- | --- |
| `homolog-novo-boletim` | `h2` |
| `vpn-antiga` | desligue |
| `financeiro-backup` | `srv14` |

Outra opção é um certificado coringa (`*.interno.escola.example`), que não lista nomes. O preço: a mesma chave em vários servidores. Ou uma [autoridade própria](/conceitos/a-sua-propria-autoridade-certificadora) para o que só existe dentro de casa.

E não conte com o segredo. O livro não se apaga, e o que já saiu continua lá.

- [ ] CAA publicado.
- [ ] Aviso de certificado novo chegando a uma pessoa de verdade.
- [ ] Nomes do livro iguais aos do inventário.
- [ ] Ambiente de teste atrás de login ou VPN, mesmo com nome discreto.

> [!nao] Certificado local
>
> O certificado foi emitido por mim mesmo e não foi para livro nenhum. A lista em CSV é inventada, no formato do que essas buscas mostram.

> [!atencao] Procure o seu agora
>
> Pesquise o domínio da escola no crt.sh e leia os nomes mais antigos. É comum achar um projeto que ninguém lembra e que ainda responde.

## Fontes

- [Certificate Transparency](https://certificate.transparency.dev/)
- [Let's Encrypt: registros de transparência](https://letsencrypt.org/docs/ct-logs/)
- [RFC 8659: CAA](https://www.rfc-editor.org/rfc/rfc8659)
