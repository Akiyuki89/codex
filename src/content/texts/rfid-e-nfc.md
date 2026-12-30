> [!definicao]
>
> **RFID** é identificar coisas por rádio, sem encostar: o crachá, a etiqueta da loja, o chip do cachorro. **NFC** é um parente de alcance curtíssimo, de poucos centímetros, presente no celular e no cartão do banco.

> [!analogia] O papagaio na porta do navio
>
> O guarda pergunta a senha e o papagaio grita “bolacha”. Quem estava perto ouviu, e amanhã qualquer um grita “bolacha”. O guarda novo faz diferente: “quanto é a senha mais sete?”. Amanhã a pergunta será outra, e ter ouvido a resposta de hoje não serve.

```animacao
papagaio-do-navio
```

## Como funciona sem pilha

O leitor cria um campo de rádio. O cartão tem uma antena enrolada, e o campo gera nela um pouquinho de energia, o suficiente para acordar o chip e responder. Encostou, acordou, falou, dormiu.

| | Frequência | Alcance típico | Exemplo |
| --- | --- | --- | --- |
| **baixa** | 125 kHz | centímetros | crachá antigo, chip de animal |
| **alta (inclui NFC)** | 13,56 MHz | centímetros | crachá moderno, banco, passaporte |
| **ultra-alta** | perto de 900 MHz | metros | estoque, pedágio |

## Dois jeitos de responder

A pergunta do leitor é sempre “quem é você?”. O que muda é a resposta.

**Número fixo.** O cartão diz `04A37F21`, sempre igual, a qualquer leitor. O número é um **nome**, e não uma senha. Muitos sistemas de porta usam só isso.

**Desafio e resposta.** O leitor manda um número sorteado. O cartão mistura esse número com uma chave que **nunca sai do chip** e devolve o resultado. O leitor faz a mesma conta e compara.

O programa abaixo simula os dois e responde à pergunta que importa: *se alguém ouviu a conversa de ontem, entra hoje?*

```py porta.py
import hashlib
import hmac
import secrets

CHAVE = secrets.token_bytes(16)          # mora no chip e no leitor, nunca no ar

def cartao_simples():
    return "04A37F21"

def cartao_com_chave(desafio):
    return hmac.new(CHAVE, desafio, hashlib.sha256).hexdigest()[:12]

def porta_simples(resposta):
    return resposta == "04A37F21"

def porta_com_chave(desafio, resposta):
    return hmac.compare_digest(cartao_com_chave(desafio), resposta)

# ontem: alguém ouviu as duas conversas
ouvido_simples = cartao_simples()
desafio_de_ontem = secrets.token_bytes(8)
ouvido_com_chave = cartao_com_chave(desafio_de_ontem)
print("ontem, dono do cartão:  ", porta_simples(ouvido_simples), porta_com_chave(desafio_de_ontem, ouvido_com_chave))

# hoje: a porta sorteia outro desafio, e a pessoa só tem o que ouviu
desafio_de_hoje = secrets.token_bytes(8)
print("hoje, repetindo o ouvido:", porta_simples(ouvido_simples), porta_com_chave(desafio_de_hoje, ouvido_com_chave))
```

O resultado:

```text saída
ontem, dono do cartão:   True True
hoje, repetindo o ouvido: True False
```

A primeira coluna é a porta simples: aceita a repetição. A segunda recusa, porque a resposta de ontem responde à pergunta de ontem. É a mesma ideia da [passkey](/conceitos/passkeys-por-dentro).

## Os nomes que você vai encontrar

| Tipo | Situação | O que fazer |
| --- | --- | --- |
| 125 kHz só com número | sem segredo nenhum | trocar, começando pela sala técnica |
| **MIFARE Classic** | a cifra foi quebrada há mais de quinze anos, e há ataques publicados contra todas as gerações | trocar |
| MIFARE Plus em modo compatível | tem a mesma fraqueza do Classic | passar para o modo AES |
| **MIFARE DESFire** (EV1 em diante) | considerado seguro quando bem configurado | usar o modo com chave |
| celular como crachá | chave no chip seguro, com desbloqueio | boa opção |

O fabricante, a NXP, recomenda as linhas Plus e DESFire para novos controles de acesso.

E a pegadinha: **comprar o cartão bom e usar só o número dele.** Muitas instalações fazem isso, porque o leitor antigo só entendia número. O cartão sabe se defender e ninguém pede. Pergunte ao instalador: *“o leitor autentica o cartão com chave, ou lê o UID?”*. UID é o número fixo.

A chave também não pode ser a de fábrica, nem a mesma em todos os clientes do instalador. O ideal é cada cartão ter a sua, derivada de uma chave mestra.

## E o cartão do banco?

Ele responde com um **código de uso único** por compra, calculado no chip. Quem captasse a conversa não conseguiria repetir a compra. O alcance é de poucos centímetros, e valores maiores pedem senha. No celular, ainda é preciso desbloquear a tela, e a loja nem recebe o número verdadeiro do cartão.

O golpe comum com aproximação é outro: alguém convence a pessoa a **aproximar o cartão do próprio celular** depois de instalar um aplicativo falso. É [engenharia social](/conceitos/montar-um-programa-de-conscientizacao), e banco nenhum pede isso.

## Como perceber um crachá repetido

- o mesmo crachá em dois lugares em pouco tempo;
- entrada sem saída, ou duas entradas seguidas;
- uso em férias ou fora do horário;
- muitas leituras de números em sequência, em poucos segundos, na mesma porta.

O [registro das portas](/conceitos/seguranca-fisica-portas-crachas-e-pendrives) mostra todos.

- [ ] Descobrir que tecnologia cada porta usa.
- [ ] Sala técnica e secretaria primeiro: cartão com chave **e** senha no teclado.
- [ ] Crachá sem endereço da escola impresso. Quem achar não precisa saber onde usar.
- [ ] Perdeu, desliga na hora, pelo celular de quem cuida.
- [ ] Fio entre leitor e central protegido, de preferência com protocolo cifrado (OSDP com canal seguro).

> [!nao] Só o seu crachá
>
> Ler, copiar ou imitar o crachá de outra pessoa sem autorização escrita é crime em muitos cenários, e dá demissão em todos. Aqui a simulação usa só números no computador.

> [!atencao] Uma pergunta ao instalador
>
> “Se eu ler o número deste crachá com o meu celular, isso basta para abrir a porta?” Se a resposta demorar, já é a resposta.

## Fontes

- [Controle de acesso com MIFARE: estudo com os riscos por geração](https://ceur-ws.org/Vol-4257/paper3.pdf)
- [Teuwen, Quarkslab (2024): análise de variantes do MIFARE Classic](https://eprint.iacr.org/2024/1275.pdf)
