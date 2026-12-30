> [!definicao]
>
> **Snort** e **Suricata** são sistemas de detecção de intrusão em rede, livres. Olham cada conversa, comparam com **regras** e avisam. Colocados no caminho, também **bloqueiam**. O Snort é de 1998 e hoje pertence à Cisco. O Suricata nasceu em 2010 e é mantido por uma fundação.

> [!analogia] O guarda de trânsito com a lista de placas
>
> Ele fica na esquina com um papel. Passa um carro da lista, e ele apita. O papel não diz nada sobre o motorista distraído que não está escrito ali. E se o guarda resolver parar o carro errado no meio da avenida, para a avenida inteira.

```animacao
guarda-com-a-lista
```

## Qual escolher?

| | Suricata | Snort 3 |
| --- | --- | --- |
| Regras | formato próprio, muito parecido | formato próprio |
| Saída | JSON rico (`eve.json`), inclusive do tráfego **normal** | alertas |
| Vários processadores | desde o começo | desde a versão 3 |
| Conjunto gratuito comum | ET Open | Community |

Para quem começa hoje, o Suricata costuma vencer por um motivo: além do alerta, ele registra DNS, HTTP e TLS. Você ganha um diário junto com o vigia. Muitas distribuições de firewall, como o OPNsense, já o trazem.

## Uma regra, uma captura

A escola decidiu: nenhum sistema dela pode falar com o painel antigo, em `/painel-velho`. Uma regra transforma a decisão em aviso:

```text escola.rules
alert http any any -> any any (msg:"ESCOLA acesso ao painel antigo"; flow:established,to_server; http.uri; content:"/painel-velho"; startswith; classtype:policy-violation; sid:9000001; rev:1;)
```

| Pedaço | Diz |
| --- | --- |
| `alert http any any -> any any` | avise; qualquer conversa HTTP |
| `flow:established,to_server` | só no pedido, em conexão completa |
| `http.uri; content` | procure **no endereço**, e não no pacote inteiro |
| `sid`, `rev` | número da regra e versão |

Gravei três pedidos em `127.0.0.1` e pedi ao Suricata para ler o arquivo:

```bash
suricata -r tres.pcap -S escola.rules -l saida -k none
jq -c 'select(.event_type=="alert") | {regra: .alert.signature, url: .http.url, de: .src_ip}' saida/eve.json
```

```text saída
{"regra":"ESCOLA acesso ao painel antigo","url":"/painel-velho/entrar","de":"127.0.0.1"}
```

Um alerta, o certo. E o mesmo arquivo guarda os três pedidos, inclusive os inocentes:

```bash
jq -r 'select(.event_type=="http") | [.http.http_method, .http.status, .http.url] | @tsv' saida/eve.json
```

```text saída
GET	200	/
GET	404	/horario
GET	404	/painel-velho/entrar
```

A ordem das linhas pode variar, porque ele analisa conversas em paralelo; a hora de cada uma está no próprio registro. Quando alguém perguntar “ele já tinha acessado antes?”, a resposta está ali.

O `-k none` manda ignorar a soma de verificação. Em capturas feitas na própria máquina ela costuma vir errada, e sem a opção o Suricata descarta tudo em **silêncio**. Muita gente conclui que a regra não funciona.

## Onde colocar

- **Escutando** uma cópia do tráfego (porta espelhada): não atrapalha nada, não bloqueia nada.
- **No caminho**: bloqueia, e se travar a rede para junto.

A ordem sensata: escutar por um mês, afinar as regras, e só então bloquear **poucas** delas, as que nunca erraram.

E pense no lugar. Na saída da internet ele vê as conversas com fora. Entre a rede de alunos e os servidores, vê o que tenta atravessar. O segundo lugar é esquecido, e muitas vezes vale mais.

## O que a cifra tira

Com HTTPS, a regra acima não veria o endereço. Sobram o nome do site (quando não cifrado também), o certificado, o tamanho, o ritmo e as regras sobre DNS. O resto se vê [dentro da máquina](/conceitos/edr-e-xdr). Os dois se completam.

## Cuidar das regras

- [ ] `suricata-update` diário para o conjunto público.
- [ ] Regra que não faz sentido na escola, desligada com motivo.
- [ ] Regras próprias no Git, a partir do `sid` 9000000.
- [ ] Cada regra própria com uma captura que **deve** alertar e outra que **não deve**.
- [ ] Contagem semanal das dez que mais disparam.
- [ ] Alarme quando o próprio vigia para de falar, ou perde pacotes.

A última linha importa. Sobrecarregado, ele descarta em vez de avisar. O número está nas estatísticas do `eve.json`, em `capture.kernel_drops`.

> [!nao] Captura local
>
> O Suricata 7.0.3 leu um arquivo gravado na própria máquina, sem vigiar rede. O Snort não foi instalado, e a comparação vem da documentação.

> [!atencao] Uma decisão da casa por mês
>
> Transforme em regra algo que **vocês** decidiram: “servidor não fala Telnet”, “ninguém usa o DNS de fora”. Regras próprias acertam mais do que mil genéricas.

## Fontes

- [Suricata: documentação](https://docs.suricata.io/)
- [Snort 3](https://www.snort.org/snort3)
