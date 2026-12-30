> [!definicao]
>
> **Limitar tentativas** (*rate limiting*) é definir **quantas** vezes algo pode acontecer, em **quanto tempo**, e contando **por quem**. A terceira parte é a que decide se o limite funciona.

> [!analogia] As senhas da padaria no sábado
>
> *Um pão francês por pessoa*, dizia o cartaz. O pai com cinco filhos levou seis. *Um por família*, escreveram então, e a vizinha sozinha reclamou. *Um por endereço*, e o prédio de quarenta andares ficou sem café. O pão era o mesmo. Mudava a palavra depois do *por*.

```animacao
pao-frances-por-quem
```

## A mesma manhã, três chaves

Segunda-feira, oito horas. Noventa alunos entram, **todos pelo mesmo IP** da escola, e alguns erram a senha. Ao mesmo tempo, um ataque testa uma senha em cada conta, a partir de muitos IPs, e outro insiste na conta da direção:

```py compara.py
import csv
from collections import Counter, defaultdict

linhas = list(csv.DictReader(open("entrada.csv")))
total = Counter(l["origem"] for l in linhas)

def simula(regras):
    """regras: lista de (chave, erros permitidos em 10 min)"""
    erros, barrado = defaultdict(int), Counter()
    for l in linhas:
        chaves = [(nome, f(l), n) for nome, f, n in regras]
        if any(erros[nome, k] >= n for nome, k, n in chaves):
            barrado[l["origem"]] += 1
            continue
        if l["res"] == "erro":
            for nome, k, _ in chaves:
                erros[nome, k] += 1
    return barrado

IP, CONTA = lambda l: l["ip"], lambda l: l["conta"]
print(f"{'barrados de cada grupo':<32}" + "".join(f"{o:>13}" for o in total))
for nome, regras in {"por IP, 10 erros": [("ip", IP, 10)],
                     "por conta, 5 erros": [("conta", CONTA, 5)],
                     "conta 5 + IP 100 + geral 200": [("conta", CONTA, 5), ("ip", IP, 100), ("geral", lambda l: "todos", 200)]}.items():
    b = simula(regras)
    print(f"{nome:<32}" + "".join(f"{b[o]:>6} de {total[o]:<4}"[-13:].rjust(13) for o in total))
```

O resultado:

```text saída
barrados de cada grupo             insistente    espalhado       escola
por IP, 10 erros                    0 de 150     0 de 240   128 de 150 
por conta, 5 erros                145 de 150     0 de 240     0 de 150 
conta 5 + IP 100 + geral 200      145 de 150    82 de 240    59 de 150 
```

- **Por IP**: a escola inteira ficou de fora, e os ataques, espalhados, quase não sentiram.
- **Por conta**: o insistente parou. O espalhado passou, com uma tentativa em cada conta.
- **Somadas**: o limite geral finalmente segurou o espalhado. E barrou alunos junto.

A terceira linha é a mais instrutiva. Um limite **geral** não deve bloquear: deve **mudar o modo**. Ao passar dele, peça um segundo fator, um desafio, ou aplique a exigência só a aparelhos nunca vistos. Aluno em aparelho conhecido segue entrando.

## Espera que cresce

Trancar a conta por uma hora depois de cinco erros dá a **qualquer um** o poder de trancar a direção para fora. Prefira atrasar:

| Erros seguidos | Espera |
| --- | --- |
| 1 a 3 | nenhuma |
| 4 | 5 segundos |
| 5 | 30 segundos |
| 6 em diante | 5 minutos, mais aviso à pessoa |

Quem entra com **passkey** ou em aparelho já reconhecido não deveria sofrer com o erro dos outros.

## O balde de fichas

Para APIs, o modelo mais usado: um balde com N fichas, que enche devagar. Cada pedido gasta uma. Aceita uma rajada curta e segura o ritmo:

```py balde.py
class Balde:
    def __init__(self, cabem, por_segundo):
        self.cabem, self.ritmo, self.fichas, self.quando = cabem, por_segundo, cabem, 0.0

    def pede(self, agora, custo=1):
        self.fichas = min(self.cabem, self.fichas + (agora - self.quando) * self.ritmo)
        self.quando = agora
        if self.fichas >= custo:
            self.fichas -= custo
            return "ok"
        return f"429, volte em {(custo - self.fichas) / self.ritmo:.0f} s"

b = Balde(cabem=5, por_segundo=0.5)
for t in (0, 0, 0, 0, 0, 0, 1, 2, 12):
    print(f"t={t:>2}s  {b.pede(t)}")
```

O resultado:

```text saída
t= 0s  ok
t= 0s  ok
t= 0s  ok
t= 0s  ok
t= 0s  ok
t= 0s  429, volte em 2 s
t= 1s  429, volte em 1 s
t= 2s  ok
t=12s  ok
```

O **custo** permite cobrar mais de uma operação pesada: gerar o PDF da turma vale dez fichas.

Com vários servidores, o contador mora em um lugar comum, como o Redis, e a operação precisa ser **uma só**. Ler, somar no programa e gravar traz de volta a [corrida](/conceitos/condicoes-de-corrida-gastar-o-mesmo-saldo-duas-vezes).

## Responder bem

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 30
```

O `Retry-After` é padrão, e clientes educados respeitam. Os cabeçalhos `RateLimit` e `RateLimit-Policy` ainda são um rascunho da IETF em dezembro de 2026. Pode usar, sabendo que os nomes podem mudar.

## Onde pôr

- [ ] entrada, código de segundo fator, recuperação de senha;
- [ ] envio de SMS e e-mail, que **custam dinheiro**;
- [ ] busca, exportação e geração de PDF;
- [ ] cadastro e convite;
- [ ] uso de cupom e consulta por número.

E confira **de onde** vem o IP. Atrás de um proxy, o programa vê o endereço dele. Se ler `X-Forwarded-For` sem critério, quem ataca escreve o que quiser ali e ganha um IP novo por pedido. Aceite só o que o **seu** proxy acrescentou.

## Perceber

O 429 é um sensor. Olhe quem mais recebe, em que rota, e se são **pessoas**. Uma sala de aula com quarenta 429 às oito da manhã quer dizer limite errado.

> [!nao] Manhã fabricada
>
> O registro foi gerado por um programa, com IPs de documentação. Os números do seu caso vão pedir outros limites.

> [!atencao] Meça antes de limitar
>
> Rode uma semana só registrando “teria barrado”. Se aparecer gente da secretaria na lista, você acabou de evitar uma manhã ruim.

## Fontes

- [OWASP: ataques a credenciais](https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html)
- [RFC 6585: código 429](https://www.rfc-editor.org/rfc/rfc6585#section-4)
- [IETF: rascunho dos cabeçalhos RateLimit](https://datatracker.ietf.org/doc/draft-ietf-httpapi-ratelimit-headers/)
