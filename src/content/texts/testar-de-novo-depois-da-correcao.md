> [!definicao]
>
> O **reteste** verifica se a falha foi mesmo corrigida, pela **causa**, e se a correção não abriu outra. É uma parte do trabalho, e não um favor.

> [!analogia] O remendo do pneu na bacia d’água
>
> O borracheiro cola o remendo, enche, e **não** devolve ainda. Mergulha a câmara na bacia e gira devagar, por inteiro. O furo consertado não solta bolha. Do outro lado, uma bolhinha sobe. Eram dois.

```animacao
remendo-na-bacia
```

## O conserto que só conserta o exemplo

O relatório dizia: “na cantina, a quantidade `-1` gera crédito em vez de cobrança”. A correção saiu em dez minutos:

```py cantina.py
def antes(q):
    return q * 8

def corrigido(q):
    if q == -1:                          # “corrigido” conforme o relatório
        return None
    return q * 8

def pela_causa(q):
    if type(q) is not int or not 1 <= q <= 5:
        return None
    return q * 8
```

```py reteste.py
import cantina

RELATADO = [-1]
VIZINHOS = [-2, 0, 0.5, 6, True, "2"]
BONS = {1: 8, 5: 40}

for nome in ("antes", "corrigido", "pela_causa"):
    f = getattr(cantina, nome)

    def recusa(q):
        try:
            return f(q) is None
        except TypeError:
            return False                 # quebrar não é recusar

    r = all(recusa(q) for q in RELATADO)
    v = [q for q in VIZINHOS if not recusa(q)]
    b = all(f(q) == x for q, x in BONS.items())
    print(f"{nome:<11} relatado: {'ok' if r else 'FALHA'}   vizinhos que passam: {v or 'nenhum'}   uso normal: {'ok' if b else 'QUEBROU'}")
```

O resultado:

```text saída
antes       relatado: FALHA   vizinhos que passam: [-2, 0, 0.5, 6, True, '2']   uso normal: ok
corrigido   relatado: ok   vizinhos que passam: [-2, 0, 0.5, 6, True, '2']   uso normal: ok
pela_causa  relatado: ok   vizinhos que passam: nenhum   uso normal: ok
```

A versão do meio passaria em um reteste que repetisse só o passo do relatório. O `-2` continua dando crédito.

E observe a escrita da terceira. Ela não lista o que é ruim. Diz o que é **bom**, e recusa o resto.

## As três rodadas

| Rodada | Pergunta |
| --- | --- |
| 1. O mesmo caso | a falha relatada sumiu? |
| 2. Os vizinhos | outra entrada, outra função, outra versão da API? |
| 3. O uso normal | quem usa direito ainda consegue? |

A segunda é onde se acham os consertos de superfície. Boas perguntas: *a mesma lógica existe em outra tela? A `/v1` recebeu a correção? O aplicativo usa outro caminho?*

A terceira é a esquecida. Uma correção que trava a cantina ao meio-dia será **desfeita** ao meio-dia e cinco.

## Quatro finais possíveis

- **Corrigido**: as três rodadas passaram.
- **Parcial**: o caso sumiu, e a causa não.
- **Não corrigido**.
- **Aceito**: decisão registrada, com dono e data.

“Parcial” é a palavra mais útil da lista, e a que menos aparece nos relatórios.

## Mais rápido que a pressa

Corrigir a falha e **não** conferir quem já a usou deixa metade do trabalho para trás. Junto com o reteste:

- [ ] os registros do período foram olhados?
- [ ] senhas e chaves expostas foram trocadas?
- [ ] a correção está **em produção**, e não só na homologação?
- [ ] o programa foi reiniciado?

A terceira linha parece piada, e não é. Muita falha “corrigida” ficou semanas esperando o próximo envio.

## Para não voltar

Falhas voltam: alguém refaz a tela, junta um ramo antigo, copia um trecho. O antídoto é transformar o reteste em [teste automático](/conceitos/testes-de-seguranca-automatizados), com o número do achado no nome:

```py
def test_a07_quantidade_fora_da_faixa_e_recusada():
    for q in (-1, -2, 0, 0.5, 6):
        assert pela_causa(q) is None
```

Daqui a dois anos, alguém vai tentar “simplificar” aquele `if`. O teste explica por quê, antes da reunião.

- [ ] Reteste previsto no contrato, com data.
- [ ] Feito por outra pessoa.
- [ ] Um teste automático por achado grave.
- [ ] Resultado enviado a quem recebeu o relatório.

> [!nao] Exemplo pequeno de propósito
>
> A cantina é de mentira. O padrão do conserto que repete o exemplo aparece em sistemas de todo tamanho.

> [!atencao] Escreva o teste antes do conserto
>
> Primeiro o teste que **falha**. Depois a correção, até passar. Assim ninguém precisa lembrar de conferir.

## Fontes

- [OWASP WSTG](https://owasp.org/www-project-web-security-testing-guide/)
- [NIST SP 800-40: correções](https://csrc.nist.gov/pubs/sp/800/40/r4/final)
