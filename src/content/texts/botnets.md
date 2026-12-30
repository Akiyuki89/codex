> [!definicao]
>
> Uma ***botnet*** é um conjunto de aparelhos infectados que recebem ordens de um mesmo lugar. Cada aparelho é um ***bot***. Sozinho, vale pouco. Aos milhares, derruba sites, envia golpes e esconde a origem de outros ataques.

> [!analogia] Os controles remotos da rua inteira
>
> Alguém percebeu que o mesmo controle abre todos os portões do bairro. Um portão abrindo às três da manhã é um incômodo. Quatrocentos ao mesmo tempo param a rua. E cada morador jura que o seu portão funciona muito bem.

```animacao
controles-da-rua
```

## Para que serve

| Uso | Por que muitos aparelhos |
| --- | --- |
| [DDoS](/conceitos/dos-e-ddos) | soma de conexões |
| esconder a origem | cada pedido sai de uma casa diferente |
| testar senhas vazadas | poucas tentativas por endereço |
| enviar spam | endereços ainda sem má fama |
| alugar | cobra-se por hora |

O segundo cresceu muito. O tráfego sai da internet de uma família comum, e por isso parece legítimo. Chamam de *proxy residencial*. Há até aplicativos que oferecem dinheiro para “compartilhar a sua conexão”. Quem aceita empresta o próprio endereço a desconhecidos.

## Como se organiza

| Forma | Vantagem para eles | Ponto fraco |
| --- | --- | --- |
| **central** | simples | derrubou o centro, acabou |
| **par a par** | não tem centro | dá para se infiltrar e mapear |
| **por nomes** | troca de endereço todo dia | os nomes seguem uma conta, e dá para prevê-los |

Polícia e empresas usam esses pontos fracos. Em março de 2026, uma ação conjunta atingiu as redes **Aisuru** e **Kimwolf**, que somavam de um a quatro milhões de aparelhos e haviam gerado ataques acima de 30 Tbps. No trimestre seguinte, os ataques gigantes diminuíram.

## Você está em uma?

O aparelho continua funcionando. O sinal está no que **sai** dele. Uma câmera deveria falar com pouca gente:

```text saidas.csv
aparelho,destino,porta,vezes
camera-patio,nuvem-da-camera.example,443,288
camera-patio,relogio.example,123,24
camera-fundos,nuvem-da-camera.example,443,290
camera-fundos,203.0.113.7,23,41
camera-fundos,203.0.113.8,23,40
camera-fundos,203.0.113.9,23,44
camera-fundos,198.51.100.77,6667,1440
```

```py coisas.py
import csv
from collections import defaultdict

ESPERADO = {("nuvem-da-camera.example", "443"), ("relogio.example", "123")}
fora = defaultdict(list)
for l in csv.DictReader(open("saidas.csv")):
    if (l["destino"], l["porta"]) not in ESPERADO:
        fora[l["aparelho"]].append(l)

for nome, ls in fora.items():
    print(nome)
    telnet = [l for l in ls if l["porta"] == "23"]
    if telnet:
        print(f"  procura a porta 23 em {len(telnet)} endereços: está tentando infectar outros")
    for l in ls:
        if int(l["vezes"]) >= 1000:
            print(f"  fala com {l['destino']} {int(l['vezes']) / 1440:.0f} vez por minuto, o dia todo: pode receber ordens")
```

O resultado:

```text saída
camera-fundos
  procura a porta 23 em 3 endereços: está tentando infectar outros
  fala com 198.51.100.77 1 vez por minuto, o dia todo: pode receber ordens
```

Duas câmeras do mesmo modelo, uma ao lado da outra. Comparar **iguais** é o jeito mais fácil de achar a estranha.

## Tirar um aparelho

1. Desligue da rede.
2. Reinicie. Boa parte desses programas vive só na memória e some.
3. **Antes** de religar: atualize e troque a senha. Sem isso, a mesma falha traz tudo de volta em minutos.
4. Se não existe mais atualização, aposente.
5. Religue na [rede separada](/conceitos/uma-rede-separada-para-as-coisas), com saída limitada.

## Não entrar

- [ ] Nenhum aparelho com painel aberto para a internet.
- [ ] Senha própria em cada um.
- [ ] UPnP desligado no roteador.
- [ ] Saída das “coisas” só para os destinos necessários.
- [ ] Porta 25 de saída bloqueada nas estações.
- [ ] Nada de aplicativo que paga pela sua conexão.
- [ ] TV box sem marca conhecida fora da rede. Várias já saem infectadas da fábrica.

## Avisaram que é você

O provedor ou o CERT.br podem escrever dizendo que o seu endereço participou de um ataque. Leve a sério e confira por fora, no roteador. A mensagem traz data, hora e porta. Com a tradução de endereços do roteador, você descobre qual aparelho foi. Sem registro no roteador, sobra investigar um a um.

> [!nao] Endereços de exemplo
>
> Os números usados são reservados para documentação, e a tabela é inventada. Nenhum aparelho foi testado.

> [!atencao] Compare os gêmeos
>
> Tem duas câmeras, dois pontos de acesso, duas impressoras iguais? Compare o tráfego das duas. Diferença grande merece uma visita.

## Fontes

- [ATT&CK T1584.005: botnet](https://attack.mitre.org/techniques/T1584/005/)
- [Cloudflare: DDoS no 3º trimestre de 2026](https://blog.cloudflare.com/ddos-threat-report-2026-q3/)
- [CERT.br: cartilha](https://cartilha.cert.br/)
