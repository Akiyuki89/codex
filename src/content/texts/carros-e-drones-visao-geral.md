> [!definicao]
>
> Carros e drones são **sistemas embarcados**: computadores dentro de máquinas que se movem. No carro, eles conversam por uma rede interna chamada **CAN**. **OTA** (*over the air*) é a atualização que chega pela internet, sem oficina.

> [!analogia] O carrossel do parque
>
> Cada bichinho tem luz, buzina e um volante que a criança gira à vontade. Nada disso muda o caminho. O que move o carrossel fica em uma cabine fechada, com uma pessoa, uma alavanca e um botão vermelho.

```animacao
carrossel-do-parque
```

## Por onde um carro conversa

| Porta | Alcance | Para quê |
| --- | --- | --- |
| tomada de diagnóstico (OBD) | dentro do carro | oficina |
| USB e Bluetooth | poucos metros | música e telefone |
| chave por aproximação | poucos metros, em tese | abrir e ligar |
| Wi-Fi e celular do carro | mundo | mapas, aplicativo, atualização |
| nuvem do fabricante | mundo | comandos do aplicativo |

A rede CAN é dos anos 1980 e lembra os [protocolos industriais](/conceitos/scada-e-clp-quando-o-ataque-mexe-no-mundo): quem está nela é ouvido, e ninguém pergunta o nome. A defesa é a do carrossel. Um **gateway** separa a rede da diversão (tela, música) da rede que importa (freio, direção) e só deixa passar o combinado.

Em 2015, dois pesquisadores mostraram, com um jornalista dentro do carro, que dava para sair da central multimídia e chegar aos comandos. A fabricante chamou 1,4 milhão de veículos. Foi a virada: de curiosidade a assunto de engenharia.

## A chave que abre sozinha

Você chega perto e o carro destranca. Ele supõe que, se ouve a chave, ela está perto. A suposição falha quando alguém **estica** o sinal: a chave está na mesinha de casa, e o carro, na rua, acha que ela está ao lado.

| Quem | Defesa |
| --- | --- |
| fabricante | medir a **distância de verdade**, com rádio de banda ultralarga (UWB), e fazer a chave dormir quando está parada |
| você | guardar a chave longe da porta da rua ou em estojo que bloqueia rádio, e testar o estojo |
| você | desligar a abertura por presença, se o carro deixar |
| você | ligar a senha para dar partida, em modelos que têm |

O controle comum, de apertar botão, usa outra ideia: cada aperto manda um código diferente, com um contador, e o carro recusa códigos já usados. É a [pergunta que muda](/conceitos/rfid-e-nfc) em outra roupa.

## Atualizar com o carro na garagem

A atualização pelo ar corrige falhas sem oficina, e também é a porta mais poderosa de todas. O carro precisa fazer três perguntas antes de aceitar:

```py aceita.py
from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

fabrica = Ed25519PrivateKey.generate()
carro = {"modelo": "vira-lata-2026", "versao": 12, "parado": True, "chave": fabrica.public_key()}

def pacote(modelo, versao, chave=fabrica):
    texto = f"{modelo}|{versao}".encode()
    return texto, chave.sign(texto)

def aceita(p):
    texto, assinatura = p
    try:
        carro["chave"].verify(assinatura, texto)
    except InvalidSignature:
        return "recusado: não foi a fábrica que assinou"
    modelo, versao = texto.decode().split("|")
    if modelo != carro["modelo"]:
        return "recusado: é de outro modelo"
    if int(versao) <= carro["versao"]:
        return "recusado: versão antiga"
    return "aceito" if carro["parado"] else "guardado: instala com o carro parado"

print("versão 13 da fábrica:   ", aceita(pacote("vira-lata-2026", 13)))
print("versão 13 de outra mão: ", aceita(pacote("vira-lata-2026", 13, Ed25519PrivateKey.generate())))
print("versão 9 da fábrica:    ", aceita(pacote("vira-lata-2026", 9)))
print("versão 13 do caminhão:  ", aceita(pacote("caminhao-2026", 13)))
```

O resultado:

