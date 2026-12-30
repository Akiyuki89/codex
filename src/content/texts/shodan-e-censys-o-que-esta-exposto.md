> [!definicao]
>
> **Shodan** e **Censys** percorrem a internet o tempo todo, conectam-se às portas de cada endereço e guardam a **resposta**. Quem pesquisa consulta esse arquivo, sem encostar no alvo.

> [!analogia] O carro do mapa que fotografa as ruas
>
> Ele passa, fotografa tudo e vai embora. Meses depois, alguém do outro lado do mundo vê, no computador, que a sua garagem estava aberta naquela terça. O carro não abriu nada. E a foto pode estar velha: talvez você já tenha fechado.

```animacao
carro-do-mapa
```

## O que consta na ficha

| Campo | Exemplo |
| --- | --- |
| endereço e provedor | 198.51.100.77, Provedor Exemplo |
| portas que responderam | 22, 443, 3389 |
| o que cada uma disse | “OpenSSH 8.2”, título da página |
| certificado | nomes para os quais vale |
| data da visita | 2026-12-11 |

São os mesmos dados que uma [varredura](/conceitos/varredura-com-nmap-no-laboratorio) traria, já prontos. Para quem ataca, poupa tempo e não deixa rastro. Para você, também.

## Ler a ficha da escola

Baixei nada: montei um arquivo no **estilo** desses serviços, com endereços de documentação. O programa compara com o que a escola acha que tem:

```json fichas.json
[
  {"ip": "198.51.100.10", "visto": "2026-12-20", "portas": {"80": "nginx", "443": "nginx"}},
  {"ip": "198.51.100.77", "visto": "2026-12-11", "portas": {"3389": "Remote Desktop", "443": "título: Homologação"}},
  {"ip": "198.51.100.90", "visto": "2026-09-02", "portas": {"554": "RTSP câmera", "80": "login do gravador"}}
]
```

```py ficha.py
import json
from datetime import date

HOJE = date(2026, 12, 30)
ESPERADO = {"198.51.100.10": {"80", "443"}, "198.51.100.77": {"443"}}
NUNCA_FORA = {"3389": "área de trabalho remota", "445": "pastas do Windows", "23": "Telnet", "554": "vídeo de câmera",
              "5432": "banco", "3306": "banco", "6379": "Redis", "9200": "Elasticsearch"}

for f in json.load(open("fichas.json")):
    idade = (HOJE - date.fromisoformat(f["visto"])).days
    print(f"{f['ip']}  visto há {idade} dias" + ("" if f["ip"] in ESPERADO else "  <- não está no inventário"))
    for p, resp in f["portas"].items():
        if p in NUNCA_FORA:
            print(f"   {p}: FECHAR JÁ ({NUNCA_FORA[p]})")
        elif p not in ESPERADO.get(f["ip"], set()):
            print(f"   {p}: inesperada ({resp})")
```

O resultado:

```text saída
198.51.100.10  visto há 10 dias
198.51.100.77  visto há 19 dias
   3389: FECHAR JÁ (área de trabalho remota)
198.51.100.90  visto há 119 dias  <- não está no inventário
   554: FECHAR JÁ (vídeo de câmera)
   80: inesperada (login do gravador)
```

O gravador de câmeras foi instalado por uma empresa de fora, que abriu as portas “para dar suporte”. Ninguém da escola sabia. A ficha tem 119 dias: antes de correr, **confira** se ainda responde.

## Usar no dia a dia

- [ ] Liste os endereços públicos da escola. O provedor informa.
- [ ] Consulte cada um. A versão gratuita dá conta de poucos endereços.
- [ ] Configure um **aviso** de porta nova. O Shodan tem o Monitor, e o Censys, coleções na conta gratuita.
- [ ] Inclua endereços da casa de quem administra, se houver acesso remoto.
- [ ] Repita depois de cada mudança de firewall.

A busca antiga do Censys foi aposentada em 2026. Tutorial com telas de `search.censys.io` está velho.

## Pedir para sair da lista

Alguns desses serviços oferecem meios de não ser visitado, e dá para bloquear os endereços deles. Ajuda pouco: há dezenas de outros, e quem ataca não se identifica. O esforço vale mais em **fechar a porta**. Bloquear o mensageiro ainda tira de você a chance de ler a própria ficha.

## Limites éticos

A busca mostra câmeras, painéis e bancos de dados de outras pessoas, muitos sem senha. **Ver na lista é uma coisa. Entrar é invasão**, mesmo que a porta esteja escancarada. Achou algo grave de alguém? Use a [divulgação coordenada](/conceitos/divulgacao-responsavel).

> [!nao] Sem consulta real
>
> Nenhum endereço de verdade foi pesquisado aqui, e as fichas são inventadas. Planos e limites dos serviços mudam: veja nos sites.

> [!atencao] Descubra o seu endereço de casa
>
> Procure “qual é o meu IP” e consulte a ficha dele. Se aparecer algo além de nada, o roteador ou a câmera merecem meia hora no fim de semana.

## Fontes

- [Shodan: ajuda](https://help.shodan.io/)
- [Censys: documentação](https://docs.censys.com/)
