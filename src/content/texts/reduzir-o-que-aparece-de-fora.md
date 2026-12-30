> [!definicao]
>
> **Reduzir a exposição** é diminuir o que um estranho alcança a partir da internet: portas, painéis, nomes, informações. É a melhoria com melhor relação entre esforço e efeito.

> [!analogia] A vitrine da joalheria à noite
>
> De dia, tudo à mostra. Às sete, as peças vão para o cofre, e fica só a foto na vitrine. A dona não comprou vidro mais grosso. Entendeu que ninguém quebra vidro para levar uma foto.

```animacao
vitrine-a-noite
```

## A ordem dos cortes

```ramos
Isto precisa aparecer na internet?
Ninguém usa -> desligue e apague
Só a equipe usa -> atrás de VPN ou de um portão com MFA
Só um fornecedor usa -> acesso com hora marcada, por origem
O público usa -> fica, com atualização rápida, WAF e limite
```

A maioria das equipes pula direto para a última linha e compra proteção para algo que poderia não existir.

## O que nunca deveria estar à vista

- área de trabalho remota (3389), SMB (445), Telnet (23);
- bancos de dados, Redis, Elasticsearch;
- painel do hipervisor, do roteador, do gravador de câmeras;
- painel de administração do próprio site;
- ambiente de teste;
- **administração da VPN e do firewall**. Falhas em equipamentos de borda estão entre as entradas mais usadas dos últimos anos.

## O portão da frente

Para o que só a equipe usa:

| | VPN | Portão de identidade (ZTNA) |
| --- | --- | --- |
| Entrega | um pé na rede | **um** sistema por vez |
| Se a conta cair | alcança o que a rede permitir | alcança o que a conta tinha |
| Exposto | o equipamento da VPN | o serviço do portão |
| Precisa | MFA e correção no mesmo dia | MFA e identidade bem cuidada |

Os dois melhoram muito em relação a “aberto”. Se a escola só tem VPN, tudo bem: MFA obrigatório e atualização **no dia** em que sai.

## Provar que diminuiu

A regra do firewall diz uma coisa. O que se vê **de fora** é a verdade. Compare as duas fotos, de antes e depois:

```text antes.txt
198.51.100.10 443
198.51.100.10 80
198.51.100.10 22
198.51.100.77 3389
198.51.100.77 443
198.51.100.90 554
198.51.100.90 80
```

```text depois.txt
198.51.100.10 443
198.51.100.10 80
198.51.100.90 80
198.51.100.91 8080
```

```text combinado.txt
198.51.100.10 443
198.51.100.10 80
```

```bash
for f in antes depois combinado; do sort "$f.txt" -o "$f.txt"; done
echo "portas à vista: $(wc -l < antes.txt) antes, $(wc -l < depois.txt) depois"
echo "ainda sobra:";       comm -23 depois.txt combinado.txt | sed 's/^/  /'
echo "novo desde então:";  comm -13 antes.txt depois.txt | sed 's/^/  /'
```

```text saída
portas à vista: 7 antes, 4 depois
ainda sobra:
  198.51.100.90 80
  198.51.100.91 8080
novo desde então:
  198.51.100.91 8080
```

Melhorou, e não acabou. A porta 80 do gravador ficou aberta: fecharam o vídeo e esqueceram o painel. E apareceu **8080** em uma máquina nova. Sem a segunda foto, a equipe teria comemorado.

## A porta de saída

Quase todo mundo cuida só da entrada. Um servidor invadido precisa **sair** para receber ordens e levar dados. Servidor de banco não precisa navegar:

- [ ] servidores só saem para o que está em uma lista;
- [ ] DNS só pelo servidor da casa;
- [ ] estações sem saída direta para e-mail (25) e para serviços estranhos;
- [ ] alerta para a primeira saída de um servidor a um destino novo.

## As formas de aumentar sem perceber

- roteador com **UPnP**, que abre portas quando um aparelho pede;
- instalador de câmera ou de sistema de ponto;
- nuvem: um grupo de segurança com `0.0.0.0/0` “só para testar”;
- **IPv6** ligado, com firewall só para IPv4;
- Docker, que publica portas por cima do firewall da máquina.

O quarto e o quinto surpreendem até equipes experientes. Teste.

## Rotina

- [ ] Foto de fora, semanal e automática, comparada com o combinado.
- [ ] Exceção com dono e **data de validade**. Venceu, fecha sozinha.
- [ ] Serviço novo na internet passa por duas pessoas.
- [ ] Borda (firewall, VPN) corrigida em até 48 horas.
- [ ] Um corte por mês. Sempre há um.

> [!nao] Endereços de documentação
>
> As fotos são inventadas e a comparação rodou sobre elas. Peça a visão de fora a quem está fora: um servidor alugado seu, ou os buscadores de máquinas.

> [!atencao] Comece perguntando “e se desligar?”
>
> Escolha a porta mais antiga e bloqueie por um dia, avisando o time. Se ninguém reclamar, apague. É o corte mais barato que existe.

## Fontes

- [CISA: proteger equipamentos de borda](https://www.cisa.gov/known-exploited-vulnerabilities-catalog)
- [Docker: firewall e portas publicadas](https://docs.docker.com/engine/network/packet-filtering-firewalls/)
