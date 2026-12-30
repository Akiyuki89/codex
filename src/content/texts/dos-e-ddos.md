> [!definicao]
>
> **DoS** (*Denial of Service*, negação de serviço) é tornar um sistema inutilizável. **DDoS** é o mesmo, vindo de **muitos** lugares ao mesmo tempo. Nada é roubado: o alvo é a **disponibilidade**.

> [!analogia] O trote na pizzaria
>
> Alguém liga, pede dez pizzas e dá um endereço falso. Agora imagine duzentas pessoas ligando ao mesmo tempo. O forno funciona, o pizzaiolo está lá, e a família que quer mesmo jantar só ouve sinal de ocupado.

```animacao
trote-na-pizzaria
```

## O tamanho do problema

No terceiro trimestre de 2026, a Cloudflare relatou ter barrado **18,2 milhões** de ataques na camada de rede, o triplo do ano anterior. E **96%** terminaram em menos de dez minutos. Ninguém reage à mão nesse tempo. A defesa precisa estar ligada antes.

## Três tipos

| Tipo | Esgota | Onde se resolve |
| --- | --- | --- |
| **Volume** | o link de internet | no provedor ou em uma rede de proteção |
| **Protocolo** | tabelas de conexão do servidor e do firewall | configuração e proteção à frente |
| **Aplicação** | processador e banco, com pedidos que **parecem** normais | no seu código |

Contra volume, não há ajuste no servidor que ajude: se o cano está cheio, a água não chega até ele.

Boa parte do volume usa **amplificação**: alguém envia uma pergunta pequena a um serviço aberto, fingindo ser você, e a resposta grande vai para o seu endereço. Daí a responsabilidade de não deixar DNS, NTP ou Memcached [abertos para a internet](/conceitos/portas-e-servicos-mais-comuns). O seu servidor pode ser a pedra que atiram em outro.

## O pedido caro

Uma busca que varre a tabela inteira leva 2 segundos. Dez pessoas por segundo já bastam para travar tudo. Procure:

- busca sem índice e sem limite de resultados;
- gerar PDF ou relatório na hora;
- `?por_pagina=100000`;
- expressão regular que explode com certos textos;
- upload sem tamanho máximo.

Consertar isso melhora o site **todo dia**, com ou sem ataque.

## Limitar por pessoa

O **balde de fichas** (*token bucket*) é o jeito mais usado. Cada um tem um balde com algumas fichas. Cada pedido gasta uma. O balde enche devagar:

```py balde.py
class Balde:
    def __init__(self, tamanho, por_segundo):
        self.tamanho, self.taxa = tamanho, por_segundo
        self.fichas, self.antes = tamanho, 0.0

    def aceita(self, agora):
        self.fichas = min(self.tamanho, self.fichas + (agora - self.antes) * self.taxa)
        self.antes = agora
        if self.fichas >= 1:
            self.fichas -= 1
            return True
        return False

perfis = {
    "Rosa, navegando": [i * 1.5 for i in range(20)],              # 1 pedido a cada 1,5 s
    "página com 8 fotos": [0.01 * i for i in range(8)],           # rajada curta
    "robô insistente": [i / 50 for i in range(1500)],             # 50 por segundo
}
for nome, tempos in perfis.items():
    b = Balde(tamanho=10, por_segundo=2)
    ok = sum(b.aceita(t) for t in tempos)
    print(f"{nome:<20} {len(tempos):>5} pedidos   {ok:>4} aceitos   {len(tempos) - ok:>5} recusados")
```

O resultado:

```text saída
Rosa, navegando         20 pedidos     20 aceitos       0 recusados
página com 8 fotos       8 pedidos      8 aceitos       0 recusados
robô insistente       1500 pedidos     69 aceitos    1431 recusados
```

A rajada curta passa, porque o balde estava cheio. O robô cai para duas por segundo. Rosa nem percebe que existe limite.

Limitar só por endereço tem um defeito: uma escola inteira pode sair por **um** endereço. Combine com a conta, quando houver, e reserve limites mais apertados para as páginas caras.

## Preparar antes

- [ ] Rede de proteção (CDN) à frente, com o servidor aceitando **só** dela.
- [ ] Endereço original do servidor fora de DNS antigo e de e-mails.
- [ ] Páginas públicas em cache.
- [ ] Limites de tempo, tamanho e quantidade em tudo.
- [ ] Contato do provedor e do serviço de proteção, em papel.
- [ ] Teto de gastos na nuvem. Crescer sozinho também **cobra** sozinho.
- [ ] Página estática de aviso, hospedada em outro lugar.

## No dia

1. **É ataque?** Compare com o calendário. Resultado de matrícula parece DDoS.
2. O que está cheio: link, conexões, processador ou banco?
3. Volume: acione o provedor, com horário e gráficos.
4. Aplicação: ligue o modo restrito, feche a função cara, sirva do cache.
5. Proteja quem importa: conta logada tem prioridade.
6. Olhe para **o resto** do sistema. Barulho às vezes serve para distrair.
7. Pedido de pagamento para parar? Não pague, e guarde a mensagem.

## Reconhecer

```text trafego.txt
minuto  pedidos  origens  pagina_mais_pedida  repete
10:00      410      180   /                     12%
10:01      430      190   /                     11%
10:02     9800     4100   /busca                97%
10:03    10200     4300   /busca                98%
```

```bash
awk 'NR>1 { if ($2 > 5*ant && ant) print $1": pedidos x"int($2/ant)", "$5" deles em "$4; ant=$2 }' trafego.txt
```

```text saída
10:02: pedidos x22, 97% deles em /busca
```

Muita gente pedindo a **mesma** página cara é diferente de muita gente navegando. Na matrícula, os pedidos se espalham por várias telas.

> [!nao] Nada foi derrubado
>
> Os números do balde são calculados, sem tráfego real, e a tabela é inventada. Testar resistência em sistema dos outros é ataque. No seu, avise o provedor e a nuvem antes, porque eles têm regras próprias.

> [!atencao] Ache a página cara
>
> Peça ao banco as dez consultas mais lentas da semana. A primeira da lista é o alvo mais fácil do seu sistema, e consertá-la agrada a todos.

## Fontes

- [Cloudflare: relatório de DDoS, 3º trimestre de 2026](https://blog.cloudflare.com/ddos-threat-report-2026-q3/)
- [CERT.br: recomendações contra ataques DDoS](https://www.cert.br/docs/whitepapers/ddos/)
- [CISA: entender e responder a DDoS](https://www.cisa.gov/resources-tools/resources/understanding-and-responding-distributed-denial-service-attacks)
