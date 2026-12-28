> [!definicao]
>
> Uma compra é **estranha** quando fica longe do costume daquela pessoa. O costume é a **mediana**: ponha os valores em fila, do menor ao maior, e olhe o do meio.

> [!analogia] O gigante na foto da turma
>
> A turma tem vinte crianças de 1,30 m. Chega um jogador de basquete de 2,10 m para a foto. A **média** da altura sobe, e o gigante parece um pouco menos gigante. Quem está **no meio da fila** continua medindo 1,30 m. Contra essa pessoa, ele aparece.

```animacao
gigante-na-foto-python
```

## As três regras

| Regra | Pergunta | Exemplo |
| --- | --- | --- |
| Salto | Está muito acima do costume? | Padaria de R$ 14 por R$ 1.234 |
| Repetida | A mesma loja cobrou igual em 10 minutos? | O cinema passou o cartão duas vezes |
| Rajada | São compras demais em 3 minutos? | Golpista testando com R$ 1,00 |

```py cacador/dominio/regras.py
from collections import Counter, defaultdict
from collections.abc import Callable, Iterator, Sequence
from math import exp, log
from statistics import median

from cacador.dominio.categorias import categoria
from cacador.dominio.gasto import Gasto, Suspeita

type Regra = Callable[[Sequence[Gasto]], Iterator[Suspeita]]

MINIMO_DE_COMPRAS = 8
LIMITE = 7.0
DEZ_MINUTOS = 600


def reais(centavos: float) -> str:
    return f"R$ {centavos / 100:_.2f}".replace(".", ",").replace("_", ".")


def salto(gastos: Sequence[Gasto]) -> Iterator[Suspeita]:
    """Valor muito acima do costume da pessoa naquela loja, ou naquele tipo de loja."""
    visitas = Counter(gasto.loja for gasto in gastos)
    grupos: dict[str, list[Gasto]] = defaultdict(list)
    for gasto in gastos:
        conhecida = visitas[gasto.loja] >= MINIMO_DE_COMPRAS
        grupos[gasto.loja if conhecida else categoria(gasto.loja)].append(gasto)
    for onde, grupo in grupos.items():
        if len(grupo) < MINIMO_DE_COMPRAS:
            continue
        logs = [log(g.centavos) for g in grupo]
        meio = median(logs)
        # 1,4826 deixa o desvio mediano na mesma escala do desvio padrão.
        folga = max(1.4826 * median(abs(x - meio) for x in logs), 0.15)
        for gasto, x in zip(grupo, logs, strict=True):
            peso = (x - meio) / folga
            if peso > LIMITE:
                costume = reais(exp(meio))
                yield Suspeita(peso, "salto", gasto, f"o costume em {onde} é {costume}")


def repetida(gastos: Sequence[Gasto]) -> Iterator[Suspeita]:
    """A mesma loja cobrou o mesmo valor duas vezes em dez minutos."""
    ultima: dict[tuple[str, int], int] = {}
    for gasto in gastos:
        chave = (gasto.loja, gasto.centavos)
        antes = ultima.get(chave)
        if antes is not None and gasto.instante - antes <= DEZ_MINUTOS:
            espera = gasto.instante - antes
            yield Suspeita(10.0, "repetida", gasto, f"cobrança igual {espera} s antes")
        ultima[chave] = gasto.instante


def rajada(gastos: Sequence[Gasto], quantas: int = 5, janela: int = 180) -> Iterator[Suspeita]:
    """Muitas compras em três minutos: alguém pode estar testando o cartão."""
    fim_da_anterior = -1
    for i in range(quantas - 1, len(gastos)):
        primeira, atual = gastos[i - quantas + 1], gastos[i]
        if atual.instante - primeira.instante <= janela and primeira.instante > fim_da_anterior:
            fim_da_anterior = atual.instante
            segundos = atual.instante - primeira.instante
            yield Suspeita(20.0, "rajada", atual, f"{quantas} compras em {segundos} s")


REGRAS: tuple[Regra, ...] = (salto, repetida, rajada)


def investigar(gastos: Sequence[Gasto]) -> Iterator[Suspeita]:
    """Recebe as compras de UM cartão, em ordem de tempo."""
    compras = [g for g in gastos if g.centavos > 0]  # estorno não é gasto
    for regra in REGRAS:
        yield from regra(compras)
```

## O salto, passo a passo

**Uma compra de R$ 4.000 no mercado**

```fluxo
Juntar as compras da pessoa naquele mercado
Trocar cada valor pelo seu logaritmo
Achar a do meio: perto de R$ 60
Medir a distância comum até o meio
Dividir a distância desta compra pela comum
Passou de 7 vezes? É salto
```