```text saída
versão 13 da fábrica:    aceito
versão 13 de outra mão:  recusado: não foi a fábrica que assinou
versão 9 da fábrica:     recusado: versão antiga
versão 13 do caminhão:   recusado: é de outro modelo
```

O terceiro caso engana muita gente. O pacote é **verdadeiro**, assinado pela fábrica, mas é velho, de antes de uma correção. Sem conferir a versão, bastaria reinstalar o defeito.

Duas regras internacionais tratam disso. A **UN R155** exige que o fabricante tenha um sistema de gestão de segurança cibernética, do projeto ao fim da vida do veículo. A **UN R156** exige o mesmo para as atualizações. Elas valem nos países que as adotaram, como os da União Europeia. Não encontrei, até dezembro de 2026, uma resolução equivalente do Contran.

## Drones

Um drone junta quase tudo deste módulo: rádio de controle, vídeo, GPS, aplicativo, firmware e nuvem.

| Parte | O que pode dar errado | Proteção |
| --- | --- | --- |
| rádio de controle | perda do sinal | volta para casa configurada **e testada** |
| GPS | posição errada | não depender só dele, manter à vista |
| aplicativo e nuvem | mapas e fotos expostos | conta com segundo fator, envio desligado |
| cartão de memória | drone perdido, imagens com quem achar | apagar após o voo |
| firmware | defeito conhecido | atualizar em casa, nunca no campo |

No Brasil, três órgãos cuidam do assunto. A **Anac** cuida da aeronave e do piloto. O **Decea** cuida do espaço aéreo. A **Anatel**, do rádio.

Em junho de 2026 saiu o **RBAC 100**, da Anac, que substituiu o regulamento anterior. O que muda para quem começa:

- as operações são **aberta**, **específica** ou **certificada**, conforme o risco;
- na aberta: até 25 kg, drone à vista (ou com observador), até 120 metros de altura e a pelo menos 30 metros, na horizontal, de quem não participa;
- drones de **até 250 gramas**, à vista e até 120 metros, ficam fora desse regulamento, mas quem pilota continua responsável;
- quem opera nas categorias aberta e específica registra a aeronave no Sisant e passa por exame teórico da Anac.

Confira os prazos na página da Anac antes de voar, porque há regras de transição.

E a escola que quer filmar a festa junina precisa de mais uma pergunta, a da [privacidade](/conceitos/privacidade-desde-o-projeto): quem aparece, quem autorizou e onde o vídeo vai parar.

## Se um drone aparecer sobre a escola

- [ ] Anotar hora, direção, cor das luzes, e filmar.
- [ ] Procurar quem pilota, geralmente por perto e à vista.
- [ ] Chamar a polícia se houver risco.
- [ ] **Não** tentar derrubar nem embaralhar o sinal. Um objeto caindo machuca, e bloqueador de sinal não é permitido a particulares.

## O mesmo roteiro para qualquer máquina

1. Liste as portas de entrada.
2. Separe o que diverte do que machuca.
3. Exija atualização assinada, com versão.
4. Garanta um modo seguro quando tudo falhar: o carro freia, o drone pousa.

> [!nao] Pesquisa em veículo próprio e parado
>
> Quem estuda isso usa bancada, com peças fora do carro. Rua não é laboratório.

> [!atencao] Antes de vender o carro
>
> Apague a conta, os contatos e o endereço de casa da central, e remova o carro do aplicativo. Se não, o dono novo dirige e você continua vendo onde ele está.

## Fontes

- [Agência Gov: novas regras para drones](https://agenciagov.ebc.com.br/noticias/202608/novas-regras-para-drones-reforcam-seguranca-e-orientam-pilotos-sobre-como-operar-no-brasil-1)
- [Machado Meyer: o que muda com o RBAC 100](https://www.machadomeyer.com.br/inteligencia-juridica/aviacao-e-navegacao/novo-regulamento-de-drones-no-brasil-o-que-muda-com-o-rbac-e-100)
- [UN R155 e R156, explicadas pela autoridade britânica de homologação](https://www.vehicle-certification-agency.gov.uk/connected-and-automated-vehicles/cyber-security-and-software-updating/)
