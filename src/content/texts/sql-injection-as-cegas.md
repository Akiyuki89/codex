> [!definicao]
>
> Na forma **cega**, a falha existe, mas a página não mostra dados nem erros. Quem ataca observa **diferenças**: a resposta muda, ou demora. Com perguntas de sim ou não, reconstrói a informação.

> [!analogia] O jogo do sim ou não
>
> “É bicho?” Sim. “Voa?” Não. “Mora em casa?” Sim. Ninguém disse *gato*. Em vinte perguntas, porém, a palavra apareceu. E quem jurou não contar o segredo respondeu a todas com educação.

```animacao
jogo-do-sim-ou-nao
```

## O canal

Uma tela que só diz “encontrado” ou “não encontrado” parece discreta. Ela responde uma pergunta binária. Se o texto da busca consegue **mudar a pergunta**, qualquer dado do banco pode ser descoberto em pedaços.

Quando nem isso muda, sobra o **tempo**. A pergunta passa a ser “demore, se for sim”.

| Canal | Diferença observada |
| --- | --- |
| conteúdo | uma palavra, um tamanho, um código |
| tempo | resposta demora mais |
| fora da página | o servidor consulta um nome em outro lugar |

Por isso “tiramos as mensagens de erro” **não** é conserto. Fecha um elo, e a falha continua. O que resolve é o de sempre: [parâmetros](/conceitos/consertar-sql-injection-de-verdade).

## Quanto custa a quem ataca

Uma letra entre 128 possíveis se descobre com sete perguntas, dividindo ao meio. Faça a conta para um resumo de senha:

```py conta.py
from math import ceil, log2

por_letra = ceil(log2(16))                  # resumo em hexadecimal: 16 símbolos
total = 64 * por_letra                      # SHA-256 tem 64
print(f"{por_letra} perguntas por símbolo, {total} por resumo")
for nome, s in [("pela resposta, 0,1 s cada", 0.1), ("pelo tempo, 3 s cada", 3)]:
    print(f"  {nome}: {total * s / 60:.1f} min")
print(f"  com limite de 30 pedidos por minuto: {total / 30:.0f} min, e muito rastro")
```

O resultado:

```text saída
4 perguntas por símbolo, 256 por resumo
  pela resposta, 0,1 s cada: 0.4 min
  pelo tempo, 3 s cada: 12.8 min
  com limite de 30 pedidos por minuto: 9 min, e muito rastro
```

São **centenas de pedidos quase iguais**. É daí que vem a detecção.

## Reconhecer pelo formato

Não é preciso adivinhar o texto usado. O que chama atenção é a repetição. Este registro guarda só tamanho do parâmetro, resposta e duração, sem o conteúdo:

```py reconhece.py
import csv
from collections import defaultdict

g = defaultdict(list)
for l in csv.DictReader(open("pedidos.csv")):
    g[l["conta"], l["rota"]].append(l)

for (conta, rota), ls in g.items():
    tams = [int(l["tam_param"]) for l in ls]
    lentos = sum(int(l["ms"]) > 2000 for l in ls)
    iguais = max(tams) - min(tams) <= 12 and min(tams) > 40
    sinais = [t for t, v in (("muitos pedidos", len(ls) > 150), ("parâmetro longo e quase igual", iguais),
                             (f"{lentos} lentos entre rápidos", 0.2 < lentos / len(ls) < 0.8)) if v]
    print(f"{conta:<12} {len(ls):>4} pedidos   {'ALERTA: ' + ', '.join(sinais) if len(sinais) >= 2 else 'normal'}")
```

O resultado:

```text saída
ana            62 pedidos   normal
lia            57 pedidos   normal
beto           61 pedidos   normal
davi           55 pedidos   normal
rosa           65 pedidos   normal
visitante-7   260 pedidos   ALERTA: muitos pedidos, parâmetro longo e quase igual, 123 lentos entre rápidos
```

Três sinais fracos, juntos, dão um forte. Metade dos pedidos levando **três segundos exatos** e a outra metade, milésimos, não acontece por acaso: rede ruim atrasa tudo, e não metade.

## Barreiras em volta

Enquanto a causa não está corrigida em todas as telas:

- **tempo máximo por consulta**. Nenhuma busca do portal precisa de mais de dois segundos:

```sql
ALTER ROLE portal SET statement_timeout = '2s';
```

- **limite por conta** nas buscas, e não só na entrada;
- **banco sem saída** para a internet, o que fecha o terceiro canal;
- alerta para rota com mistura de respostas muito rápidas e muito lentas.

Nenhuma delas conserta. Todas deixam o caminho longo, barulhento e visível.

## Testar o seu

Em homologação, para cada campo que vira consulta:

- [ ] um nome com apóstrofo dá o **mesmo** resultado que um nome qualquer inexistente?
- [ ] a leitura do código mostra parâmetro, sem exceção?
- [ ] a ferramenta de [análise estática](/conceitos/semgrep-e-codeql) seguiu esse campo?

Para ver o lado de quem ataca, a [Web Security Academy](https://portswigger.net/web-security/sql-injection/blind) tem laboratórios próprios de injeção cega.

> [!nao] Registro fabricado
>
> As contas e os tempos foram gerados por um programa. O artigo não traz as perguntas usadas em um ataque, só o formato que elas deixam.

> [!atencao] Um gráfico simples
>
> Desenhe a duração das consultas da busca. Um morro só é o normal. Dois morros separados pedem uma tarde de atenção, por ataque ou por índice faltando.

## Fontes

- [OWASP: injeção cega](https://owasp.org/www-community/attacks/Blind_SQL_Injection)
- [PostgreSQL: tempo máximo por comando](https://www.postgresql.org/docs/17/runtime-config-client.html)