**Por que logaritmo?** Porque gasto se compara por **vezes**, e não por reais. Ir de R$ 5 para R$ 50 é o mesmo tipo de salto que ir de R$ 100 para R$ 1.000. O [logaritmo](/conceitos/potencias-e-logaritmos) transforma “dez vezes” sempre na mesma distância.

**Por que o piso de 0,15?** Quem paga a mesma assinatura todo mês tem distância comum igual a zero. Sem o piso, um centavo de diferença seria um salto infinito.

**Por que o mínimo de oito compras?** Com duas compras não existe costume. Se a pessoa vai pouco àquela loja, comparamos com o tipo de loja. Se ainda assim há pouca história, a regra fica calada.

## O limite foi escolhido, não adivinhado

No nosso extrato inventado, com um milhão de linhas e 91 saltos plantados, testamos vários limites:

| Limite | Saltos achados | Alarmes falsos |
| --- | --- | --- |
| 4 | 91 | 1.226 |
| 5 | 91 | 261 |
| 6 | 90 | 73 |
| **7** | **90** | **13** |
| 8 | 85 | 5 |

Limite baixo acha tudo e cansa quem lê. Limite alto deixa passar. Com os seus dados, a tabela será outra: refaça a conta antes de confiar no 7.

## Os testes das regras

Como o domínio não abre arquivo nem usa rede, cada teste é uma lista curta e uma pergunta.

```py testes/test_dominio.py
import pytest

from cacador.dominio.gasto import Gasto, LinhaRuim
from cacador.dominio.limpeza import em_centavos, limpar, nome_da_loja
from cacador.dominio.regras import investigar


@pytest.mark.parametrize(
    ("texto", "centavos"),
    [("54.90", 5490), ("R$ 1.234,56", 123456), ("-12,00", -1200), (" 0,01 ", 1)],
)
def test_valores_escritos_de_varios_jeitos(texto, centavos):
    assert em_centavos(texto) == centavos


@pytest.mark.parametrize("texto", ["1.234", "", "12,3", "abc", "1_0.00", "1,2,34"])
def test_valor_duvidoso_e_recusado(texto):
    with pytest.raises(LinhaRuim, match="valor"):
        em_centavos(texto)


def test_os_dois_formatos_de_data_dao_o_mesmo_gasto():
    a = limpar(["7", "2026-03-14 13:45:10", "PAG*Padaria Sol 0231", "9.50"])
    b = limpar(["7", "14/03/2026 13:45:10", "PADARIA SOL", "R$ 9,50"])
    assert a == b
    assert nome_da_loja("IFOOD *PIZZARIA 0012") == "IFOOD PIZZARIA"


def rotina(quantas=20, centavos=5000):
    return [Gasto(1, dia * 86_400, "MERCADO", centavos + dia * 100) for dia in range(quantas)]


def test_salto_aparece_mesmo_com_dois_valores_absurdos():
    # Com média e desvio padrão, um valor absurdo esconderia o outro.
    gastos = [*rotina(), *(Gasto(1, 90 * 86_400 + k, "MERCADO", 400_000 + k) for k in (0, 1))]
    assert [s.motivo for s in investigar(gastos)] == ["salto", "salto"]


def test_rotina_nao_levanta_suspeita():
    assert list(investigar(rotina())) == []


def test_quem_tem_pouca_historia_nao_e_julgado():
    assert list(investigar([*rotina(5), Gasto(1, 10**9, "MERCADO", 900_000)])) == []


def test_repetida_vale_por_dez_minutos():
    def motivos(espera):
        par = [Gasto(1, 0, "CINEMA", 4000), Gasto(1, espera, "CINEMA", 4000)]
        return [s.motivo for s in investigar(par)]

    assert motivos(600) == ["repetida"]
    assert motivos(601) == []


def test_uma_rajada_conta_uma_vez():
    gastos = [Gasto(1, k * 20, f"LOJA {k}", 100 + k) for k in range(6)]
    assert [s.motivo for s in investigar(gastos)] == ["rajada"]


def test_estorno_nao_e_gasto():
    assert list(investigar([Gasto(1, k, "CINEMA", -4000) for k in range(9)])) == []
```

O teste dos **dois valores absurdos** merece atenção. Com média e desvio padrão, dois gigantes esticam a régua juntos, e um protege o outro. O nome disso é *masking*, mascaramento. A mediana aguenta até quase metade dos valores estragados.

> [!nao] Uma regra com `if valor > 1000`
>
> Parece prática. Só que mil reais é rotina para um cartão de empresa e assombro para um estudante. Limite fixo enche o relatório de gente que gasta bem e não vê o golpe pequeno.

> [!atencao] O golpe que imita o costume
>
> Quem rouba um cartão e gasta R$ 60 no mercado, uma vez por semana, não aparece em nenhuma das três regras. Achar isso pede outros sinais, como lugar e aparelho. Outro ponto cego é a pessoa que mudou de vida: nas primeiras semanas, o costume antigo ainda manda.
